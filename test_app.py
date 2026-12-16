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
