import secrets, hashlib, time, json, math
from pathlib import Path

sessions={}
positions={}
def require(valid, message='Permission denied'):
    if not valid: raise ValueError(message)
def initialize(d):
    for k in ['accounts','invites','donations']: d.setdefault(k,[])
    return d
def digest(password,salt):
    return hashlib.scrypt(password.encode(),salt=salt.encode(),n=16384,r=8,p=1).hex()
def identity(d,token):
    key,end=sessions.get(token,(-1,0))
    if end<time.time() or not 0<=key<len(d['accounts']): return None
    return d['accounts'][key]
def connect(d,a):
    name=a['name'].strip()
    password=a['password']
    require(2<=len(name)<=45 and 10<=len(password)<=128,'Use a name and a password of 10–128 characters.')
    user=next((u for u in d['accounts'] if u['name'].casefold()==name.casefold()),None)
    if a['op']=='login':
        require(user and user['role']==a['role'] and secrets.compare_digest(user['hash'],digest(password,user['salt'])),'Role, name or password incorrect.')
    else:
        require(not user,'Choose another username.')
        role=a['role']
        ref=None
        if role=='NGO':
            require(not any(u['role']=='NGO' for u in d['accounts']),'NGO workspace already claimed.')
        elif role in ('Volunteer','Shelter'):
            invite=next((i for i in d['invites'] if i['key']==a.get('invite') and i['role']==role and i['until']>time.time()),None)
            require(invite,'A valid NGO invitation is required.')
            ref=invite['ref']
            d['invites'].remove(invite)
        else: require(role=='Donor')
        salt=secrets.token_hex(16)
        user=dict(id=len(d['accounts']),name=name,role=role,ref=ref,salt=salt,hash=digest(password,salt))
        d['accounts'].append(user)
    token=secrets.token_urlsafe(32)
    sessions[token]=(user['id'],time.time()+43200)
    return dict(token=token,name=name,role=user['role'],ref=user['ref'])

def view(d,u):
    r=u['role']
    if r=='NGO':
        return {k:v for k,v in d.items() if k not in ['accounts','invites']}
    out=dict(version=d['version'],hubs=[h['name'] for h in d['hubs']])
    out['hubLocations']=[dict(lat=h['lat'],lng=h['lng']) for h in d['hubs']]
    if r=='Donor':
        out['donations']=[dict(x,id=i) for i,x in enumerate(d['donations']) if x['owner']==u['id']]
        return out
    ref=u['ref']
    if r=='Shelter':
        out['site']=d['sites'][ref]
    else:
        out['person']=d['people'][ref]
        out['sites']=[dict(id=i,name=s['name'],need=s['need'],urgent=s['urgent']) for i,s in enumerate(d['sites']) if s['need']]
        out['stocks']=[h['stock'] for h in d['hubs']]
    out['trips']=[]
    for i,t in enumerate(d['trips']):
        if t['s' if r=='Shelter' else 'p']!=ref:continue
        trip=dict(id=i,q=t['q'],hub=d['hubs'][t['h']]['name'],site=d['sites'][t['s']]['name'],status=t['status'])
        if r=='Shelter' and t['status']=='In transit':trip['code']=t['code']
        out['trips'].append(trip)
    return out

def tracks(d):
    for p,x in list(positions.items()):
        if x['time']<time.time()-90 or d['trips'][x['trip']]['status'] not in ('Assigned','In transit'):
            del positions[p]
    return list(positions.values())

