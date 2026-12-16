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
