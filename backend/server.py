from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from .paths import ROOT, SHELTERS
import json, threading, time, secrets, os
from . import accounts

file = ROOT / 'workspace.json'
lock = threading.Lock()
def now(): return int(time.time()*1000)

def seed():
    sites = [('Rohini',28.73,77.11,160),('Kashmere Gate',28.668,77.228,240),
             ('Anand Vihar',28.647,77.313,120),('Dwarka',28.59,77.056,80),
             ('Sarai Kale Khan',28.59,77.255,180),('Okhla',28.54,77.29,60),
             ('Karol Bagh',28.65,77.19,100),('Hauz Khas',28.55,77.2,80)]
    hubs=[('Civil Lines',28.69,77.21,520),('Laxmi Nagar',28.63,77.28,380),('Naraina',28.63,77.135,340)]
    events=[('delivery','Delivery completed','40 blankets to Kashmere Gate',2),
        ('stock','Donation received','120 blankets at Civil Lines',8),
        ('request','New shelter request','Anand Vihar requested 60 blankets',14),
        ('trip','Delivery in transit','Naraina to Dwarka',23),
        ('person','Volunteer joined','Aarav Mehta is available',38),
        ('stock','Donation received','80 blankets at Naraina',55)]
    return dict(version=1,delivered=860,
        sites=[dict(name=n,lat=x,lng=y,need=q,updated=now()-(1800 if i==5 else 10*i)*60000,urgent=i in (1,4)) for i,(n,x,y,q) in enumerate(sites)],
        hubs=[dict(name=n,lat=x,lng=y,stock=q) for n,x,y,q in hubs],
        people=[dict(name=n,cap=[60,40,80,100][i%4],active=True) for i,n in enumerate('Ananya Rao,Rohan Das,Meera Shah,Kabir Singh,Aarav Mehta,Dia Roy,Dev Kumar,Arjun Jain,Anika Sen,Riya Soni,Neha Verma,Raj Malhotra'.split(','))],
        trips=[dict(h=h,s=s,q=40,p=i,status='In transit',code=str(secrets.randbelow(9000)+1000)) for i,(h,s) in enumerate([(0,0),(1,4),(2,3),(0,1)])],
        events=[dict(kind=k,title=t,detail=d,time=now()-m*60000) for k,t,d,m in events])

def check(ok,msg='Invalid input'):
    if not ok: raise ValueError(msg)

def change(d,a):
    check(a['version']==d['version'],'Data changed. Review the latest values and retry.')
    def event(k,t,b):
        d['events'].insert(0,dict(kind=k,title=t,detail=b,time=now()))
    def idx(key,group):
        i=a[key]
        check(type(i)==int and 0<=i<len(d[group]))
        return i
    op=a['op']
    q=a.get('q',1)
    check(type(q)==int and 0<q<=10000)
    if op=='stock':
        h=d['hubs'][idx('h','hubs')]
        h['stock']+=q
        event(op,'Donation received',f"{q} blankets at {h['name']}")
    elif op in ('request','verify'):
        s=d['sites'][idx('s','sites')]
        s['updated']=now()
        if op=='request':
            s['need']+=q
            s['urgent']=s['urgent'] or bool(a.get('urgent'))
            event(op,'New shelter request',f"{s['name']} requested {q} blankets")
        else: event('delivery','Need reconfirmed',s['name'])
    elif op=='join':
        name=a['name'].strip()
        check(1<len(name)<=40 and q<=500)
        d['people'].append(dict(name=name,cap=q,active=True))
        event('person','Volunteer joined',name)
    elif op=='toggle':
        p=d['people'][idx('p','people')]
        check(not any(t['p']==a['p'] and t['status'] in ('Assigned','In transit') for t in d['trips']),'Complete or cancel the assignment first.')
        p['active']=not p['active']
        event('person','Availability changed',p['name'])
    elif op=='assign':
        h=d['hubs'][idx('h','hubs')]
        s=d['sites'][idx('s','sites')]
        p=d['people'][idx('p','people')]
        check(p['active'] and not any(t['p']==a['p'] and t['status'] in ('Assigned','In transit') for t in d['trips']),'Volunteer unavailable')
        check(q<=min(h['stock'],s['need'],p['cap']),'Check remaining need, stock and vehicle capacity.')
        h['stock']-=q
        s['need']-=q
        if not s['need']: s['urgent']=False
        d['trips'].append(dict(h=a['h'],s=a['s'],p=a['p'],q=q,status='Assigned',code=str(secrets.randbelow(9000)+1000)))
        event('trip','Delivery assigned',f"{p['name']} • {q} to {s['name']}")
    else:
        t=d['trips'][idx('id','trips')]
        s=d['sites'][t['s']]
        if op=='cancel':
            check(t['status']=='Assigned')
            t['status']='Cancelled'
            s['need']+=t['q']
            d['hubs'][t['h']]['stock']+=t['q']
            event('request','Pickup cancelled',f"{t['q']} for {s['name']} released")
        elif op=='pickup':
            check(t['status']=='Assigned')
            t['status']='In transit'
            event('trip','Delivery in transit',s['name'])
        else:
            check(op=='finish' and t['status']=='In transit' and a.get('code')==t['code'],'Check the shelter code.')
            t['status']='Delivered'
            d['delivered']+=t['q']
            event('delivery','Delivery completed',f"{t['q']} blankets to {s['name']}")
    d['version']+=1

