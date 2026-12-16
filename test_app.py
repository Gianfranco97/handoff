import base64, json, tempfile, threading, unittest
from http.client import HTTPConnection
from pathlib import Path
import server

class Delivery(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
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

    def test_explicit_parent_approval(self):
        self.reviewer()
        child=self.call("admin","task",client=1,parent=1,title="Child")["id"]
        self.call("admin","ready",id=1)
        self.call("R","approve",409,id=1)
        self.call("R","comment",id=1,text="General")
        self.call("admin","ready",id=child)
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
            self.assertEqual(db.execute('SELECT id,title,status,parent FROM tasks').fetchall(),[(20,'Video','ready',None)])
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