def extras(d,a,u,change):
    op=a['op']
    r=u['role']
    ref=u['ref']
    def number(key,limit):
        n=a[key]
        require(type(n)==int and 0<=n<limit,'Invalid selection')
        return n
    if op=='gps':
        require(r=='Volunteer')
        if a.get('stop'):
            positions.pop(ref,None)
        else:
            t=number('trip',len(d['trips']))
            require(d['trips'][t]['p']==ref and d['trips'][t]['status'] in ('Assigned','In transit'))
            lat,lng,accuracy=a['lat'],a['lng'],a['accuracy']
            require(-90<=lat<=90 and -180<=lng<=180 and 0<=accuracy<1e7)
            positions[ref]=dict(p=ref,trip=t,lat=lat,lng=lng,accuracy=accuracy,time=time.time())
        return {'ok':True}
    if op=='invite':
        require(r=='NGO' and a['role'] in ('Shelter','Volunteer'))
        n=number('ref',len(d['sites' if a['role']=='Shelter' else 'people']))
        require(not any(x['role']==a['role'] and x['ref']==n for x in d['accounts']),'Account already linked.')
        d['invites']=[i for i in d['invites'] if i['until']>time.time() and (i['ref'],i['role'])!=(n,a['role'])]
        key=secrets.token_urlsafe(12)
        d['invites'].append(dict(key=key,role=a['role'],ref=n,until=time.time()+86400))
        return dict(key=key)
    require(a['version']==d['version'],'Workspace changed. Review and retry.')
    if op=='pledge':
        require(r=='Donor')
        q=number('q',10001)
        require(q>0)
        h=number('h',len(d['hubs']))
        d['donations'].append(dict(q=q,h=h,owner=u['id'],name=u['name'],status='Pledged',time=int(time.time()*1000)))
        title='New donation pledge'
        detail=f"{q} blankets for {d['hubs'][h]['name']}"
    elif op in ('receive','withdraw'):
        x=d['donations'][number('id',len(d['donations']))]
        require(x['status']=='Pledged')
        if op=='receive':
            require(r=='NGO')
            x['status']='Received'
            x['received']=int(time.time()*1000)
            change(d,dict(op='stock',version=d['version'],q=x['q'],h=x['h']))
            return
        require(r=='Donor' and x['owner']==u['id'])
        x['status']='Withdrawn'
        title='Pledge withdrawn'
        detail=f"{x['q']} blankets"
    elif op=='add_location':
        require(r=='NGO')
        name=a['name'].strip()
        require(2<=len(name)<=70 and a['kind'] in ('Shelter','Hub'),'Enter a site name and type.')
        require(-90<=a['lat']<=90 and -180<=a['lng']<=180,'Enter valid site coordinates.')
        is_hub=a['kind']=='Hub'
        items=d['hubs' if is_hub else 'sites']
        require(not any(x['name'].casefold()==name.casefold() for x in items),'Name already registered.')
        site=dict(name=name,lat=a['lat'],lng=a['lng'],custom=True)
        if is_hub:site['stock']=0
        else:site.update(need=0,urgent=False,updated=0)
        items.append(site)
        title=a['kind']+' added'
        detail=name
    elif op=='enroll':
        require(r=='NGO')
        record=next((x for x in json.loads(Path('shelters.json').read_text())['records'] if x['code']==a['code']),None)
        require(record and not any(s.get('ns')==a['code'] for s in d['sites']),'Check shelter code or existing enrollment.')
        require(28.35<=a['lat']<=28.9 and 76.8<=a['lng']<=77.4,'Provide a Delhi location.')
        d['sites'].append(dict(name=record['name'],ns=record['code'],lat=a['lat'],lng=a['lng'],need=0,urgent=False,updated=0))
        title='DUSIB shelter enrolled'
        detail=record['name']
    else:
        if r=='Volunteer':
            if op in ('assign','toggle'):a['p']=ref
            else:
                require(op in ('pickup','finish','cancel') and d['trips'][number('id',len(d['trips']))]['p']==ref)
        elif r=='Shelter':
            require(op in ('request','verify'))
            a['s']=ref
        else:require(r=='NGO')
        change(d,a)
        # Attribute pledged stock in receipt order. Existing unlabelled stock
        # covers any remaining quantity. Never expose destinations to donors.
        if op=='assign':
            t=d['trips'][-1]
            t['lots']=[]
            left=t['q']
            for i,x in sorted(enumerate(d['donations']),key=lambda pair:pair[1].get('received',0)):
                if x['h']!=t['h'] or x['status']!='Received':continue
                n=min(left,x['q']-x.get('reserved',0)-x.get('delivered',0))
                if n:
                    t['lots'].append([i,n])
                    x['reserved']=x.get('reserved',0)+n
                    left-=n
                if not left:break
        elif op in ('finish','cancel'):
            for i,n in d['trips'][a['id']].get('lots',[]):
                x=d['donations'][i]
                x['reserved']-=n
                if op=='finish':x['delivered']=x.get('delivered',0)+n
        tracks(d)
        return
    d['events'].insert(0,dict(kind='stock',title=title,detail=detail,time=int(time.time()*1000)))
    d['version']+=1