class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs): super().__init__(*args,directory=ROOT / 'dist',**kwargs)
    def reply(self,obj,status=200):
        b=json.dumps(obj).encode()
        self.send_response(status)
        self.send_header('Content-Type','application/json')
        self.send_header('Cache-Control','no-store')
        self.send_header('Content-Length',str(len(b)))
        self.end_headers()
        self.wfile.write(b)
    def do_GET(self):
        if not self.path.startswith('/api'):
            return super().do_GET()
        with lock:
            d=accounts.initialize(json.loads(file.read_text()))
            if self.path=='/api/setup':
                return self.reply(dict(setup=not any(u['role']=='NGO' for u in d['accounts'])))
            u=accounts.identity(d,self.headers.get('Authorization'))
            if not u:return self.reply(dict(error='Sign in again.'),401)
            if self.path=='/api/directory':return self.reply(json.loads(SHELTERS.read_text()))
            if self.path=='/api/tracks' and u['role']=='NGO':return self.reply(accounts.tracks(d))
            self.reply(accounts.view(d,u))
    def do_POST(self):
        try:
            check(self.path=='/api' and self.headers.get('Content-Type')=='application/json')
            size=int(self.headers['Content-Length'])
            check(0<size<8192)
            a=json.loads(self.rfile.read(size))
            with lock:
                d=accounts.initialize(json.loads(file.read_text()))
                token=self.headers.get('Authorization')
                if a['op'] in ('login','register'):
                    output=accounts.connect(d,a)
                elif a['op']=='logout':
                    u=accounts.identity(d,token)
                    if u and u['role']=='Volunteer':accounts.positions.pop(u['ref'],None)
                    accounts.sessions.pop(token,None)
                    return self.reply({})
                else:
                    u=accounts.identity(d,token)
                    if not u:return self.reply(dict(error='Sign in again.'),401)
                    output=accounts.extras(d,a,u,change)
                    if a['op']=='gps':return self.reply(output)
                    if output is None:output=accounts.view(d,u)
                tmp=file.with_suffix('.tmp')
                tmp.write_text(json.dumps(d))
                os.replace(tmp,file)
                self.reply(output)
        except (ValueError,KeyError,TypeError,AttributeError) as e: self.reply(dict(error=str(e)),409)
    def log_message(self,*args): pass

if __name__=='__main__':
    if not file.exists():
        legacy=ROOT / 'operations.json'
        file.write_text(legacy.read_text() if legacy.exists() else json.dumps(seed()))
    ThreadingHTTPServer(('127.0.0.1',8018),Handler).serve_forever()

