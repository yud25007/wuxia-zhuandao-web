#!/usr/bin/env python3
# server.py — 带 /proxy?url= 同源代理的静态服务器（绕开浏览器对跨域 https 的 fetch 悬挂）
import http.server
import functools
import os
import sys
from urllib.parse import urlparse, parse_qs
from urllib.request import urlopen, Request

DIR = os.path.dirname(os.path.abspath(__file__))


class H(http.server.SimpleHTTPRequestHandler):
    def _proxy(self):
        u = (parse_qs(urlparse(self.path).query).get('url') or [''])[0]
        try:
            r = urlopen(Request(u, headers={'User-Agent': 'Mozilla/5.0'}), timeout=25)
            body = r.read()
            self.send_response(200)
            self.send_header('Content-Type', r.headers.get('Content-Type') or 'application/octet-stream')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.send_header('Cache-Control', 'max-age=86400')
            self.send_header('Content-Length', str(len(body)))
            self.end_headers()
            self.wfile.write(body)
        except Exception as e:
            self.send_error(502, str(e))

    def _proxy_method(self, method):
        u = (parse_qs(urlparse(self.path).query).get('url') or [''])[0]
        length = int(self.headers.get('Content-Length') or 0)
        body = self.rfile.read(length) if length else b''
        try:
            req = Request(u, data=body or None, method=method,
                          headers={'User-Agent': 'Mozilla/5.0',
                                   'Content-Type': self.headers.get('Content-Type') or 'application/json'})
            r = urlopen(req, timeout=25)
            out = r.read()
            self.send_response(200)
            self.send_header('Content-Type', r.headers.get('Content-Type') or 'application/octet-stream')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.send_header('Content-Length', str(len(out)))
            self.end_headers()
            self.wfile.write(out)
        except Exception as e:
            self.send_error(502, str(e))

    SDK_PREFIXES = ('/data-nexus', '/api/', '/cgi-bin/', '/sdk/')

    def _sdk_stub(self):
        body = b'{}'
        self.send_response(200)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.path.startswith('/proxy?'):
            return self._proxy()
        if self.path.startswith(self.SDK_PREFIXES):
            return self._sdk_stub()
        return super().do_GET()

    def do_POST(self):
        if self.path.startswith('/proxy?'):
            return self._proxy_method('POST')
        if self.path.startswith(self.SDK_PREFIXES):
            return self._sdk_stub()
        return super().do_POST()

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET,POST,OPTIONS')
        self.send_header('Access-Control-Allow-Headers', '*')
        self.end_headers()

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        return super().end_headers()

    def log_message(self, *a):
        pass


if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8010
    handler = functools.partial(H, directory=DIR)
    srv = http.server.ThreadingHTTPServer(('0.0.0.0', port), handler)
    print(f'serving {DIR} on :{port}')
    srv.serve_forever()
