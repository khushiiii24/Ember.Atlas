from backend import server
from pathlib import Path
from tempfile import TemporaryDirectory
import threading,subprocess,os,json,urllib.request,urllib.error
from concurrent.futures import ThreadPoolExecutor

with TemporaryDirectory() as folder:
    server.file=Path(folder)/'test.json'
    server.file.write_text(json.dumps(server.seed()))
    http=server.ThreadingHTTPServer(('127.0.0.1',0),server.Handler)
    threading.Thread(target=http.serve_forever,daemon=True).start()
    url='http://127.0.0.1:'+str(http.server_port)
    signup=json.dumps(dict(op='register',role='NGO',name='Admin',password='Temporary-test-key')).encode()
    token=json.load(urllib.request.urlopen(urllib.request.Request(url+'/api',signup,{'Content-Type':'application/json'})))['token']
    def claim(_):
        body=json.dumps(dict(op='assign',p=4,s=1,h=0,q=30,version=1)).encode()
        try:
            return urllib.request.urlopen(urllib.request.Request(url+'/api',body,{'Content-Type':'application/json','Authorization':token})).status
        except urllib.error.HTTPError as e:
            return e.code
    with ThreadPoolExecutor(max_workers=2) as pool:
        assert sorted(pool.map(claim,range(2)))==[200,409]
    d=json.loads(server.file.read_text())
    assert d['hubs'][0]['stock']==490 and d['sites'][1]['need']==210
    print('Concurrent reservation passed')
    server.file.write_text(json.dumps(server.seed()))
    subprocess.run(['node','tests/check.cjs'],env={**os.environ,'TEST_SITE':url},check=True)
    http.shutdown()
