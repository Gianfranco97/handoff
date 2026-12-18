import base64, json, tempfile, threading, unittest
from http.client import HTTPConnection
from pathlib import Path
import server

class Delivery(unittest.TestCase):
    def test_resource_key_missing_and_ciphertext_binding_fail_closed(self):
        import sqlite3
        from contextlib import closing
        first=self.call('admin','resource',client=1,kind='access',title='One',
                        username='one',password='secret one')['id']
        second=self.call('admin','resource',client=1,kind='access',title='Two',
                         username='two',password='secret two')['id']
        self.reviewer()
        with closing(sqlite3.connect(self.s.db)) as db, db:
            db.execute('UPDATE resources SET secret=(SELECT secret FROM resources WHERE id=?) WHERE id=?',
                       (first,second))
        self.call('R','revealResource',503,client=1,id=second,version=0)
        key=self.s.db.with_name('resources.key')
        self.assertEqual(key.stat().st_mode & 0o077,0)
        key.unlink()
        self.call('R','revealResource',503,client=1,id=first,version=0)
        self.call('admin','resource',503,client=1,kind='access',title='Three',
                  username='three',password='secret three')
        self.assertFalse(key.exists())

    def test_resources_scoped_and_validated(self):
        self.reviewer()
        self.client('Other')
        link=self.call('admin','resource',client=1,kind='link',title='Project',url='https://example.com')
        self.call('admin','resource',400,client=1,kind='link',title='Bad',url='javascript:alert(1)')
        note=self.call('admin','resource',client=1,kind='note',title='Guide',body='Line 1\nLine 2')
        self.assertEqual(len(self.call('R','resources',client=2)),2)
        self.assertEqual(self.call('Other','resources'),[])
        self.call('R','resource',403,client=1,kind='note',title='Bad',body='Bad')
        self.call('Other','removeResource',403,client=1,id=link['id'],version=0)
        self.call('admin','removeResource',409,client=1,id=note['id'],version=999)

    def test_resource_password_is_encrypted_and_revealed_on_demand(self):
        self.reviewer()
        secret='  private password  '
        resource=self.call('admin','resource',client=1,kind='access',title='Hosting',
                           username='user',password=secret)
        listing=self.call('R','resources')
        self.assertNotIn(secret,str(listing))
        self.assertNotIn(secret.encode(),self.s.db.read_bytes())
        self.assertEqual(self.call('R','revealResource',client=1,id=resource['id'],
                                   version=listing[0]['version'])['password'],secret)
        self.call('admin','resource',client=1,id=resource['id'],version=listing[0]['version'],
                  kind='access',title='Updated',username='user',password='')
        updated=self.call('R','resources')[0]
        self.assertEqual(self.call('R','revealResource',client=1,id=updated['id'],
                                   version=updated['version'])['password'],secret)
        self.call('R','revealResource',409,client=1,id=updated['id'],version=0)

    def test_client_change_requests_and_resolution(self):
        self.reviewer()
        self.call('admin','account',client=1,username='second',password='A strong password!')
        self.call('second','login',username='second',password='A strong password!')
        self.call('admin','comment',id=1,text='Owner note',kind='changes')
        owner=self.call('R','thread',id=1)['notes'][0]
        self.assertFalse(owner['can_resolve'])
        self.call('R','comment',id=1,text='General feedback')
        general=self.call('admin','thread',id=1)['notes'][0]
        self.assertTrue(general['can_resolve'])
        self.call('admin','resolveNote',id=1,note=general['id'],version=general['version'])
        self.assertEqual(self.call('R','thread',id=1)['notes'][0]['resolved'],1)
        self.assertEqual(self.call('R','state')['tasks'][0]['status'],'pending')
        self.call('admin','ready',id=1)
        self.call('R','approve',id=1)
        self.call('R','changes',id=1,text='Please revise')
        note=self.call('R','thread',id=1)['notes'][0]
        self.assertEqual((note['kind'],note['resolved'],note['can_resolve']),('changes',0,True))
        self.assertFalse(self.call('second','thread',id=1)['notes'][0]['can_resolve'])
        self.call('second','resolveNote',403,id=1,note=note['id'],version=note['version'])
        self.call('R','resolveNote',id=1,note=note['id'],version=note['version'])
        self.call('admin','resolveNote',409,id=1,note=note['id'],version=note['version'])
        self.assertEqual(self.call('R','thread',id=1)['notes'][0]['resolved'],1)
        self.assertEqual(self.call('R','state')['tasks'][0]['status'],'changes')
        self.call('R','changes',id=1,text='Another request')
        note=self.call('admin','thread',id=1)['notes'][0]
        self.call('admin','resolveNote',id=1,note=note['id'],version=note['version'])
        self.call('admin','resolveNote',403,id=1,note=owner['id'],version=owner['version'])

    def test_owner_cannot_edit_client_message(self):
        self.reviewer()
        self.call("R", "comment", id=1, text="Client message")
        note = self.call("R", "thread", id=1)["notes"][0]
        before = self.s.db.read_bytes()
        self.call("admin", "editNote", 403, id=1,
                  note=note["id"], version=note["version"], text="Changed")
        self.assertEqual(self.s.db.read_bytes(), before)

    def test_note_accounts_are_distinct_and_edits_do_not_reopen(self):
        self.reviewer()
        self.call('admin','account',client=1,username='second',password='A strong password!')
        self.call('second','login',username='second',password='A strong password!')
        self.call('R','comment',id=1,text='First')
        note=self.call('R','thread',id=1)['notes'][0]
        self.assertFalse(self.call('second','thread',id=1)['notes'][0]['mine'])
        self.call('second','editNote',403,id=1,note=note['id'],text='No',version=note['version'])
        self.call('admin','ready',id=1)
        self.call('R','approve',id=1)
        self.call('R','editNote',id=1,note=note['id'],text='Corrected',version=note['version'])
        self.assertEqual(next(t['status'] for t in self.call('R','state')['tasks'] if t['id']==1),'approved')

    def test_owner_status_reopens_ancestors_and_checks_revision(self):
        self.reviewer()
        child=self.call('admin','task',client=1,parent=1,title='Child')['id']
        self.call('admin','ready',id=child)
        self.call('R','approve',id=child)
        self.call('admin','ready',id=1)
        self.call('R','approve',id=1)
        tasks=self.call('admin','state')['tasks']
        revision=next(t['revision'] for t in tasks if t['id']==child)
        self.call('R','status',403,id=child,revision=revision,status='pending')
        self.call('admin','status',409,id=child,revision=revision-1,status='pending')
        self.call('admin','status',400,id=child,revision=revision,status='approved')
        self.call('admin','status',id=child,revision=revision,status='changes')
        tasks=self.call('admin','state')['tasks']
        self.assertEqual(next(t['status'] for t in tasks if t['id']==1),'pending')
        self.assertEqual(next(t['status'] for t in tasks if t['id']==child),'changes')

    def test_note_ownership_edit_delete_and_reply_tombstone(self):
        self.reviewer()
        self.client('Other')
        image=base64.b64encode(b'GIF89a1234567').decode()
        self.call('R','comment',id=1,text='Original',file=image)
        note=self.call('R','thread',id=1)['notes'][0]
        self.assertTrue(note['mine'])
        self.call('admin','editNote',403,id=1,note=note['id'],text='No',version=note['version'])
        self.call('Other','deleteNote',404,id=1,note=note['id'],version=note['version'])
        self.call('admin','comment',id=1,text='Reply',reply=note['id'])
        self.call('R','editNote',id=1,note=note['id'],text='Edited',version=note['version'])
        edited=self.call('R','thread',id=1)['notes'][1]
        self.assertIsNotNone(edited['edited'])
        self.assertEqual(self.call('R','/file/'+str(note['id'])),b'GIF89a1234567')
        self.call('R','deleteNote',409,id=1,note=note['id'],version=note['version'])
        self.call('R','deleteNote',id=1,note=note['id'],version=edited['version'])
        remaining=self.call('R','thread',id=1)['notes']
        self.assertEqual(len(remaining),1)
        self.assertIsNone(remaining[0]['quoted_author'])
        self.call('R','/file/'+str(note['id']),404)
        self.call('R','comment',id=1,text='New')
        self.assertNotEqual(self.call('R','thread',id=1)['notes'][0]['id'],note['id'])

    def test_deep_tree_feedback_stays_on_selected_node(self):
        self.reviewer()
        ids = []
        parent = None
        for depth in range(24):
            parent = self.call("admin", "task", client=1,
                               title=f"Level {depth}", parent=parent)["id"]
            ids.append(parent)
        self.call("R", "comment", id=ids[0], text="Root feedback")
        self.call("R", "comment", id=ids[-1], text="Leaf feedback")
        for task, text in [(ids[0], "Root feedback"),
                           (ids[-1], "Leaf feedback")]:
            notes = self.call("R", "thread", id=task)["notes"]
            self.assertEqual([n["body"] for n in notes], [text])

    def test_seed_groups_are_tree_nodes(self):
        import os
        from unittest.mock import patch
        import sqlite3
        from contextlib import closing
        folder=Path(self.s.db.parent)/'seed-tree'
        with patch.dict(os.environ, {'HANDOFF_SEED':json.dumps(
                ['Studio','studio',[['Website','Home',['Layout']]]])}):
            path=server.initialize(folder)
        with closing(sqlite3.connect(path)) as db:
            rows={r[0]:r[1:] for r in db.execute('SELECT id,title,parent FROM tasks')}
            leaf=next(r for r in rows.values() if r[0]=='Layout')
            self.assertEqual(rows[leaf[1]][0],'Home')
            self.assertEqual(rows[rows[leaf[1]][1]],('Website',None))

    def test_legacy_groups_become_tasks_once(self):
        import sqlite3
        from contextlib import closing
        folder = Path(self.s.db.parent) / 'tree-legacy'
        folder.mkdir()
        path = folder / 'handoff.sqlite3'
        with closing(sqlite3.connect(path)) as db, db:
            db.executescript(server.SCHEMA)
            db.executemany('INSERT INTO clients VALUES(?,?,?,NULL)',
                           [(1,'One','one'),(2,'Two','two')])
            db.executemany('INSERT INTO tasks(id,client,area,section,title,status) VALUES(?,?,?,?,?,?)', [
                (11,1,'Componentes reutilizables','Header','Logo','approved'),
                (12,1,'Componentes reutilizables','Footer','Links','pending'),
                (13,1,'Componentes reutilizables','Componente de reservas','Calendar','ready'),
                (14,1,'Home','','Hero','approved'),
                (15,1,'Metodología','Intro','Process','pending'),
                (16,2,'Home','','Other','pending')])
            db.execute("INSERT INTO notes(id,task,body) VALUES(21,11,'Keep')")
        server.initialize(folder)
        server.initialize(folder)
        with closing(sqlite3.connect(path)) as db:
            rows = {r[0]:r[1:] for r in db.execute(
                'SELECT id,client,title,parent,status FROM tasks')}
            self.assertEqual(rows[11][3],'approved')
            self.assertEqual(rows[14][3],'approved')
            self.assertEqual(db.execute('SELECT task,body FROM notes WHERE id=21').fetchone(),(11,'Keep'))
            self.assertEqual(rows[rows[11][2]][1],'Header')
            components=rows[rows[11][2]][2]
            self.assertEqual(rows[components][1],'Componentes reutilizables')
            self.assertEqual(rows[components][3],'pending')
            screens=rows[rows[14][2]][2]
            self.assertEqual(rows[screens][1],'Pantallas')
            self.assertEqual(rows[rows[rows[15][2]][2]][2],screens)
            self.assertEqual(rows[16][0],2)
            self.assertNotEqual(rows[16][2],screens)
            self.assertEqual(len([r for r in rows.values() if r[1]=='Pantallas']),1)

    def test_move_across_legacy_labels_within_parent(self):
        self.call('admin','move',id=2,before=1)
        import sqlite3
        from contextlib import closing
        with closing(sqlite3.connect(self.s.db)) as db, db:
            db.execute("UPDATE tasks SET area='Different',section='Other' WHERE id=3")
        self.call('admin','move',id=3,before=2)
        self.assertEqual(self.call('admin','state')['tasks'][0]['id'],3)

    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        from unittest.mock import patch
        # Keep API tests focused on task operations, not synthetic group nodes.
        with patch.object(server,'initial',return_value=('Demo','demo',[
                ['General','',['Layout','Copy','Navigation']]])):
            self.s = server.create(Path(tmp.name), 0)
        threading.Thread(target=self.s.serve_forever, daemon=True).start()
        self.addCleanup(self.s.server_close)
        self.addCleanup(self.s.shutdown)
        self.jar = {}
        self.call("admin", "login", username="admin", password=self.s.owner)

    def call(self, who, op, expected=200, **args):
        c = HTTPConnection(*self.s.server_address)
        file = op.startswith("/")
        c.request("GET" if file else "POST", op if file else "/api",
                  None if file else json.dumps(dict(op=op, **args)),
                  {"Cookie":self.jar.get(who,""),"Content-Type":"application/json"})
        r = c.getresponse()
        data = r.read()
        if r.getheader("Set-Cookie"):
            self.jar[who] = r.getheader("Set-Cookie").split(";")[0]
        self.assertEqual(r.status, expected, data[:150])
        return data if file else json.loads(data)

    def client(self, name):
        info = self.call("admin","client",name=name)
        self.call(name,"login",**info)
        return self.call(name,"state")

    def test_notifications_and_blocked_status(self):
        self.reviewer()
        config=self.call('admin','saveNotifications',client=1,owner=['owner@example.com'],
                         recipients=['client@example.com'],language='es')
        self.assertEqual(config,dict(owner=['owner@example.com'],recipients=['client@example.com'],
                                     configured=False,language='es'))
        self.call('R','notifications',403,client=1)
        self.call('R','saveNotifications',403,client=1,owner=[],recipients=[],language='en')
        task=self.call('admin','state')['tasks'][0]
        self.call('admin','status',id=task['id'],revision=task['revision'],status='blocked')
        self.call('admin','comment',id=task['id'],text='Owner note')
        self.call('admin','ready',id=task['id'])
        self.call('R','approve',id=task['id'])
        self.call('admin','comment',id=task['id'],text='Approved note')
        self.assertEqual(self.call('R','state')['tasks'][0]['status'],'approved')

    def test_notification_queue_is_private_and_transactional(self):
        import sqlite3
        from unittest.mock import patch
        patcher=patch.dict('os.environ', RESEND_API_KEY='test', RESEND_FROM='sender@example.com')
        patcher.start()
        self.addCleanup(patcher.stop)
        self.reviewer()
        self.call('admin','saveNotifications',client=1,owner=['owner@example.com'],
                  recipients=['client@example.com','other@example.com'],language='en')
        self.call('admin','ready',id=1)
        self.call('R','comment',id=1,text='Private content')
        with sqlite3.connect(self.s.db) as db:
            rows=db.execute('SELECT recipient,payload FROM notification_queue').fetchall()
        self.assertEqual(sorted(r[0] for r in rows),
                         ['client@example.com','other@example.com','owner@example.com'])
        self.assertNotIn('Private content',str(rows))
        self.assertNotIn('example.com',str(self.call('R','state')))

    def test_seed(self):
        tasks = self.call("admin","state")["tasks"]
        self.assertEqual(len(tasks),3)
        self.assertEqual(tasks[0]["title"],"Layout")
        self.assertTrue(all(t["status"]=="pending" for t in tasks))

    def test_roles(self):
        self.call("anon","state",401)
        self.assertEqual(self.client("A")["tasks"],[])
        self.call("A","client",403,name="B")
        self.call("A","task",403,client=2,title="Bad",area="One")
        self.call("admin","task",client=2,title="Good",area="One")
        self.assertEqual(len(self.call("A","state")["tasks"]),1)
        self.call("A","ready",403,id=1)
        self.call("A","logout")
        self.call("A","state",401)

    def test_review(self):
        self.call("admin","login",username="admin",password=self.s.owner)
        self.call("R","login",**self.call("admin","reset",client=1))
        self.call("R","approve",409,id=1)
        self.call("admin","ready",id=1)
        self.call("admin","approve",403,id=1)
        self.call("R","changes",id=1,text="Fix")
        self.call("admin","ready",id=1)
        self.call("R","approve",id=1)
        t = self.call("admin","state")["tasks"][0]
        self.assertEqual(t["status"],"approved")
        self.assertEqual(t["notes"][0]["body"],"Fix")

    def test_media(self):
        self.client("Other")
        self.call("R","login",**self.call("admin","reset",client=1))
        for i,raw in enumerate([b"\x89PNG\r\n\x1a\n12345678", b"\x00\x00\x00\x18ftypisom1234"],1):
            self.call("R","comment",id=1,file=base64.b64encode(raw).decode())
            self.assertEqual(self.call("admin",f"/file/{i}"),raw)
            self.call("Other",f"/file/{i}",404)
        self.call("Other","comment",404,id=1,text="bad")
        self.call("R","comment",400,id=1,file="YWJj")

    def test_video_range(self):
        raw=b"\x00\x00\x00\x18ftypisom1234"
        self.call("admin","comment",id=1,file=base64.b64encode(raw).decode())
        c=HTTPConnection(*self.s.server_address)
        c.request("GET","/file/1",headers={"Cookie":self.jar["admin"],"Range":"bytes=0-1"})
        r=c.getresponse()
        self.assertEqual((r.status,r.read(),r.getheader("Content-Range")),(206,raw[:2],"bytes 0-1/16"))

    def test_reset_only_invalidates_target_client(self):
        self.client("Other")
        info = self.call("admin", "reset", client=1)
        self.call("R", "login", **info)
        self.call("admin", "reset", client=1)
        self.call("R", "state", 401)
        self.call("Other", "state")
        self.call("admin", "state")

    def test_rejected_cross_tenant_comment_preserves_database(self):
        import hashlib
        self.client("Other")
        before = hashlib.sha256(self.s.db.read_bytes()).digest()
        self.call("Other", "comment", 404, id=1, text="Wrong client")
        self.assertEqual(hashlib.sha256(self.s.db.read_bytes()).digest(), before)

    def test_approval_closes_feedback(self):
        self.call("R", "login", **self.call("admin", "reset", client=1))
        self.call("admin", "ready", id=1)
        self.call("R", "approve", id=1)
        self.call("R", "comment", 409, id=1, text="Late feedback")

    def reviewer(self):
        self.call("R","login",**self.call("admin","reset",client=1))

    def test_ready_confirmation_matches_only_active_unreviewed_descendants(self):
        self.reviewer()
        def add(parent):
            return self.call('admin','task',client=1,parent=parent,title='Task')['id']
        def snapshot():
            return {t['id']:t for t in self.call('admin','state')['tasks']}
        branch=add(1)
        leaf=add(branch)
        ready=add(1)
        approved=add(1)
        hidden=add(1)
        self.call('admin','trash',id=hidden)
        for i in [ready,approved,leaf]:
            self.call('admin','ready',id=i)
        self.call('R','approve',id=approved)
        self.call('R','changes',id=leaf,text='Please revise')
        before=snapshot()
        args=dict(id=1,status='ready',revision=before[1]['revision'])
        confirm=[[i,before[i]['revision']] for i in [branch,leaf]]
        self.call('admin','ready',409,id=1)
        self.call('admin','status',409,**args)
        self.call('admin','status',409,**args,confirm=confirm[:1])
        self.call('R','status',403,**args,confirm=confirm)
        self.assertEqual(snapshot(),before)
        self.call('admin','status',**args,confirm=confirm)
        after=snapshot()
        for i in [1,branch,leaf]:
            self.assertEqual(after[i]['status'],'ready')
        for i in [approved,ready,2]:
            self.assertEqual(after[i],before[i])
        self.assertEqual(after[leaf]['notes'],before[leaf]['notes'])
        self.call('admin','restore',id=hidden)
        self.assertEqual(snapshot()[hidden]['status'],'pending')

    def test_review_aborts_if_confirmed_set_changed(self):
        child=self.call('admin','task',client=1,parent=1,title='Child')['id']
        before=self.call('admin','state')['tasks']
        rev={t['id']:t['revision'] for t in before}
        self.call('admin','ready',id=child)
        self.call('admin','status',409,id=1,status='ready',revision=rev[1],confirm=[[child,rev[child]]])
        self.assertEqual(self.call('admin','state')['tasks'][0]['status'],'pending')

    def test_explicit_parent_approval(self):
        self.reviewer()
        child=self.call("admin","task",client=1,parent=1,title="Child")["id"]
        self.call("admin","ready",id=child)
        self.call("admin","ready",id=1)
        self.call("R","approve",409,id=1)
        self.call("R","comment",id=1,text="General")
        self.call("R","approve",id=child)
        parent=self.call("R","state")["tasks"][0]
        self.assertEqual(parent["status"],"ready")
        self.assertEqual(parent["notes"][0]["body"],"General")
        self.call("R","approve",id=1)
        self.assertEqual(self.call("R","state")["tasks"][0]["status"],"approved")
        self.call("admin","edit",id=child,title="Revised")
        self.assertEqual(self.call("R","state")["tasks"][0]["status"],"pending")

    def test_tree_trash(self):
        self.reviewer()
        child=self.call("admin","task",client=1,parent=1,title="Subtask")["id"]
        self.call("admin","edit",id=1,title="Revised",description="**Markdown**")
        self.call("admin","edit",409,id=1,parent=child,title="Cycle")
        for op in ["edit","trash","restore","move","rename"]:
            self.call("R",op,403,id=1,title="Blocked")
        self.call("admin","trash",id=1)
        self.assertEqual(len(self.call("R","state")["tasks"]),2)
        self.call("R","comment",404,id=child,text="Archived")
        self.call("admin","restore",id=1)
        current=self.call("R","state")["tasks"]
        self.assertEqual(len(current),4)
        self.assertEqual(current[0]["description"],"**Markdown**")
        self.call("admin","move",id=2,before=1)
        self.assertEqual(self.call("R","state",compact=True)["tasks"][0]["id"],2)

    def test_description_media(self):
        self.client("Other")
        self.reviewer()
        image=b'GIF89a1234567'
        self.call("admin","edit",id=1,title="Media",files=[base64.b64encode(image).decode()])
        item=self.call("R","state")["tasks"][0]["assets"][0]
        url="/asset/"+str(item["id"])
        self.assertEqual(self.call("R",url),image)
        self.call("Other",url,404)
        self.call("admin","trash",id=1)
        self.call("R",url,404)
        self.call("admin","restore",id=1)
        self.call("admin","edit",title="Media",id=1,remove=[item["id"]])
        self.call("R",url,404)

    def test_author_display_flags(self):
        self.reviewer()
        self.call("admin","comment",id=1,text="Hello")
        self.call("R","comment",id=1,text="Reply",reply=1)
        reply,original=self.call("R","thread",id=1)["notes"]
        self.assertEqual((reply["is_owner"],reply["quoted_owner"],original["is_owner"]),(0,1,1))
        notes=self.call("R","state")["tasks"][0]["notes"]
        self.assertEqual([n["is_owner"] for n in notes],[1,0])

    def test_page_and_reply(self):
        self.reviewer()
        for i in range(12):
            self.call("R","comment",id=1,text="Comment "+str(i))
        self.call("admin","comment",id=1,text="Answer",reply=1)
        self.call("admin","comment",400,id=2,text="Wrong thread",reply=1)
        newest=self.call("R","thread",id=1,page=1)
        self.assertEqual((newest["pages"],len(newest["notes"])),(2,10))
        self.assertEqual(newest["notes"][0]["quote"],"Comment 0")
        self.assertEqual(len(self.call("admin","thread",id=1,page=2)["notes"]),3)
        self.assertEqual(self.call("R","state",compact=True)["tasks"][0]["count"],13)

    def test_existing_database_upgrade(self):
        import sqlite3
        from contextlib import closing
        legacy=self.s.db.parent/'legacy'
        legacy.mkdir()
        with closing(sqlite3.connect(legacy/'handoff.sqlite3')) as db,db:
            db.executescript("""
                CREATE TABLE clients(id INTEGER PRIMARY KEY,name TEXT,username TEXT,digest TEXT);
                CREATE TABLE tasks(id INTEGER PRIMARY KEY,client INTEGER,area TEXT,section TEXT,title TEXT,status TEXT);
                CREATE TABLE notes(id INTEGER PRIMARY KEY,task INTEGER,author TEXT,body TEXT,stamp INTEGER,kind TEXT,mime TEXT,media BLOB);
                INSERT INTO clients VALUES(1,'Studio','studio',NULL);
                INSERT INTO tasks VALUES(20,1,'Home','Hero','Video','ready');
                INSERT INTO notes VALUES(10,20,'Studio','Keep me',1,'comment','image/gif',X'47494638');
            """)
        server.initialize(legacy)
        path=server.initialize(legacy)
        with closing(sqlite3.connect(path)) as db:
            task=db.execute('SELECT id,title,status,parent FROM tasks WHERE id=20').fetchone()
            self.assertEqual(task[:3],(20,'Video','ready'))
            section=db.execute('SELECT title,parent FROM tasks WHERE id=?',(task[3],)).fetchone()
            self.assertEqual(section[0],'Hero')
            self.assertEqual(db.execute('SELECT title FROM tasks WHERE id=?',(section[1],)).fetchone()[0],'Home')
            self.assertEqual(db.execute('SELECT id,task,body,media FROM notes').fetchall(),[(10,20,'Keep me',b'GIF8')])

    def test_invalid_reply_leaves_database_unchanged(self):
        self.call("admin", "comment", id=1, text="Original")
        note = self.call("admin", "thread", id=1)["notes"][0]["id"]
        before = self.s.db.read_bytes()
        self.call("admin", "comment", 400, id=2, text="Wrong thread", reply=note)
        self.assertEqual(self.s.db.read_bytes(), before)

    def test_account_management(self):
        self.reviewer()
        before=self.call("admin","accounts",client=1)
        self.assertEqual(len(before),1)
        self.assertNotIn('digest',str(before))
        for op in ('accounts','account','access'):
            self.call("R",op,403,client=1,id=before[0]['id'])
        key='Testing this 2026!'
        second=self.call("admin","account",client=1,username="Reviewer.2",password=key)
        self.assertEqual(len(self.call("admin","accounts",client=1)),2)
        self.call("second","login",username="reviewer.2",password=key)
        self.assertEqual(len(self.call("second","state")["tasks"]),3)
        self.assertEqual(self.call("second","state")["clients"][0]["username"],"Reviewer.2")
        self.call("admin","account",client=1,id=second['id'],username="Reviewer.3")
        self.call("second","state",401)
        self.call("old","login",401,username="Reviewer.2",password=key)
        self.call("second","login",username="Reviewer.3",password=key)
        self.call("admin","account",client=1,id=second['id'],username="Reviewer.3",password=key+'2')
        self.call("second","state",401)
        self.call("second","login",401,username="Reviewer.3",password=key)
        self.call("second","login",username="Reviewer.3",password=key+'2')
        self.call("R","state")
        self.call("admin","access",client=1,id=second['id'],enabled=False)
        self.call("second","state",401)
        self.call("second","login",401,username="Reviewer.3",password=key+'2')
        self.call("R","state")
        self.call("admin","access",client=1,id=second['id'],enabled=True)
        self.call("second","state",401)
        self.call("second","login",username="Reviewer.3",password=key+'2')

    def test_suspended_account_password_edit_does_not_restore_access(self):
        self.client("Account client")
        cid = self.call("Account client", "state")["clients"][0]["id"]
        account = self.call("admin", "accounts", client=cid)[0]
        self.call("admin", "access", client=cid, id=account["id"], enabled=False)
        self.call("admin", "account", client=cid, id=account["id"],
                  username=account["username"], password="replacement-pass-123")
        self.call("blocked", "login", 401, username=account["username"],
                  password="replacement-pass-123")

    def test_account_validation(self):
        self.client("Other")
        initial=self.call("admin","accounts",client=1)[0]
        self.assertFalse(initial['configured'])
        self.call("admin","access",409,client=1,id=initial['id'],enabled=True)
        self.call("admin","account",404,client=2,id=initial['id'],username='wrong')
        self.call("admin","account",400,client=1,username='admin',password='not a real key')
        self.call("admin","account",400,client=1,username='new',password='short')
        self.call("admin","account",409,client=2,username=initial['username'].upper(),password='not a real key')
        self.call("admin","account",client=1,id=initial['id'],username='Studio',password='not a real key')
        self.call('R','login',username='Studio',password='not a real key')
        self.assertEqual(self.call('R','state')['clients'][0]['username'],'Studio')
        self.call('Other','state')

    def test_account_upgrade_preserves_sessions_and_disabled_state(self):
        import sqlite3
        from contextlib import closing
        legacy=self.s.db.parent/'legacy-accounts'
        legacy.mkdir()
        with closing(sqlite3.connect(legacy/'handoff.sqlite3')) as db,db:
            db.executescript("""
                CREATE TABLE clients(id INTEGER PRIMARY KEY,name TEXT,username TEXT,digest TEXT);
                CREATE TABLE sessions(token TEXT PRIMARY KEY,uid INTEGER,expires REAL);
                INSERT INTO sessions VALUES('test-token',1,9999999999);
            """)
            db.execute("INSERT INTO clients VALUES(1,'Studio','studio',?)",(server.digest('old-key'),))
        path=server.initialize(legacy)
        self.s.db=path
        self.call("admin","login",username="admin",password=self.s.owner)
        self.call("R","login",username="studio",password="old-key")
        with closing(sqlite3.connect(path)) as db:
            self.assertEqual(db.execute("SELECT account FROM sessions WHERE token='test-token'").fetchone()[0],1)
            self.assertTrue(db.execute("SELECT digest FROM accounts").fetchone()[0].startswith("pbkdf2$"))
        self.call("admin","access",client=1,id=1,enabled=False)
        server.initialize(legacy)
        self.call("R","state",401)
        self.call("R","login",401,username="studio",password="old-key")
        self.assertEqual(len(self.call("admin","accounts",client=1)),1)
