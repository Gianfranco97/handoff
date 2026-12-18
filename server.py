import base64
import hashlib
import json
import os
import re
import secrets
import sqlite3
import time
import webbrowser
from urllib.parse import urlsplit
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.exceptions import InvalidTag
from http.cookies import SimpleCookie
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from contextlib import closing
from seed import initial

ROOT = Path(__file__).resolve().parent
LIMIT = 25 * 1024**2
SCHEMA = """
CREATE TABLE IF NOT EXISTS clients(id INTEGER PRIMARY KEY,name TEXT UNIQUE COLLATE NOCASE,
 username TEXT UNIQUE, digest TEXT);
CREATE TABLE IF NOT EXISTS tasks(id INTEGER PRIMARY KEY,client INTEGER,area TEXT,
 section TEXT,title TEXT,status TEXT DEFAULT 'pending');
CREATE TABLE IF NOT EXISTS notes(id INTEGER PRIMARY KEY,task INTEGER,author TEXT,
 body TEXT,stamp INTEGER,kind TEXT,mime TEXT,media BLOB);
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,uid INTEGER,expires REAL);
"""

class Problem(Exception):
    pass

def digest(password):
    # All account keys are server-generated, high-entropy random tokens.
    return hashlib.sha256(password.encode()).hexdigest()

def password_hash(password, salt=None):
    salt = salt or secrets.token_hex(16)
    value = hashlib.pbkdf2_hmac('sha256', password.encode(), bytes.fromhex(salt), 600_000)
    return 'pbkdf2$' + salt + '$' + value.hex()

def matches(password, stored):
    if not stored:
        return False
    if stored.startswith('pbkdf2$'):
        candidate = password_hash(password, stored.split('$')[1])
    else:
        # Legacy client keys were random tokens. Upgrade at successful sign-in.
        candidate = digest(password)
    return secrets.compare_digest(candidate, stored)

def initialize_accounts(db):
    db.execute("""CREATE TABLE IF NOT EXISTS accounts(
        id INTEGER PRIMARY KEY, client INTEGER NOT NULL REFERENCES clients(id),
        username TEXT NOT NULL UNIQUE COLLATE NOCASE, digest TEXT,
        enabled INTEGER NOT NULL, is_primary INTEGER NOT NULL DEFAULT 0,
        version INTEGER NOT NULL DEFAULT 0)""")
    db.execute("""CREATE UNIQUE INDEX IF NOT EXISTS primary_account
                  ON accounts(client) WHERE is_primary=1""")
    db.execute("""INSERT INTO accounts(client,username,digest,enabled,is_primary)
        SELECT id,username,digest,digest IS NOT NULL,1 FROM clients c
        WHERE NOT EXISTS (SELECT 1 FROM accounts WHERE client=c.id AND is_primary=1)""")
    if 'account' not in {r[1] for r in db.execute('PRAGMA table_info(sessions)')}:
        db.execute('ALTER TABLE sessions ADD COLUMN account INTEGER')
    db.execute("""UPDATE sessions SET account=(SELECT id FROM accounts
        WHERE client=sessions.uid AND is_primary=1) WHERE uid!=0 AND account IS NULL""")

def account_action(db,d):
    run=db.execute
    client=d.get('client')
    if not run('SELECT 1 FROM clients WHERE id=?',(client,)).fetchone():
        raise Problem(404,'Client not found.')
    if d['op']=='accounts':
        return [dict(a) for a in run("""SELECT id,username,enabled,digest IS NOT NULL AS configured,
            version FROM accounts WHERE client=? ORDER BY is_primary DESC,id""",(client,))]
    key=d.get('id')
    current=run('SELECT * FROM accounts WHERE client=? AND id=?',(client,key)).fetchone()
    if key is not None or d['op']=='access':
        if not current:
            raise Problem(404,'Account not found.')
        if d.get('version',current['version'])!=current['version']:
            raise Problem(409,'Account changed. Reopen client access.')
    if d['op']=='access':
        enabled=d.get('enabled')
        if type(enabled) is not bool:
            raise Problem(400,'Invalid input.')
        if enabled and not current['digest']:
            raise Problem(409,'Set a password first.')
        run('UPDATE accounts SET enabled=?,version=version+1 WHERE id=?',(enabled,key))
    else:
        username=field(d,'username',size=64)
        if not re.fullmatch(r'[A-Za-z0-9._@+-]{1,64}',username) or username.lower()=='admin':
            raise Problem(400,'Invalid username.')
        password=d.get('password','')
        if not isinstance(password,str) or (password or not current) and (
            not 12<=len(password)<=120 or password.strip()!=password):
            raise Problem(400,'Use 12 to 120 characters without leading or trailing spaces.')
        if run('SELECT 1 FROM accounts WHERE username=? AND id IS NOT ?',(username,key)).fetchone():
            raise Problem(409,'Username already in use.')
        encoded=password_hash(password) if password else current['digest']
        if not current:
            key=run('INSERT INTO accounts(client,username,digest,enabled) VALUES(?,?,?,1)',
                    (client,username,encoded)).lastrowid
            return dict(id=key)
        enabled=current['enabled'] if current['digest'] else bool(encoded)
        run("""UPDATE accounts SET username=?,digest=?,enabled=?,version=version+1
               WHERE id=?""",(username,encoded,enabled,key))
        if current['is_primary']:
            run('UPDATE clients SET username=?,digest=NULL WHERE id=?',(username,client))
    run('DELETE FROM sessions WHERE account=?',(key,))
    return dict(id=key)


