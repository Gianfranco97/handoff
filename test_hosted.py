import io
import json
import tempfile
import unittest
from pathlib import Path
from wsgiref.util import setup_testing_defaults
from hosted import application_for
from server import digest

class Hosted(unittest.TestCase):
    def setUp(self):
        tmp=tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.folder=Path(tmp.name)
        self.host='handoff.example.test'
        self.app=application_for(self.folder,self.host,digest('test-owner'))

    def request(self, host=None, proto='https', origin=None, cookie='', **data):
        env={}
        setup_testing_defaults(env)
        raw=json.dumps(data).encode()
        env.update(REQUEST_METHOD='POST',PATH_INFO='/api',HTTP_HOST=host or self.host,
            HTTP_X_FORWARDED_PROTO=proto, HTTP_ORIGIN=origin or 'https://'+self.host,
            CONTENT_TYPE='application/json',CONTENT_LENGTH=str(len(raw)),HTTP_COOKIE=cookie)
        env['wsgi.input']=io.BytesIO(raw)
        response=[]
        result=b''.join(self.app(env,lambda code,headers:response.extend([code,dict(headers)])))
        return int(response[0][:3]),response[1],json.loads(result)

    def test_delivery_retries_privately_and_drops_removed_addresses(self):
        import sqlite3
        from unittest.mock import patch, MagicMock
        from server import deliver_notification
        from contextlib import closing
        path=self.folder/'handoff.sqlite3'
        with patch.dict('os.environ',RESEND_API_KEY='test-key',RESEND_FROM='sender@example.com'):
            with closing(sqlite3.connect(path)) as db, db:
                db.execute("INSERT INTO notification_owner VALUES(1,?)",('["owner@example.com"]',))
                db.execute("INSERT INTO notification_queue(id,client,role,recipient,payload) VALUES(?,?,?,?,?)",
                           ('message',1,'owner','owner@example.com',
                            json.dumps(dict(event='comment',language='es',links=['https://example.test/#/task/1']))))
            with patch('http.client.HTTPSConnection') as connection:
                conn=connection.return_value
                conn.getresponse.return_value.status=503
                self.assertTrue(deliver_notification(path))
                self.assertFalse(deliver_notification(path))
                args=conn.request.call_args.args
                self.assertEqual(args[:2],('POST','/emails'))
                self.assertEqual(json.loads(args[2])['to'],['owner@example.com'])
                self.assertEqual(args[3]['Idempotency-Key'],'message')
                self.assertIn('Comentario',json.loads(args[2])['subject'])
                self.assertIn('User-Agent',args[3])
            with closing(sqlite3.connect(path)) as db, db:
                db.execute('UPDATE notification_queue SET due=0')
                db.execute('DELETE FROM notification_owner')
            with patch('http.client.HTTPSConnection') as connection:
                self.assertTrue(deliver_notification(path))
                connection.assert_not_called()

    def test_https_boundary(self):
        for args in [dict(host='alien.test'),dict(proto='http'),dict(origin='https://alien.test')]:
            self.assertEqual(self.request(**args,op='state')[0],403)
        self.assertEqual(self.request(op='state')[0],401)

    def test_restart(self):
        code,headers,_=self.request(op='login',username='admin',password='test-owner')
        self.assertEqual(code,200)
        cookie=headers['Set-Cookie']
        self.assertIn('; Secure',cookie)
        cookie=cookie.split(';')[0]
        self.assertEqual(self.request(op='ready',id=1,cookie=cookie)[0],200)
        self.app=application_for(self.folder,self.host,digest('test-owner'))
        self.assertEqual(self.request(op='state',cookie=cookie)[2]['tasks'][0]['status'],'ready')

    def test_invalid_key(self):
        with self.assertRaises(ValueError):
            application_for(self.folder,self.host,'')
        self.assertEqual(self.request(op='login',username='admin',password=digest('test-owner'))[0],401)
