export const hubs=['Rohini','Kashmere Gate','Saket','Dwarka','Lajpat Nagar','Shahdara']
export const coords=[[28.73,77.11],[28.67,77.23],[28.52,77.2],[28.59,77.04],[28.57,77.24],[28.69,77.29]]
export const items=['Blankets','Jackets · M','Jackets · L','Jackets · Kids','Sweaters','Socks','Caps','Gloves','Thermals','Sleeping bags','Mattresses']
export const km=(a,b)=>Math.round(10*Math.hypot((coords[a][0]-coords[b][0])*111,(coords[a][1]-coords[b][1])*98))/10
export const sum=a=>a.reduce((x,y)=>x+y,0)
export function seed(){
 return {seq:110,week:'',log:[],donations:[],jobs:[],stock:hubs.map((_,h)=>items.map((_,i)=>[ [180,12,78,123,51,90],[132,0,6,63,15,20]][i]?.[h]??(17*h+13*i)%47)),
 requests:['Yamuna Night Shelter','Saket Outreach','Old Delhi Care Home','Shahdara Night Shelter','Dwarka Community Kitchen','Rohini Outreach'].map((name,i)=>({id:101+i,name,h:[1,2,1,5,3,0][i],i:[0,1,0,2,5,0][i],q:[30,20,18,12,8,25][i],urgent:i<2,done:0,verified:true}))}
}
export const active=j=>['Reserved','On road'].includes(j.status)
export const free=(s,h,i)=>s.stock[h][i]-sum(s.jobs.filter(j=>j.h===h&&j.i===i&&j.status==='Reserved').map(j=>j.q))
export const open=(s,r)=>Math.max(0,r.q-r.done-sum(s.jobs.filter(j=>j.r===r.id&&active(j)).map(j=>j.q)))
export function balance(s,h,i){
 return free(s,h,i)+sum(s.jobs.filter(j=>j.to===h&&j.i===i&&active(j)).map(j=>j.q))-10-sum(s.requests.filter(r=>r.verified&&r.h===h&&r.i===i).map(r=>open(s,r)))
}
export function plan(s){
 let list=[]
 items.forEach((_,i)=>{
 let b=hubs.map((_,h)=>balance(s,h,i)),space=hubs.map((_,h)=>capacity(s,h)-sum(list.filter(t=>t.to===h).map(t=>t.q)))
 const urgent=hubs.map((_,h)=>-b[h]-10-sum(s.requests.filter(r=>r.verified&&!r.urgent&&r.i===i&&r.h===h).map(r=>open(s,r))))
 const supply=hubs.map((_,h)=>free(s,h,i))
 const pairs=hubs.flatMap((_,h)=>hubs.map((_,to)=>({h,to}))).sort((a,b)=>km(a.h,a.to)-km(b.h,b.to))
 // Fill urgent shortages, then other requests, then the reserve.
 for(const phase of ['urgent','requests','reserve'])for(const {h,to} of pairs){
 const shortage=phase==='reserve'?-b[to]:Math.min(-b[to]-10,phase==='urgent'?urgent[to]:Infinity)
 const q=Math.min(b[h],supply[h],shortage,space[to])
 if(q>0){
 const existing=list.find(t=>t.i===i&&t.h===h&&t.to===to)
 if(existing)existing.q+=q
 else list.push({h,to,i,q})
 b[h]-=q;b[to]+=q;space[to]-=q;supply[h]-=q;urgent[to]-=q
 }
 }
 })
 return list
}
export const capacity=(s,h)=>1000-sum(s.stock[h])-sum(s.jobs.filter(j=>j.to===h&&active(j)).map(j=>j.q))
export function expire(s){
 for(let j of s.jobs)if(j.status==='Reserved'&&Date.now()>j.until)j.status='Expired'
}
const check=(ok,msg='This bundle changed. Refresh and try again.')=>{if(!ok)throw Error(msg)}
export function change(s,a){
 let {type,h,i,q,id,name,to,user,r}=a
 const number=x=>Number.isInteger(x)&&x>=0
 const valid=number(h)&&h<hubs.length&&number(i)&&i<items.length&&number(q)&&q>0&&q<=1000
 let req=s.requests.find(x=>x.id===id),j=s.jobs.find(x=>x.id===id),d=s.donations.find(x=>x.id===id)
 const next=()=>++s.seq
 const pin=()=>String(Math.floor(1000+Math.random()*9000))
 // Allocate received batches first. Remaining units come from opening stock.
 function collect(h,i,q){
 let batches=[]
 for(let d of s.donations){
 if(!q||d.i!==i||!d.locations?.[h])continue
 const units=Math.min(q,d.locations[h])
 d.locations[h]-=units;q-=units
 batches.push({batch:d.id,units})
 }
 return batches
 }
 function split(job,q){
 let batches=[]
 for(let b of job.batches||[]){
 const units=Math.min(q,b.units)
 if(units)batches.push({batch:b.batch,units})
 b.units-=units;q-=units
 }
 return batches
 }
 function receipt(job,centre){
 for(const b of job.batches||[]){
 if(!b.units)continue
 const d=s.donations.find(x=>x.id===b.batch)
 if(centre!=null)d.locations[centre]=(d.locations[centre]||0)+b.units
 else d.delivered+=b.units
 d.trail.push({units:b.units,centre,request:job.r})
 }
 }
 function assign(source){
 let target=s.requests.find(x=>x.id===r)
 if(to==null)check(target?.verified&&target.i===i&&open(s,target)>=q,'Request changed or already claimed')
 else check(number(to)&&to<hubs.length&&to!==h&&capacity(s,to)>=q)
 const distance=km(h,to??target.h)
 s.jobs.push({id:next(),user,h,i,q,r,to,distance,status:source?'On road':'Reserved',until:Date.now()+1800000,pick:pin(),drop:pin(),source})
 }
 switch(type){
 case 'donate':case 'need':case 'report':
 check(valid&&typeof name==='string'&&name.trim()&&name.length<=90)
 if(type==='donate')s.donations.push({id:next(),h,i,q,name,date:a.date,status:'Pending'})
 else s.requests.push({id:next(),h,i,q,name,date:a.date,urgent:!!a.urgent,done:0,verified:type==='need'})
 break
 case 'receive':case 'reject':
 check(d?.status==='Pending')
 if(type==='receive'){check(capacity(s,d.h)>=d.q,'Centre full');s.stock[d.h][d.i]+=d.q;Object.assign(d,{locations:{[d.h]:d.q},delivered:0,trail:[],damaged:0})}
 d.status=type==='receive'?'Received':'Rejected';break
 case 'verify':check(req);req.verified=true;break
 case 'damage':check(valid&&free(s,h,i)>=q);s.stock[h][i]-=q;for(let b of collect(h,i,q))s.donations.find(x=>x.id===b.batch).damaged+=b.units;break
 case 'claim':
 check(valid&&free(s,h,i)>=q&&user,'Stock already reserved or insufficient')
 if(to!=null)roomForTransfer()
 assign();break
 case 'weekly':
 if(a.week){if(s.week===a.week)return;s.week=a.week}
 for(const t of plan(s)){({h,i,to,q}=t);user=null;r=null;assign()}
 break
 case 'take':check(j?.status==='Reserved'&&!j.user&&user);j.user=user;break
 case 'edit':{
 check(req&&number(q)&&q>=req.done&&q<=1000,'Quantity cannot be below delivered count')
 req.q=q
 let left=q-req.done
 for(let x of s.jobs.filter(x=>x.r===id&&active(x)).sort((x,y)=>Number(y.status==='On road')-Number(x.status==='On road'))){
 let keep=Math.min(left,x.q),extra=x.q-keep;left-=keep
 if(extra&&x.status==='On road')s.jobs.push({...x,id:next(),source:x.id,batches:split(x,extra),q:extra,status:'Redirect',drop:pin()})
 if(keep)x.q=keep;else x.status='Cancelled'
 }
 break}
 case 'redirect':check(j?.status==='Redirect'&&j.user===user&&valid&&q<=j.q&&h===j.h&&i===j.i&&to==null);assign(id);s.jobs.at(-1).batches=split(j,q);if(q===j.q)j.status='Reassigned';else j.q-=q;break
 case 'return':check(j?.status==='Redirect'&&j.drop===a.code&&capacity(s,j.h)>=j.q);s.stock[j.h][j.i]+=j.q;receipt(j,j.h);j.status='Returned';break
 case 'cancel':check(j?.status==='Reserved'&&j.user===user);j.status='Cancelled';break
 case 'pickup':check(j?.status==='Reserved'&&j.user===user&&user&&j.pick===a.code,'Check pickup code or reservation');s.stock[j.h][j.i]-=j.q;j.batches=collect(j.h,j.i,j.q);j.status='On road';break
 case 'deliver':{
 check(j?.status==='On road'&&j.user===user&&j.drop===a.code&&q===j.q,'Check delivery code and updated quantity')
 if(j.to!=null)s.stock[j.to][j.i]+=q
 else s.requests.find(x=>x.id===j.r).done+=q
 receipt(j,j.to)
 j.status='Delivered';j.points=10+q
 let root=j;while(root.source)root=s.jobs.find(x=>x.id===root.source)
 if(!root.paid){j.reward=root.distance>20?150:root.distance>12?100:root.distance>7?60:root.distance>3?30:0;root.paid=true}
 break}
 case 'approve':check(j?.reward&&!j.approved);j.approved=true;break
 default:throw Error('Unknown action')
 }
 function roomForTransfer(){check(number(to)&&to<hubs.length&&h!==to,'Choose a different centre');check(capacity(s,to)>=q,'Destination full')}
 s.log.unshift({time:Date.now(),type,id:id||s.seq,h,i,q,user})
}