def media(encoded):
    if not encoded:
        return None, None
    data = base64.b64decode(encoded, validate=True)
    if len(data) > LIMIT:
        raise Problem(413, "Maximum file size is 25 MB.")
    for prefix, mime in [(b'\x89PNG\r\n\x1a\n','image/png'),(b'\xff\xd8\xff','image/jpeg'),
                         (b'GIF8','image/gif'),(b'\x1aE\xdf\xa3','video/webm')]:
        if data.startswith(prefix):
            return mime, data
    if data.startswith(b'RIFF') and data[8:12] == b'WEBP':
        return 'image/webp', data
    if data[4:8] == b'ftyp' and data[8:12] in (b'isom',b'iso2',b'mp41',b'mp42',b'avc1',b'M4V ',b'qt  '):
        return ('video/quicktime' if data[8:12]==b'qt  ' else 'video/mp4'), data
    raise Problem(400, "Choose a PNG, JPEG, GIF, WebP, MP4, MOV or WebM file.")

def field(data, key, required=True, size=120):
    value = data.get(key,'')
    if not isinstance(value,str) or len(value)>size or (required and not value.strip()):
        raise Problem(400, "Check the " + key + " field.")
    return value.strip()

def upgrade(db):
    # All additions preserve the IDs used by existing sessions, links and feedback.
    legacy_notes='owner_id' not in {r[1] for r in db.execute('PRAGMA table_info(notes)')}
    for table, columns in {
        'tasks': {'parent':'INTEGER','description':"TEXT DEFAULT ''",'archived':'INTEGER',
                  'position':'INTEGER DEFAULT 0','revision':'INTEGER DEFAULT 0'},
        'notes': {'reply':'INTEGER','owner_id':'INTEGER','edited':'INTEGER',
                  'version':'INTEGER NOT NULL DEFAULT 0','deleted':'INTEGER NOT NULL DEFAULT 0',
                  'resolved':'INTEGER NOT NULL DEFAULT 0'}
    }.items():
        existing={r[1] for r in db.execute('PRAGMA table_info('+table+')')}
        for name,kind in columns.items():
            if name not in existing:
                db.execute(f'ALTER TABLE {table} ADD COLUMN {name} {kind}')
    db.execute('''CREATE TABLE IF NOT EXISTS assets(
        id INTEGER PRIMARY KEY AUTOINCREMENT, task INTEGER, mime TEXT, media BLOB)''')
    db.execute('CREATE INDEX IF NOT EXISTS note_task ON notes(task,id)')
    db.execute('CREATE INDEX IF NOT EXISTS task_parent ON tasks(parent)')
    db.execute("""CREATE TABLE IF NOT EXISTS resources(
        id INTEGER PRIMARY KEY AUTOINCREMENT, client INTEGER NOT NULL,
        kind TEXT NOT NULL, title TEXT NOT NULL, url TEXT, username TEXT,
        body TEXT, secret BLOB, version INTEGER NOT NULL DEFAULT 0)""")
    db.execute('CREATE INDEX IF NOT EXISTS resource_client ON resources(client,id)')
    db.execute("""CREATE TABLE IF NOT EXISTS notification_settings(
        client INTEGER PRIMARY KEY, recipients TEXT NOT NULL, language TEXT NOT NULL)""")
    db.execute("""CREATE TABLE IF NOT EXISTS notification_owner(
        id INTEGER PRIMARY KEY CHECK(id=1), recipients TEXT NOT NULL)""")
    db.execute("""CREATE TABLE IF NOT EXISTS notification_queue(
        id TEXT PRIMARY KEY, client INTEGER NOT NULL, role TEXT NOT NULL,
        recipient TEXT NOT NULL, payload TEXT NOT NULL, attempts INTEGER NOT NULL DEFAULT 0,
        due REAL NOT NULL DEFAULT 0)""")
    # Legacy client names cannot identify an individual account. Only an
    # unambiguous legacy Owner message can safely be assigned to the owner.
    if legacy_notes:
        db.execute("""UPDATE notes SET owner_id=0 WHERE owner_id IS NULL AND author='Owner'
        AND EXISTS (SELECT 1 FROM tasks t JOIN clients c ON c.id=t.client
                    WHERE t.id=notes.task AND c.name != 'Owner' COLLATE NOCASE)""")

def mail_configured():
    return bool(os.environ.get('RESEND_API_KEY') and os.environ.get('RESEND_FROM'))

def notification_settings(db,client):
    if type(client) is not int or not db.execute('SELECT 1 FROM clients WHERE id=?',(client,)).fetchone():
        raise Problem(404,'Client not found.')
    owner=db.execute('SELECT recipients FROM notification_owner WHERE id=1').fetchone()
    row=db.execute('SELECT recipients,language FROM notification_settings WHERE client=?',(client,)).fetchone()
    return dict(owner=json.loads(owner[0]) if owner else [],
                recipients=json.loads(row[0]) if row else [], configured=mail_configured(),
                language=row[1] if row else 'es')

def email_list(value):
    if not isinstance(value,list) or len(value)>50:
        raise Problem(400,'Invalid email list.')
    result=[]
    for email in value:
        if not isinstance(email,str) or len(email)>254 or not re.fullmatch(
                r"[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9.-]*[A-Za-z0-9])?\.[A-Za-z]{2,}",email.strip()):
            raise Problem(400,'Invalid email address.')
        email=email.strip().lower()
        if email not in result:
            result.append(email)
    return result

