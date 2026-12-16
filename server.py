import base64
import hashlib
import json
import os
import re
import secrets
import sqlite3
import time
import webbrowser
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

def state(db, uid):
    clients = [dict(c) for c in db.execute(
        'SELECT id,name,username FROM clients WHERE ?=0 OR id=? ORDER BY id',(uid,uid))]
    tasks = {t['id']:dict(t,notes=[]) for t in db.execute(
        'SELECT * FROM tasks WHERE ?=0 OR client=? ORDER BY id',(uid,uid))}
    for n in db.execute("""SELECT n.id,task,author,body,stamp,kind,mime FROM notes n
            JOIN tasks t ON n.task=t.id WHERE ?=0 OR client=? ORDER BY n.id""",(uid,uid)):
        tasks[n['task']]['notes'].append(dict(n))
    return dict(admin=uid==0, clients=clients, tasks=list(tasks.values()))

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
                if not re.fullmatch('/file/[0-9]{1,18}',self.path):
                    raise Problem(404,'Not found.')
                data={'op':'file','id':int(self.path[6:])}
            else:
                if self.path!='/api' or self.headers.get_content_type()!='application/json':
                    raise Problem(400,'Invalid request.')
                length=int(self.headers.get('Content-Length','0'))
                if not 0<length<=36*1024**2:
                    raise Problem(413,'Request too large.')
                data=json.loads(self.rfile.read(length))
                if not isinstance(data,dict) or data.get('op')=='file':
                    raise Problem(400,'Invalid request.')
            with closing(sqlite3.connect(self.server.db,timeout=10)) as db, db:
                db.row_factory=sqlite3.Row
                db.execute('BEGIN IMMEDIATE')
                result=self.action(db,data)
            if isinstance(result,tuple):
                self.send(200,*result)
            else:
                self.send(200,result or {})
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
            password=field(d,'password')
            if name=='admin' and secrets.compare_digest(digest(password),self.server.owner_digest):
                uid=0
            else:
                row=run('SELECT id FROM clients WHERE username=? AND digest=?',(name,digest(password))).fetchone()
                if not row:
                    raise Problem(401,'Incorrect username or password.')
                uid=row[0]
            key=secrets.token_urlsafe(32)
            run('DELETE FROM sessions WHERE expires<=?',(now,))
            run('INSERT INTO sessions VALUES (?,?,?)',(digest(key),uid,now+43200))
            self.cookie=f'{self.server.cookie_name}={key}; Path=/; HttpOnly; SameSite=Strict; Max-Age=43200'+self.server.cookie_flags
            return
        cookie=SimpleCookie(self.headers.get('Cookie','')).get(self.server.cookie_name)
        token=digest(cookie.value if cookie else '')
        row=run('SELECT uid FROM sessions WHERE token=? AND expires>?',(token,now)).fetchone()
        if not row:
            raise Problem(401,'Sign in to continue.')
        uid=row[0]
        if op=='logout':
            run('DELETE FROM sessions WHERE token=?',(token,))
            return
        if op=='state':
            return state(db,uid)
        if (uid and op in ['client','reset','task','ready']) or (not uid and op in ['approve','changes']):
            raise Problem(403,'Not allowed.')
        if op=='client':
            name=field(d,'name',size=60)
            username='client-'+secrets.token_hex(4)
            password=secrets.token_urlsafe(18)
            run('INSERT INTO clients(name,username,digest) VALUES(?,?,?)',(name,username,digest(password)))
            return dict(username=username,password=password)
        if op in ['reset','task']:
            c=run('SELECT id,username FROM clients WHERE id=?',(d.get('client'),)).fetchone()
            if not c:
                raise Problem(404,'Client not found.')
            if op=='reset':
                password=secrets.token_urlsafe(18)
                run('UPDATE clients SET digest=? WHERE id=?',(digest(password),c[0]))
                run('DELETE FROM sessions WHERE uid=?',(c[0],))
                return dict(username=c[1],password=password)
            run('INSERT INTO tasks(client,area,section,title) VALUES(?,?,?,?)',
                (c[0],field(d,'area'),field(d,'section',False),field(d,'title',size=240)))
            return
        if op=='file':
            item=run("""SELECT media,mime FROM notes n JOIN tasks t ON t.id=n.task
                WHERE n.id=? AND (?=0 OR t.client=?) AND mime IS NOT NULL""",(d['id'],uid,uid)).fetchone()
            if not item:
                raise Problem(404,'Not found.')
            return tuple(item)
        task=run('SELECT * FROM tasks WHERE id=? AND (?=0 OR client=?)',(d.get('id'),uid,uid)).fetchone()
        if not task:
            raise Problem(404,'Task not found.')
        status=task['status']
        if op not in ['comment','changes','approve','ready']:
            raise Problem(400,'Unknown action.')
        if (status=='approved' or (op=='ready' and status=='ready') or
                (op in ['changes','approve'] and status!='ready')):
            raise Problem(409,'This task has changed. Refresh and try again.')
        if op in ['comment','changes']:
            body=field(d,'text',False,4000)
            mime,blob=media(d.get('file'))
            if not body and not mime:
                raise Problem(400,'Write a comment or attach a file.')
            author='Owner' if not uid else run('SELECT name FROM clients WHERE id=?',(uid,)).fetchone()[0]
            run('INSERT INTO notes(task,author,body,stamp,kind,mime,media) VALUES(?,?,?,?,?,?,?)',
                (task['id'],author,body,int(now),op,mime,blob))
        if op!='comment':
            run('UPDATE tasks SET status=? WHERE id=?',('approved' if op=='approve' else op,task['id']))

def initialize(folder):
    folder.mkdir(exist_ok=True,mode=0o700,parents=True)
    path=folder/'handoff.sqlite3'
    with closing(sqlite3.connect(path)) as db, db:
        db.executescript(SCHEMA)
        db.execute('BEGIN IMMEDIATE')
        if not db.execute('SELECT 1 FROM clients').fetchone():
            name,username,groups=initial()
            db.execute("INSERT INTO clients VALUES(1,?,?,NULL)",(name,username))
            db.executemany('INSERT INTO tasks(client,area,section,title) VALUES(1,?,?,?)',
                [(a,s,t) for a,s,items in groups for t in items])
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
