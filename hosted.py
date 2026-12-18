"""WSGI entry point for a single HTTPS reverse proxy and a persistent SQLite mount."""
from email.message import Message
from http import HTTPStatus
from pathlib import Path
from types import SimpleNamespace
import os
import re
from server import Handler, initialize, start_notification_worker

class Request(Handler):
    def __init__(self, config, environ):
        self.server = config
        self.command = environ['REQUEST_METHOD']
        self.path = environ['PATH_INFO']
        self.rfile = environ['wsgi.input']
        self.headers = Message()
        for key in ('Host','Origin','Cookie','Range'):
            value = environ.get('HTTP_'+key.upper())
            if value is not None:
                self.headers[key] = value
        self.headers['Content-Type'] = environ.get('CONTENT_TYPE','')
        self.headers['Content-Length'] = environ.get('CONTENT_LENGTH') or '0'
        self.out = []

    def send_response(self, code):
        self.status = f'{code} {HTTPStatus(code).phrase}'

    def send_header(self, name, value):
        self.out.append((name,value))

    def end_headers(self):
        pass

def application_for(folder, host, owner_digest):
    if not re.fullmatch('[a-f0-9]{64}',owner_digest) or not re.fullmatch('[a-z0-9.-]+',host):
        raise ValueError('Provide HANDOFF_HOST and HANDOFF_OWNER_SHA256.')
    config=SimpleNamespace(db=initialize(folder),host=host,origin='https://'+host,
        owner_digest=owner_digest,cookie_name='__Host-handoff',cookie_flags='; Secure')

    def app(env, start_response):
        from io import BytesIO
        req=Request(config,env)
        req.wfile=BytesIO()
        if env.get('HTTP_X_FORWARDED_PROTO')!='https':
            req.send(403,{'error':'HTTPS required.'})
        elif req.command not in ('GET','HEAD','POST'):
            req.send(405,{'error':'Method not allowed.'})
        else:
            if req.command=='HEAD':
                req.command='GET'
            req.handle_app()
        start_response(req.status,req.out)
        return [b'' if env['REQUEST_METHOD']=='HEAD' else req.wfile.getvalue()]
    return app

def production():
    os.umask(0o077)
    app=application_for(Path('/data'),os.environ['HANDOFF_HOST'],os.environ['HANDOFF_OWNER_SHA256'])
    start_notification_worker(Path('/data')/'handoff.sqlite3')
    return app