def notification_action(db,d):
    client=d.get('client')
    settings=notification_settings(db,client)
    if d['op']=='saveNotifications':
        owner=email_list(d.get('owner'))
        recipients=email_list(d.get('recipients'))
        language=d.get('language')
        if language not in ('es','en'):
            raise Problem(400,'Invalid language.')
        db.execute('INSERT OR REPLACE INTO notification_owner VALUES(1,?)',(json.dumps(owner),))
        db.execute('INSERT OR REPLACE INTO notification_settings VALUES(?,?,?)',
                   (client,json.dumps(recipients),language))
        # Discard removed destinations immediately, even if later re-added.
        for row in db.execute('SELECT id,client,role,recipient FROM notification_queue').fetchall():
            current=notification_settings(db,row['client'])
            if row['recipient'] not in current['owner' if row['role']=='owner' else 'recipients']:
                db.execute('DELETE FROM notification_queue WHERE id=?',(row['id'],))
        settings=notification_settings(db,client)
    return settings

def enqueue_notifications(db,d,uid,origin):
    op=d['op']
    task=db.execute('SELECT * FROM tasks WHERE id=?',(d.get('id'),)).fetchone()
    if not task:
        return
    roles=[]
    if uid and op in ('comment','changes','approve','ready','editNote','deleteNote','resolveNote'):
        roles.append('owner')
    if not uid and op in ('ready','comment','status'):
        reply=d.get('reply')
        client_reply=reply is not None and db.execute(
            'SELECT 1 FROM notes WHERE id=? AND task=? AND owner_id IS NOT 0',(reply,task['id'])).fetchone()
        if op=='ready' or (op=='status' and d.get('status')=='ready') or (op=='comment' and (task['status'] in ('ready','approved','changes') or client_reply)):
            roles.append('client')
    if not roles or not mail_configured():
        return
    settings=notification_settings(db,task['client'])
    ids=[task['id']]
    if op=='ready' or (op=='status' and d.get('status')=='ready'):
        ids.extend(pair[0] for pair in d.get('confirm',[]))
    for role in roles:
        language='es' if role=='owner' else settings['language']
        payload=json.dumps(dict(event='ready' if op=='status' and d.get('status')=='ready' else op,language=language,
            links=[origin+'/#/task/'+str(i) for i in dict.fromkeys(ids)]))
        for recipient in settings['owner' if role=='owner' else 'recipients']:
            db.execute('INSERT INTO notification_queue(id,client,role,recipient,payload) VALUES(?,?,?,?,?)',
                       (secrets.token_hex(16),task['client'],role,recipient,payload))

def deliver_notification(path):
    # A lease prevents concurrent workers from claiming the same message.
    import http.client
    with closing(sqlite3.connect(path,timeout=10)) as db, db:
        db.row_factory=sqlite3.Row
        db.execute('BEGIN IMMEDIATE')
        if not mail_configured():
            db.execute('DELETE FROM notification_queue')
            return False
        row=db.execute('SELECT * FROM notification_queue WHERE due<=? ORDER BY due LIMIT 1',
                       (time.time(),)).fetchone()
        if not row:
            return False
        settings=notification_settings(db,row['client'])
        if row['recipient'] not in settings['owner' if row['role']=='owner' else 'recipients']:
            db.execute('DELETE FROM notification_queue WHERE id=?',(row['id'],))
            return True
        db.execute('UPDATE notification_queue SET due=?,attempts=attempts+1 WHERE id=?',
                   (time.time()+60,row['id']))
    payload=json.loads(row['payload'])
    title='Actualización de Handoff' if payload['language']=='es' else 'Handoff update'
    labels={'es':{'comment':'Comentario','changes':'Cambios solicitados','approve':'Aprobada',
                  'ready':'Lista para revisar','editNote':'Comentario editado','deleteNote':'Comentario eliminado','resolveNote':'Comentario resuelto'},
            'en':{'comment':'Comment','changes':'Changes requested','approve':'Approved',
                  'ready':'Ready for review','editNote':'Comment edited','deleteNote':'Comment deleted','resolveNote':'Comment resolved'}}
    event=labels[payload['language']].get(payload['event'],payload['event'])
    body=dict(**{'from':os.environ['RESEND_FROM']},to=[row['recipient']],
              subject=title+' · '+event,text=event+'\n'+'\n'.join(payload['links']))
    retry=True
    try:
        conn=http.client.HTTPSConnection('api.resend.com',timeout=10)
        try:
            conn.request('POST','/emails',json.dumps(body).encode(),{
                'Authorization':'Bearer '+os.environ['RESEND_API_KEY'],
                'User-Agent':'Handoff/1.0','Content-Type':'application/json','Idempotency-Key':row['id']})
            response=conn.getresponse()
            retry=response.status==429 or response.status>=500
            success=200<=response.status<300
        finally:
            conn.close()
    except (OSError,http.client.HTTPException):
        success=False
    with closing(sqlite3.connect(path,timeout=10)) as db, db:
        if success or not retry or row['attempts']>=7:
            db.execute('DELETE FROM notification_queue WHERE id=?',(row['id'],))
        else:
            db.execute('UPDATE notification_queue SET due=? WHERE id=?',
                       (time.time()+min(3600,30*2**row['attempts']),row['id']))
    return True

def start_notification_worker(path):
    import threading
    def work():
        while True:
            try:
                if deliver_notification(path):
                    continue
            except (sqlite3.Error,ValueError,Problem):
                pass
            time.sleep(5)
    threading.Thread(target=work,daemon=True,name='handoff-mail').start()

def state(db, uid, compact=False):
    clients = [dict(c) for c in db.execute(
        'SELECT id,name,username FROM clients WHERE ?=0 OR id=? ORDER BY id',(uid,uid))]
    tasks = {t['id']:dict(t,notes=[],assets=[]) for t in db.execute(
        """SELECT t.*, (SELECT count(*) FROM notes WHERE task=t.id AND deleted=0) AS count
        FROM tasks t WHERE archived IS NULL AND (?=0 OR client=?) ORDER BY position,id""",(uid,uid))}
    for a in db.execute('''SELECT a.id,task,mime FROM assets a JOIN tasks t ON t.id=a.task
             WHERE archived IS NULL AND (?=0 OR client=?) ORDER BY a.id''',(uid,uid)):
        tasks[a['task']]['assets'].append(dict(a))
    if not compact:
        for n in db.execute("""SELECT n.id,task,author,n.owner_id=0 AS is_owner,body,stamp,kind,mime,reply,edited,version FROM notes n
                JOIN tasks t ON n.task=t.id WHERE archived IS NULL AND n.deleted=0 AND (?=0 OR client=?) ORDER BY n.id""",(uid,uid)):
            tasks[n['task']]['notes'].append(dict(n))
    trash=[] if uid else [dict(t) for t in db.execute(
        'SELECT id,client,title,parent,area FROM tasks WHERE archived=id ORDER BY id DESC')]
    return dict(admin=uid==0, clients=clients, tasks=list(tasks.values()),trash=trash)

def comments(db, task, page, actor):
    if type(page) is not int or page < 1:
        raise Problem(400,'Invalid input.')
    total=db.execute('SELECT count(*) FROM notes WHERE task=? AND deleted=0',(task,)).fetchone()[0]
    pages=max(1,(total+9)//10)
    page=min(page,pages)
    rows=db.execute("""SELECT n.id,n.author,n.body,n.stamp,n.kind,n.mime,n.reply,
        n.owner_id=? AS mine,n.owner_id=0 AS is_owner,p.owner_id=0 AS quoted_owner,n.edited,n.version,n.resolved,
        n.owner_id>0 AND (?=0 OR n.owner_id=?) AS can_resolve,
        substr(p.body,1,160) AS quote,p.author AS quoted_author
        FROM notes n LEFT JOIN notes p ON n.reply=p.id AND p.task=n.task AND p.deleted=0
        WHERE n.task=? AND n.deleted=0 ORDER BY n.id DESC LIMIT 10 OFFSET ?""",(actor,actor,actor,task,(page-1)*10))
    notes=[dict(n) for n in rows]
    for note in notes:
        note['mine']=bool(note['mine'])
        note['can_resolve']=bool(note['can_resolve'])
    return dict(notes=notes,page=page,pages=pages,total=total)

def change_note(db,d,task,actor):
    note=db.execute('SELECT * FROM notes WHERE id=? AND task=? AND deleted=0',
                    (d.get('note'),task)).fetchone()
    if not note:
        raise Problem(404,'Message not found.')
    if d['op']=='resolveNote':
        if not note['owner_id'] or actor not in (0,note['owner_id']):
            raise Problem(403,'Not allowed.')
        if type(d.get('version')) is not int or d['version']!=note['version'] or note['resolved']:
            raise Problem(409,'This message has changed. Refresh and try again.')
        db.execute('UPDATE notes SET resolved=1,version=version+1 WHERE id=?',(note['id'],))
        return
    if note['owner_id'] is None or note['owner_id']!=actor:
        raise Problem(403,'Not allowed.')
    if type(d.get('version')) is not int or d['version']!=note['version']:
        raise Problem(409,'This message has changed. Refresh and try again.')
    if d['op']=='deleteNote':
        # Retain the ID as a tombstone so replies and file URLs cannot be
        # accidentally rebound to a future message.
        db.execute("""UPDATE notes SET deleted=1,body='',mime=NULL,media=NULL,
            version=version+1 WHERE id=?""",(note['id'],))
    else:
        body=field(d,'text',False,4000)
        if not body and not note['mime']:
            raise Problem(400,'Write a comment or attach a file.')
        db.execute('UPDATE notes SET body=?,edited=?,version=version+1 WHERE id=?',
                   (body,int(time.time()),note['id']))

def resource_key(db,create=False):
    database=db.execute('PRAGMA database_list').fetchone()[2]
    path=Path(database).with_name('resources.key')
    try:
        if create and not db.execute('SELECT 1 FROM resources WHERE secret IS NOT NULL LIMIT 1').fetchone():
            try:
                fd=os.open(path,os.O_WRONLY|os.O_CREAT|os.O_EXCL,0o600)
            except FileExistsError:
                pass
            else:
                with os.fdopen(fd,'wb') as f:
                    f.write(AESGCM.generate_key(bit_length=256))
                    f.flush()
                    os.fsync(f.fileno())
        fd=os.open(path,os.O_RDONLY|getattr(os,'O_NOFOLLOW',0))
        with os.fdopen(fd,'rb') as f:
            if os.fstat(f.fileno()).st_mode & 0o077:
                raise OSError('Unsafe key permissions')
            key=f.read(33)
        if len(key)!=32:
            raise OSError('Invalid key')
        return key
    except OSError:
        raise Problem(503,'Resource secrets are unavailable.') from None

def resource_url(d,required):
    url=field(d,'url',required,2048)
    if not url:
        return ''
    try:
        parts=urlsplit(url)
        valid=(parts.scheme.lower() in ('http','https') and parts.hostname and
               parts.username is None and parts.password is None and
               not any(c.isspace() or ord(c)<32 for c in url))
        parts.port
    except ValueError:
        valid=False
    if not valid:
        raise Problem(400,'Enter a valid HTTP or HTTPS URL.')
    return url

def resource_action(db,d,uid):
    op=d['op']
    if uid and op not in ('resources','revealResource'):
        raise Problem(403,'Not allowed.')
    client=uid or d.get('client')
    if type(client) is not int or not db.execute('SELECT 1 FROM clients WHERE id=?',(client,)).fetchone():
        raise Problem(404,'Client not found.')
    if uid and op=='revealResource' and d.get('client',uid)!=uid:
        raise Problem(404,'Resource not found.')
    if op=='resources':
        return [dict(r) for r in db.execute("""SELECT id,kind,title,url,username,body,version
            FROM resources WHERE client=? ORDER BY id""",(client,))]
    key=d.get('id')
    old=None
    if key is not None:
        if type(key) is not int:
            raise Problem(400,'Invalid input.')
        old=db.execute('SELECT * FROM resources WHERE client=? AND id=?',(client,key)).fetchone()
        if not old:
            raise Problem(404,'Resource not found.')
        if type(d.get('version')) is not int or d['version']!=old['version']:
            raise Problem(409,'This resource has changed. Refresh and try again.')
    elif op!='resource':
        raise Problem(404,'Resource not found.')
    if op=='removeResource':
        db.execute('DELETE FROM resources WHERE id=? AND client=?',(key,client))
        return
    def aad(item):
        return f'resource:{client}:{item}'.encode()
    if op=='revealResource':
        if old['kind']!='access' or not old['secret']:
            raise Problem(404,'Resource not found.')
        blob=old['secret']
        try:
            password=AESGCM(resource_key(db)).decrypt(blob[:12],blob[12:],aad(key)).decode()
        except (InvalidTag,ValueError,UnicodeError):
            raise Problem(503,'Resource secrets are unavailable.') from None
        return dict(password=password)
    kind=d.get('kind')
    if kind not in ('link','access','note') or (old and kind!=old['kind']):
        raise Problem(400,'Invalid resource kind.')
    title=field(d,'title')
    url=resource_url(d,kind=='link') if kind in ('link','access') else ''
    username=field(d,'username',True,240) if kind=='access' else ''
    body=field(d,'body',True,8000) if kind=='note' else ''
    password=d.get('password','')
    if kind=='access' and (not isinstance(password,str) or len(password)>1024 or (not old and not password)):
        raise Problem(400,'Enter a valid password.')
    values=(kind,title,url,username,body)
    if old:
        db.execute("""UPDATE resources SET kind=?,title=?,url=?,username=?,body=?,
            version=version+1 WHERE id=? AND client=?""",(*values,key,client))
    else:
        key=db.execute("""INSERT INTO resources(kind,title,url,username,body,client)
            VALUES(?,?,?,?,?,?)""",(*values,client)).lastrowid
    if kind=='access' and password:
        cipher=AESGCM(resource_key(db,create=True))
        nonce=secrets.token_bytes(12)
        blob=nonce+cipher.encrypt(nonce,password.encode(),aad(key))
        db.execute('UPDATE resources SET secret=? WHERE id=?',(blob,key))
    return dict(id=key)

def subtree(db, root):
    return [r[0] for r in db.execute("""WITH RECURSIVE tree(id) AS (
        SELECT ? UNION SELECT t.id FROM tasks t JOIN tree ON t.parent=tree.id
        ) SELECT id FROM tree""",(root,))]

def ready_descendants(db,task,confirmed):
    # Compare and apply under the same BEGIN IMMEDIATE as the parent update.
    targets=db.execute("""WITH RECURSIVE tree(id) AS (
        SELECT ? UNION SELECT t.id FROM tasks t JOIN tree ON t.parent=tree.id
        WHERE t.archived IS NULL AND t.client=?
    ) SELECT t.id,t.revision FROM tasks t JOIN tree ON tree.id=t.id
      WHERE t.id!=? AND t.status NOT IN ('ready','approved') ORDER BY t.id""",
      (task['id'],task['client'],task['id'])).fetchall()
    if confirmed!=[list(row) for row in targets]:
        raise Problem(409,'Review selection changed. Refresh and try again.')
    db.executemany("UPDATE tasks SET status='ready',revision=revision+1 WHERE id=?",
                   [(row[0],) for row in targets])

def migrate_legacy_tree(db):
    db.execute('CREATE TABLE IF NOT EXISTS migrations(name TEXT PRIMARY KEY)')
    if db.execute("SELECT 1 FROM migrations WHERE name='task-tree-v1'").fetchone():
        return
    labels=('Componentes reutilizables','Home','Metodología')
    clients=[r[0] for r in db.execute('SELECT id FROM clients')]
    for client in clients:
        rows=db.execute("""SELECT * FROM tasks WHERE client=? AND parent IS NULL
            AND area IS NOT NULL AND area!='General' ORDER BY position,id""",(client,)).fetchall()
        areas={r['area'] for r in rows}
        wrap=all(label in areas for label in labels)
        nodes={}
        def node(key,title,parent,position):
            if key not in nodes:
                item=save_item(db,dict(title=title,parent=parent,area='General',section=''),client)['id']
                db.execute('UPDATE tasks SET position=? WHERE id=?',(position,item))
                nodes[key]=item
            return nodes[key]
        for row in rows:
            area,section=row['area'],row['section']
            position=row['position']
            wrapper=node(('screens',),'Pantallas',None,position) if wrap and area in ('Home','Metodología') else None
            parent=node(('area',area),area,wrapper,position)
            if section:
                parent=node(('section',area,section),section,parent,position)
            # Keep each original task and its entire existing subtree intact.
            ids=subtree(db,row['id'])
            db.executemany("UPDATE tasks SET area='General',section='',revision=revision+1 WHERE id=?",
                           [(i,) for i in ids])
            db.execute('UPDATE tasks SET parent=? WHERE id=?',(parent,row['id']))
    db.execute("INSERT INTO migrations(name) VALUES('task-tree-v1')")

def reopen(db, parent):
    while parent is not None:
        db.execute("""UPDATE tasks SET status=CASE WHEN status='approved' THEN 'pending'
                   ELSE status END, revision=revision+1 WHERE id=?""",(parent,))
        parent=db.execute('SELECT parent FROM tasks WHERE id=?',(parent,)).fetchone()[0]

def save_item(db,d,client,old=None):
    run=db.execute
    title=field(d,'title',size=240)
    parent=d.get('parent',old['parent'] if old else None)
    if parent is not None:
        target=run('SELECT * FROM tasks WHERE id=? AND client=? AND archived IS NULL',
                   (parent,client)).fetchone()
        if type(parent) is not int or not target or (old and parent in subtree(db,old['id'])):
            raise Problem(409,'Invalid parent.')
        area,section=target['area'],target['section']
    else:
        area=field(d,'area') if 'area' in d else (old['area'] if old else 'General')
        section=field(d,'section',False) if 'section' in d else (old['section'] if old else '')
    body=field(d,'description',False,30000) if 'description' in d else (old['description'] if old else '')
    values=(title,body,parent,area,section)
    if old:
        item=old['id']
        if d.get('revision',old['revision'])!=old['revision']:
            raise Problem(409,'This task has changed. Refresh and try again.')
        if old['parent']!=parent:
            reopen(db,old['parent'])
        if (area,section)!=(old['area'],old['section']):
            db.executemany('UPDATE tasks SET area=?,section=?,revision=revision+1 WHERE id=?',
                           [(area,section,i) for i in subtree(db,item)])
        run("""UPDATE tasks SET title=?,description=?,parent=?,area=?,section=?,
            revision=revision+1 WHERE id=?""",(*values,item))
        if (title,body,parent)!=(old['title'],old['description'],old['parent']) or d.get('files') or d.get('remove'):
            run("UPDATE tasks SET status='pending' WHERE id=?",(item,))
            reopen(db,parent)
    else:
        item=run("""INSERT INTO tasks(title,description,parent,area,section,client,position)
                 VALUES(?,?,?,?,?,?,(SELECT coalesce(max(position),0)+1 FROM tasks))""",
                 (*values,client)).lastrowid
        reopen(db,parent)
    files=d.get('files',[])
    remove=d.get('remove',[])
    if not isinstance(files,list) or not isinstance(remove,list) or len(files)>12:
        raise Problem(400,'Invalid input.')
    for key in remove:
        if not run('DELETE FROM assets WHERE id=? AND task=?',(key,item)).rowcount:
            raise Problem(409,'This task has changed. Refresh and try again.')
    for encoded in files:
        mime,blob=media(encoded)
        if not mime:
            raise Problem(400,'Invalid input.')
        run('INSERT INTO assets(task,mime,media) VALUES(?,?,?)',(item,mime,blob))
    return dict(id=item)

def manage(db,d,t):
    run=db.execute
    op=d['op']
    item=t['id']
    if op=='edit':
        return save_item(db,d,t['client'],t)
    if op=='trash':
        db.executemany('UPDATE tasks SET archived=?,revision=revision+1 WHERE id=? AND archived IS NULL',
                       [(item,k) for k in subtree(db,item)])
        reopen(db,t['parent'])
    elif op=='move':
        siblings=[r[0] for r in run("""SELECT id FROM tasks WHERE client=? AND parent IS ?
            AND archived IS NULL AND id!=? ORDER BY position,id""",
            (t['client'],t['parent'],item))]
        before=d.get('before')
        if before is not None and before not in siblings:
            raise Problem(409,'Invalid position.')
        siblings.insert(siblings.index(before) if before else len(siblings),item)
        run_many=[(i,k) for i,k in enumerate(siblings)]
        db.executemany('UPDATE tasks SET position=? WHERE id=?',run_many)
    elif op=='rename':
        name=field(d,'name')
        if d.get('group'):
            run('UPDATE tasks SET area=?,revision=revision+1 WHERE client=? AND area=?',
                (name,t['client'],t['area']))
        else:
            run('UPDATE tasks SET section=?,revision=revision+1 WHERE client=? AND area=? AND section=?',
                (name,t['client'],t['area'],t['section']))


class Handler(BaseHTTPRequestHandler):
    def log_message(self,*args):
        pass

    def send(self, code, body, mime='application/json'):
        if not isinstance(body,bytes):
            body=json.dumps(body).encode()
        partial = None
        if mime.startswith('video/') and 'Range' in self.headers:
            total = len(body)
            match = re.fullmatch(r'bytes=([0-9]{1,12})-([0-9]{0,12})',self.headers['Range'])
            if match:
                start = int(match[1])
                end = min(int(match[2]) if match[2] else total-1,total-1)
                if start > end:
                    code,body,partial = 416,b'',f'bytes */{total}'
                else:
                    code,body,partial = 206,body[start:end+1],f'bytes {start}-{end}/{total}'
        self.send_response(code)
        if mime.startswith('video/'):
            self.send_header('Accept-Ranges','bytes')
        if partial:
            self.send_header('Content-Range',partial)
        self.send_header('Content-Type',mime)
        self.send_header('Cache-Control','no-store')
        self.send_header('X-Content-Type-Options','nosniff')
        self.send_header('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; object-src 'none'")
        self.send_header('Content-Length',str(len(body)))
        if getattr(self,'cookie',None):
            self.send_header('Set-Cookie',self.cookie)
        self.end_headers()
        self.wfile.write(body)

    def handle_app(self):
        try:
            host=self.server.host
            if self.headers.get('Host')!=host or self.headers.get('Origin',self.server.origin)!=self.server.origin:
                raise Problem(403,'Invalid origin.')
            if self.command=='GET':
                assets={'/':('index.html','text/html; charset=utf-8'),'/app.js':('app.js','text/javascript'),
                        '/styles.css':('styles.css','text/css'),'/hills.svg':('hills.svg','image/svg+xml')}
                if self.path in assets:
                    name,mime=assets[self.path]
                    return self.send(200,(ROOT/name).read_bytes(),mime)
                if not re.fullmatch('/(?:file|asset)/[0-9]{1,18}',self.path):
                    raise Problem(404,'Not found.')
                _,kind,key=self.path.split('/')
                data={'op':kind,'id':int(key)}
            else:
                if self.path!='/api' or self.headers.get_content_type()!='application/json':
                    raise Problem(400,'Invalid request.')
                length=int(self.headers.get('Content-Length','0'))
                if not 0<length<=36*1024**2:
                    raise Problem(413,'Request too large.')
                data=json.loads(self.rfile.read(length))
                if not isinstance(data,dict) or data.get('op') in ('file','asset'):
                    raise Problem(400,'Invalid request.')
            with closing(sqlite3.connect(self.server.db,timeout=10)) as db, db:
                db.row_factory=sqlite3.Row
                db.execute('BEGIN IMMEDIATE')
                result=self.action(db,data)
                if data.get('op') in ('comment','changes','approve','ready','status','editNote','deleteNote','resolveNote'):
                    enqueue_notifications(db,data,self.actor_uid,self.server.origin)
            if isinstance(result,tuple):
                self.send(200,*result)
            else:
                self.send(200,{} if result is None else result)
        except Problem as e:
            self.send(e.args[0],dict(error=e.args[1]))
        except sqlite3.IntegrityError:
            self.send(409,dict(error='Client name already exists.'))
        except (ValueError,TypeError,OverflowError,RecursionError):
            self.send(400,dict(error='Invalid input.'))
        except sqlite3.Error:
            self.send(503,dict(error='Database unavailable. Please try again.'))

    do_GET=do_POST=handle_app

    def action(self,db,d):
        op=field(d,'op')
        now=time.time()
        run=db.execute
        if op=='login':
            name=field(d,'username')
            password=d.get('password')
            if not isinstance(password,str) or not 1<=len(password)<=120:
                raise Problem(401,'Incorrect username or password.')
            account=None
            if name=='admin' and secrets.compare_digest(digest(password),self.server.owner_digest):
                uid=0
            else:
                row=run('SELECT * FROM accounts WHERE username=? AND enabled=1',(name,)).fetchone()
                if not row or not matches(password,row['digest']):
                    raise Problem(401,'Incorrect username or password.')
                uid,account=row['client'],row['id']
                if not row['digest'].startswith('pbkdf2$'):
                    run('UPDATE accounts SET digest=? WHERE id=?',(password_hash(password),account))
                    run('UPDATE clients SET digest=NULL WHERE id=?',(uid,))
            key=secrets.token_urlsafe(32)
            run('DELETE FROM sessions WHERE expires<=?',(now,))
            run('INSERT INTO sessions(token,uid,expires,account) VALUES (?,?,?,?)',(digest(key),uid,now+43200,account))
            self.cookie=f'{self.server.cookie_name}={key}; Path=/; HttpOnly; SameSite=Strict; Max-Age=43200'+self.server.cookie_flags
            return
        cookie=SimpleCookie(self.headers.get('Cookie','')).get(self.server.cookie_name)
        token=digest(cookie.value if cookie else '')
        row=run('''SELECT uid,account FROM sessions s WHERE token=? AND expires>? AND
            (uid=0 OR EXISTS (SELECT 1 FROM accounts a WHERE a.id=s.account
                              AND a.client=s.uid AND a.enabled=1))''',(token,now)).fetchone()
        if not row:
            raise Problem(401,'Sign in to continue.')
        uid=row[0]
        self.actor_uid=uid
        if op=='logout':
            run('DELETE FROM sessions WHERE token=?',(token,))
            return
        if op in ('notifications','saveNotifications'):
            if uid:
                raise Problem(403,'Not allowed.')
            return notification_action(db,d)
        if op in ('accounts','access','account'):
            if uid:
                raise Problem(403,'Not allowed.')
            return account_action(db,d)
        if op in ('resources','resource','removeResource','revealResource'):
            return resource_action(db,d,uid)
        if op=='state':
            result=state(db,uid,d.get('compact',False))
            if uid:
                result['clients'][0]['username']=run(
                    'SELECT username FROM accounts WHERE id=?',(row['account'],)).fetchone()[0]
            return result
        if (uid and op in ['client','reset','task','ready','status','edit','trash','restore','rename','move']) or (not uid and op in ['approve','changes']):
            raise Problem(403,'Not allowed.')
        if op=='client':
            name=field(d,'name',size=60)
            username='client-'+secrets.token_hex(4)
            password=secrets.token_urlsafe(18)
            client=run('INSERT INTO clients(name,username) VALUES(?,?)',(name,username)).lastrowid
            run('INSERT INTO accounts(client,username,digest,enabled,is_primary) VALUES(?,?,?,1,1)',
                (client,username,password_hash(password)))
            return dict(username=username,password=password)
        if op in ['reset','task']:
            c=run('SELECT id,username FROM clients WHERE id=?',(d.get('client'),)).fetchone()
            if not c:
                raise Problem(404,'Client not found.')
            if op=='reset':
                password=secrets.token_urlsafe(18)
                primary=run('SELECT id FROM accounts WHERE client=? AND is_primary=1',(c[0],)).fetchone()
                account_action(db,dict(op='account',id=primary[0],client=c[0],username=c[1],password=password))
                return dict(username=c[1],password=password)
            return save_item(db,d,c[0])
        if op=='restore':
            row=run('SELECT * FROM tasks WHERE id=? AND archived=id',(d.get('id'),)).fetchone()
            if not row:
                raise Problem(404,'Task not found.')
            if row['parent'] and not run('SELECT 1 FROM tasks WHERE id=? AND archived IS NULL',(row['parent'],)).fetchone():
                raise Problem(409,'Restore the parent first.')
            run('UPDATE tasks SET archived=NULL,revision=revision+1 WHERE archived=?',(row['id'],))
            reopen(db,row['parent'])
            return
        if op in ('file','asset'):
            table='notes' if op=='file' else 'assets'
            item=run(f"""SELECT media,mime FROM {table} n JOIN tasks t ON t.id=n.task
                WHERE n.id=? AND archived IS NULL AND (?=0 OR t.client=?) AND mime IS NOT NULL""",(d['id'],uid,uid)).fetchone()
            if not item:
                raise Problem(404,'Not found.')
            return tuple(item)
        task=run('SELECT * FROM tasks WHERE id=? AND archived IS NULL AND (?=0 OR client=?)',(d.get('id'),uid,uid)).fetchone()
        if not task:
            raise Problem(404,'Task not found.')
        if op in ('edit','trash','rename','move'):
            return manage(db,d,task)
        if op=='status':
            status=d.get('status')
            if status not in ('pending','blocked','ready','changes'):
                raise Problem(400,'Invalid status.')
            if type(d.get('revision')) is not int or d['revision']!=task['revision']:
                raise Problem(409,'This task has changed. Refresh and try again.')
            if status==task['status']:
                raise Problem(409,'This task has changed. Refresh and try again.')
            if status=='ready':
                ready_descendants(db,task,d.get('confirm',[]))
            run('UPDATE tasks SET status=?,revision=revision+1 WHERE id=?',(status,task['id']))
            if task['status']=='approved':
                reopen(db,task['parent'])
            return
        if op in ('editNote','deleteNote','resolveNote'):
            return change_note(db,d,task['id'],row['account'] if uid else 0)
        if op=='thread':
            return comments(db,task['id'],d.get('page',1),row['account'] if uid else 0)
        if op=='approve' and run("""SELECT 1 FROM tasks WHERE parent=? AND archived IS NULL
                                   AND status!='approved' LIMIT 1""",(task['id'],)).fetchone():
            raise Problem(409,'Approve all subtasks first.')
        status=task['status']
        if op not in ['comment','changes','approve','ready']:
            raise Problem(400,'Unknown action.')
        if ((status=='approved' and ((uid and op!='changes') or (not uid and op!='comment'))) or (op=='ready' and status=='ready') or
                (op=='approve' and status!='ready')):
            raise Problem(409,'This task has changed. Refresh and try again.')
        if op=='ready':
            ready_descendants(db,task,d.get('confirm',[]))
        if op in ['comment','changes']:
            body=field(d,'text',False,4000)
            mime,blob=media(d.get('file'))
            if not body and not mime:
                raise Problem(400,'Write a comment or attach a file.')
            author='Owner' if not uid else run('SELECT name FROM clients WHERE id=?',(uid,)).fetchone()[0]
            reply=d.get('reply')
            if reply is not None and not run('SELECT 1 FROM notes WHERE id=? AND task=? AND deleted=0',(reply,task['id'])).fetchone():
                raise Problem(400,'Invalid reply.')
            run('INSERT INTO notes(task,author,body,stamp,kind,mime,media,reply,owner_id) VALUES(?,?,?,?,?,?,?,?,?)',
                (task['id'],author,body,int(now),op,mime,blob,reply,row['account'] if uid else 0))
        if op=='changes' and status=='approved':
            reopen(db,task['parent'])
        if op!='comment':
            run('UPDATE tasks SET revision=revision+1,status=? WHERE id=?',('approved' if op=='approve' else op,task['id']))

def initialize(folder):
    folder.mkdir(exist_ok=True,mode=0o700,parents=True)
    path=folder/'handoff.sqlite3'
    with closing(sqlite3.connect(path)) as db, db:
        db.row_factory=sqlite3.Row
        db.executescript(SCHEMA)
        db.execute('BEGIN IMMEDIATE')
        upgrade(db)
        if not db.execute('SELECT 1 FROM clients').fetchone():
            name,username,groups=initial()
            db.execute("INSERT INTO clients VALUES(1,?,?,NULL)",(name,username))
            db.executemany('INSERT INTO tasks(client,area,section,title) VALUES(1,?,?,?)',
                [(a,s,t) for a,s,items in groups for t in items])
        migrate_legacy_tree(db)
        initialize_accounts(db)
    return path

def create(folder, port):
    path=initialize(folder)
    http=ThreadingHTTPServer(('127.0.0.1',port),Handler)
    http.db=path
    http.owner=secrets.token_urlsafe(24)
    http.owner_digest=digest(http.owner)
    http.host='127.0.0.1:'+str(http.server_port)
    http.origin='http://'+http.host
    http.cookie_name='handoff_'+str(http.server_port)
    http.cookie_flags=''
    return http

if __name__=='__main__':
    os.umask(0o077)
    http=create(ROOT/'private',8765)
    url='http://127.0.0.1:8765/'
    print('Handoff •',url,'\nOwner username: admin\nOwner password for this run:',http.owner,flush=True)
    webbrowser.open(url+'#'+http.owner)
    try:
        http.serve_forever()
    except KeyboardInterrupt:
        http.server_close()
