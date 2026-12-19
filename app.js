import {hubs,items,free,open,plan,km,sum,balance,capacity,coords} from './logic.mjs'
import {mount,landscape,toggle,isPaused} from './scene.js'
const $=s=>document.querySelector(s),modal=$('dialog')
let main=$('main')
let vehicle=0,range=0,s,page,user=sessionStorage.person||'Aarav',hub=1,filter='',timer,version=0
const icon=n=>'<i data-lucide="'+n+'"></i>'
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn=(label,a,cl='',ic='')=>`<button class="${cl}" data-action="${esc(JSON.stringify(a))}">${ic?icon(ic):''}${label}</button>`
const go=(p,title,ic='',cl='')=>`<a class="${cl}" href="#${p}">${ic?icon(ic):''}${title}</a>`
const brand=go('home','<span class="symbol"><svg viewBox="0 0 40 44"><path fill="#0d53af" d="M19 1C21 14 3 16 4 29a16 15 0 0032-2c0-6-3-12-8-16l-1 9Q27 8 19 1"/></svg>'+icon('snowflake')+'</span>Ember Altas','','brand')
const pages={home:'Home',centres:'Storehouses',missions:'Volunteer',requests:'Shelters',manage:'Operations',wallet:'Rewards',history:'Donations'}
const card=(title,desc,actions='',top='')=>`<article>${top}<h3>${title}</h3><p>${desc}</p><div class="actions">${actions}</div></article>`
const tag=(x,c='')=>'<span class="tag '+c+'">'+x+'</span>'
const grid=(list,empty='Nothing here yet.')=>'<div class="grid">'+(list.join('')||'<p>'+empty+'</p>')+'</div>'
const options=(list,sel)=>list.map((x,i)=>`<option value="${i}" ${+sel===i?'selected':''}>${x}</option>`).join('')
const select=(list,sel,id)=>'<select aria-label="'+id+'" name="'+id+'">'+options(list,sel)+'</select>'
const dest=j=>j.to!=null?hubs[j.to]+' centre':esc(s.requests.find(r=>r.id===j.r)?.name)
const fmt=d=>new Date(d).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'})
const total=()=>sum(s.stock.map((v,h)=>sum(v.map((_,i)=>free(s,h,i)))))
const needs=()=>s.requests.filter(r=>r.verified&&r.done<r.q)
const donate=()=>btn('Donate now',{type:'donate'},'primary','heart')
function header(){
 $('header').innerHTML=brand+'<nav>'+Object.entries(pages).slice(0,5).map(([p,x])=>go(p,x,'',p===page?'active':'')).join('')+'</nav><div class="tools">'+btn(hindi?"EN":"हिं",{type:"lang"},"round lang")+btn(icon(isPaused()?'play':'pause')+'<span class="sr">Toggle motion</span>',{type:'motion'},'round')+donate()+btn(icon('menu')+'<span class="sr">Menu</span>',{type:'menu'},'round burger')+'</div>'
}
function home(){
 let stats=[['warehouse',6,'Storehouses'],['package-open',total(),'Items available'],['tent-tree',needs().length,'Open requests'],['truck',s.jobs.filter(j=>j.status==='On road').length,'In transit']]
 return `<section class="journey"><div class="hero"><div class="world"></div>
 <div class="intro"><div class="eyebrow">${icon('snowflake')} WINTER RELIEF NETWORK</div>
 <h1>Delivering<br><em>warmth.</em></h1>
 <p>Connect donations, local storehouses and volunteers to get winter essentials to those who need them most.</p>
 <div class="actions">${btn('Donate supplies',{type:'donate'},'primary','package-plus')}${go('missions','Volunteer '+icon('arrow-up-right'),'','outline')}</div>
 </div>
 <div class="clock"><div><strong>Morning</strong><span>07:00</span><small>Scroll through the day</small></div><div><i data-lucide="sunrise"></i><i data-lucide="sun"></i><i data-lucide="sunset"></i><i data-lucide="moon"></i></div><input aria-label="Delivery time" type="range" min="0" max="1000" value="0"></div>
 <div class="tryLab">${btn("Simulate cold wave",{type:"lab"},"frost","snowflake")}</div><div class="scroll">${icon('mouse')} Follow the truck</div></div></section>
 <section class="wrap after"><div class="stats">${stats.map(([ic,n,x])=>'<div><b>'+icon(ic)+'</b><div><strong>'+n.toLocaleString('en-IN')+'</strong><small>'+x+'</small></div></div>').join('')}</div>
 <div class="eyebrow">HOW IT WORKS</div><h2>From donation to doorstep</h2>
 ${grid([card('Give where it counts','Compare local shortages before choosing your drop-off centre.',donate(),'❄ 01'),card('Move supplies','Help balance stock between Delhi neighbourhoods.',go('centres','Explore centres →'),'❄ 02'),card('Deliver warmth','Claim a pickup, confirm delivery and earn travel rewards.',go('missions','Find a mission →'),'❄ 03')])}
 <h2>Needed in Delhi</h2>${requestCards(needs().slice(0,3),false)}
 <div class="actions">${btn('Report a need',{type:'report'})}${go('history','Track a donation →')}${go('wallet','Rewards →')}</div><p>Delhi pilot · Sample records · All changes saved locally</p></section>`
}
function requestCards(rows,edit=true){
 return grid(rows.map(r=>card(esc(r.name),hubs[r.h]+' · '+items[r.i]+'<br>'+r.done+' of '+r.q+' delivered · '+open(s,r)+' unclaimed<br>'+esc(r.date||'Today'),edit?btn('Update need',{type:'edit',id:r.id})+go('missions','Find pickup →'):go('missions','View missions →'),tag(!r.verified?'Awaiting review':r.done===r.q?'Complete':r.urgent?'Urgent':'Standard',r.urgent?'red':''))))
}
const boards={
 centres:[.29,'Find supplies and check stock across six Delhi neighbourhoods.','Inventory','warehouse'],
 missions:[.61,'Choose a pickup and bring winter essentials to a nearby shelter.','Browse pickups','truck'],
 requests:[.96,'Request essentials and follow each delivery to your door.','Request supplies','house-heart'],
 manage:[0,'Balance local stock, coordinate transfers and confirm handovers.','Redistribution plan','route']
}
let layer=location.hash==='#manage'?2:location.hash==='#requests'?1:0,focusKey='',zoom=1,mapOpen=true,panX=0,panY=0
function board(){
 if(!boards[page])return '<h1>'+pages[page]+'</h1>'
 const [stage,copy,label,ic]=boards[page]
 const action=page==='requests'?{type:'need'}:page==='manage'?{type:'plan'}:{type:'jump'}
 return `<div class="summit"><div class="diorama" data-stage="${stage}"></div>
 <div class="eyebrow">${icon('snowflake')} DELHI &nbsp; / &nbsp; WINTER RELIEF</div>
 <h1>${pages[page]}</h1><p>${copy}</p>
 <div class="actions">${btn(label,action,'primary',ic)}${btn(mapOpen?'Hide map':'Show map',{type:'atlas'},'outline','map')}${page==='manage'?btn('Simulate cold wave',{type:'lab'},'frost','snowflake'):''}</div></div>
 <div id="atlas">${mapOpen?atlas():''}</div><div id="tasks"></div>`
}
const routeKey=j=>j.id?'job'+j.id:[j.h,j.to,j.r,j.i].join('-')
const routeEnd=j=>j.to??s.requests.find(r=>r.id===j.r)?.h
// Location fixes stay in memory in this browser profile.
const channel=new BroadcastChannel('ember-trip-fixes')
const fixes=new Map()
let sharing=null
const underway=id=>s?.jobs.some(j=>j.id===id&&j.status==='On road')
function updateFix(id,fix){
 if(fix)fixes.set(id,fix)
 else fixes.delete(id)
 if(mapOpen&&$('.dispatch')&&$('.dispatch .tag')?.textContent.startsWith('#'+id+' '))refreshAtlas()
}
channel.onmessage=({data})=>{
 if(data.request){
  if(sharing&&fixes.has(sharing.id))channel.postMessage({id:sharing.id,fix:fixes.get(sharing.id)})
 }else if(!data.fix||underway(data.id))updateFix(data.id,data.fix)
}
function stopGPS(){
 if(!sharing)return
 const {id,watch}=sharing
 sharing=null
 navigator.geolocation.clearWatch(watch)
 channel.postMessage({id,fix:null})
 fixes.delete(id)
 $('#gpsBar')?.remove()
}
addEventListener('pagehide',stopGPS)
setInterval(()=>{
 for(const [id,fix] of fixes)if(Date.now()-fix.time>60000||!underway(id))updateFix(id,null)
},3000)
function startGPS(id){
 modal.close()
 if(!navigator.geolocation||!isSecureContext)return toast('Location requires localhost or HTTPS and a supported browser.')
 if(!s.jobs.some(j=>j.id===id&&j.user===user&&j.status==='On road'))return toast('This trip is no longer active.')
 stopGPS()
 const session=sharing={id}
 document.body.insertAdjacentHTML('beforeend','<div id="gpsBar"><span role="status">Locating trip #'+id+'…</span>'+btn('Stop sharing',{type:'stopGPS'})+'</div>')
 session.watch=navigator.geolocation.watchPosition(pos=>{
  if(session!==sharing)return
  const {latitude,longitude,accuracy}=pos.coords
  const fix={latitude,longitude,accuracy,time:pos.timestamp}
  updateFix(id,fix)
  channel.postMessage({id,fix})
  $('#gpsBar span').textContent='GPS on · #'+id+' · ±'+Math.ceil(accuracy)+' m'
 },err=>{
  if(session!==sharing)return
  stopGPS();render()
  toast(err.code===1?'Sharing off. Check site and device location permissions.':'No location fix. Sharing stopped. Try again outdoors.')
 },{enableHighAccuracy:true,timeout:20000,maximumAge:0})
 action({type:'track',id})
}
function gpsDetails(j){
 const f=fixes.get(j.id)
 if(j.status!=='On road')return ''
 if(!f)return '<small>Illustrative route · No recent GPS fix</small>'
 const [x,y]=pointForFix(f)
 return '<small class="gpsNote">Device location · ±'+Math.ceil(f.accuracy)+' m · '+new Date(f.time).toLocaleTimeString()+'<br>'+f.latitude.toFixed(5)+', '+f.longitude.toFixed(5)+(x<0||x>780||y<0||y>414?' · Outside Delhi diagram':' · Green marker')+'</small>'
}
const pointForFix=f=>[95+(f.longitude-77.04)*2330,62+(28.73-f.latitude)*1320]
function routes(){
 const proposed=plan(s).map(t=>({...t,status:'Proposed'}))
 const offers=needs().filter(r=>open(s,r)).flatMap(r=>{
 const h=hubs.map((_,n)=>n).filter(n=>free(s,n,r.i)>0).sort((a,b)=>km(a,r.h)-km(b,r.h))[0]
 return h==null?[]:[{h,i:r.i,r:r.id,q:Math.min(open(s,r),free(s,h,r.i)),status:'Available'}]
 })
 return [...live(),...offers,...proposed,...s.jobs.filter(j=>j.status==='Delivered').reverse()]
 .filter(j=>!layer||(layer===1?j.to==null:layer===2?j.to!=null:layer===3?j.status==='On road':j.status==='Delivered'))
}
const point=h=>[95+(coords[h][1]-77.04)*2330,62+(28.73-coords[h][0])*1320]
const topo=`<defs>
 <pattern id="blocks" patternUnits="userSpaceOnUse" width="78" height="55" patternTransform="rotate(-22)">
 <path fill="#dfebf9" d="M0 0h78v55H0z"/><path stroke="#f6fbff" stroke-width="3" fill="none" d="M0 0H78V55H0ZM32 0V55M0 27H78M58 0V27"/>
 </pattern></defs><rect width="780" height="414" fill="url(#blocks)"/>
 <path fill="#bcdedb" opacity=".85" d="M20 30l92-22 39 59-51 36-70-20ZM232 213l36-54 61 7 47 96-36 19-51-37ZM361 330l43-61 38 23-8 101-88 3ZM612 0l39 35-35 38-38-73ZM93 383l122-95 77 93-38 33H82Z"/>
 <g stroke="white" stroke-width="7" fill="none"><path d="M0 187 Q168 121 380 192T780 84M453 414L410 203 206 0M31 414L213 179 331 68 539 0M0 278L272 213 423 219 667 414M713 0L654 116 463 180 374 414M228 0L295 108 357 141 599 336 780 395"/>
 <ellipse cx="387" cy="193" rx="183" ry="124" transform="rotate(18 387 193)"/></g>
 <path d="M477 -8C635 98 510 161 579 226S593 332 683 435" fill="none" stroke="#95c8ef" stroke-width="19"/>
 <path d="M470 172L640 121M495 252L711 202M538 346L698 306" stroke="white" stroke-width="6"/>
 <g fill="#738eaf" font-family="Manrope" font-size="14" letter-spacing="3"><text x="321" y="200">NEW DELHI</text><text x="606" y="175" transform="rotate(64 606 175)" font-size="10">YAMUNA</text></g>`
function atlas(){
 const list=routes()
 const current=list.find(j=>routeKey(j)===focusKey)??(focusKey==='centre'?null:list.find(j=>j.id&&j.status!=='Delivered')??list[0])
 atlasTrip=current;let line='',details=''
 if(current){
 const j=current,end=routeEnd(j),[x,y]=point(j.h),[u,v]=point(end),local=j.h===end
 const tx=local?u+(u>500?-92:94):u,ty=local?v+(v>250?-70:75):v
 const path='M'+x+' '+y+' Q'+((x+tx)/2)+' '+((y+ty)/2-65)+' '+tx+' '+ty
 const color=j.to!=null?'#974fc2':'#1458cc'
 line=`<path d="${path}" fill="none" stroke="white" stroke-width="10"/><path id="track" d="${path}" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round" ${j.status==='Delivered'?'':'stroke-dasharray="9 9"'} />
 ${local?'<circle cx="'+tx+'" cy="'+ty+'" r="12" fill="#ed7746" stroke="white" stroke-width="4"/>':''}
 ${j.status==='On road'&&!fixes.has(j.id)&&!isPaused()?'<circle r="8" fill="'+color+'" stroke="white" stroke-width="3"><animateMotion dur="5s" repeatCount="indefinite"><mpath href="#track"/></animateMotion></circle>':''}`
 let controls=''
 if(j.status==='Available'&&page!=='missions')controls=go('missions','Browse pickups →')
 else if(j.status==='Available')controls=btn('Accept delivery',{type:'claim',h:j.h,i:j.i,q:j.q,r:j.r},'primary','truck')
 else if(j.status==='Proposed')controls=btn('Review plan',{type:'plan'},'primary','route')
 else if(!j.user&&j.status==='Reserved')controls=btn('Claim transfer',{type:'take',id:j.id},'primary')
 else if(j.status!=='Delivered')controls=page==='missions'||page==='manage'?btn('View dispatch',{type:'jump'},'outline'):go('missions','View dispatch →')
 details=`<div class="dispatch">${tag((j.id?'#'+j.id+' · ':'')+j.status,j.status==='Redirect'?'red':'')}<h3>${j.q} ${items[j.i]}</h3>
 <div class="stops"><div>${icon('warehouse')}${hubs[j.h]}</div><div>${icon(j.to==null?'house-heart':'warehouse')}${dest(j)}</div></div>
 <small>${esc(j.user||'Unassigned')} · ${local?'Same zone':km(j.h,end)+' km between zones'}</small>
 ${gpsDetails(j)}<div class="actions">${controls}</div></div>`
 }else{
 details=`<div class="dispatch">${tag('Collection point')}<h3>${hubs[hub]}</h3><p>${sum(items.map((_,i)=>free(s,hub,i)))} items available<br>${capacity(s,hub)} free spaces<br>${list.filter(j=>j.h===hub||routeEnd(j)===hub).length} matching routes</p>${page==='centres'?btn('See inventory',{type:'jump'},'primary'):go('centres','See inventory →')}</div>`
 }
 const pins=hubs.map((name,h)=>{
 const [x,y]=point(h)
 return `<button data-hub="${h}" class="pin ${(current?current.h===h:hub===h)?'from':current&&routeEnd(current)===h?'to':''}" style="left:${x/7.8}%;top:${y/4.14}%">${icon('map-pin')}${name}</button>`
 }).join('')
 const choices=list.map(j=>`<option value="${routeKey(j)}" ${current===j?'selected':''}>${j.id?'#'+j.id+' ':''}${j.status} · ${hubs[j.h]} → ${dest(j)} · ${j.q} ${items[j.i]}</option>`).join('')
 return `<section class="atlas"><div class="atlashead"><h2>${icon('map')} Relief routes</h2>
 <div class="layers">${['All','Deliveries','Transfers','On road','Delivered'].map((l,n)=>btn(l,{type:'layer',n},layer===n?'primary':'')).join('')}</div></div>
 <div class="atlasbody"><div id="streets" ${street?"":"hidden"}></div><div class="terrain" ${street?"hidden":""}><div class="plane" style="--inverse:${1/zoom};transform:translate(${panX}px,${panY}px) scale(${zoom})"><svg viewBox="0 0 780 414" preserveAspectRatio="none" width="100%" height="100%">${topo}${line}</svg>${pins}${gpsMarker(current)}</div>
 <div class="zoom">${btn('+',{type:'zoom',n:.5})}${btn('−',{type:'zoom',n:-.5})}${btn(icon('locate-fixed')+'<span class="sr">Reset view</span>',{type:'zoom',n:0})}</div></div>
 <aside><select aria-label="Select route" name="route"><option value="centre">${list.length?list.length+' routes · select a trip':'No matching trips'}</option>${choices}</select>${details}</aside></div>
 <div class="key">${btn(street?"Diagram":"Street map",{type:"street"},"outline","map")}<span>● Delivery</span><span>● Transfer</span><span>● Destination</span><small>${street?"OpenStreetMap · Red zones show shortages":"Delhi zone diagram"} · Green dot shows shared device location</small><small id="roadStatus"></small></div></section>`
}
function gpsMarker(j){
 const fix=fixes.get(j?.id)
 if(!fix||j.status!=='On road')return ''
 const [x,y]=pointForFix(fix)
 if(x<0||x>780||y<0||y>414)return ''
 return '<span class="gpsDot" title="Shared device location" style="left:'+x/7.8+'%;top:'+y/4.14+'%"></span>'
}
function refreshAtlas(){
 const el=$('#atlas')
 if(!el)return
 el.innerHTML=atlas();drawStreet()
 lucide.createIcons()
}
let drag
document.addEventListener('pointerdown',e=>{
 const box=e.target.closest('.terrain')
 if(!box||zoom===1||e.target.closest('button'))return
 box.setPointerCapture(e.pointerId)
 drag=[e.clientX-panX,e.clientY-panY,box]
})
document.addEventListener('pointermove',e=>{
 if(!drag)return
 const [x,y,box]=drag
 const limit=(n,size)=>Math.sign(n)*Math.min(Math.abs(n),size*(zoom-1)/2)
 panX=limit(e.clientX-x,box.clientWidth);panY=limit(e.clientY-y,box.clientHeight)
 box.querySelector('.plane').style.transform='translate('+panX+'px,'+panY+'px) scale('+zoom+')'
})
for(const event of ['pointerup','pointercancel'])document.addEventListener(event,()=>drag=null)

function centres(){
 const days=depletion(s,hub)
 let row=(h,i)=>{let f=free(s,h,i),b=balance(s,h,i),incoming=sum(s.jobs.filter(j=>j.to===h&&['Reserved','On road'].includes(j.status)).map(j=>j.i===i?j.q:0))
 return '<tr><td>'+items[i]+'</td><td>'+f+'</td><td>'+(s.stock[h][i]-f)+'</td><td>'+incoming+'</td><td>'+tag(!f?'Empty':b<0?'Short '+(-b):b>10?'Surplus '+b:'Balanced',b<0?'red':'')+'</td><td>'+(!f?'Empty':days[i]==null?'No history':days[i]+' days')+'</td></tr>'}
 return '<h2>'+hubs[hub]+' '+select(hubs,hub,'centre')+'</h2><p>'+capacity(s,hub)+' storage spaces left · Balance includes inbound transfers and a 10-item reserve per category. *Estimated from pickups over the past seven days.</p><div class="table"><table><tr><th>Item</th><th>Available</th><th>Reserved</th><th>Incoming</th><th>Balance</th><th>Supply left*</th></tr>'+items.map((_,i)=>row(hub,i)).join('')+'</table></div>'
}
function job(j,admin=false){
 let acts='',desc=hubs[j.h]+' → '+dest(j)+'<br>'+(j.user||'Unassigned')+' · '+j.distance+' km between zones'
 const act=(type,label)=>btn(label,{type,id:j.id,q:j.q})
 if(admin)acts=act('handover','Show QR')
 if(admin)desc+='<br>Pickup PIN '+j.pick+' · Receipt PIN '+j.drop
 else if(!j.user)acts=act('take','Claim transfer')
 else if(j.user===user){
 if(j.status==='Reserved'){desc+='<br>Collect by '+fmt(j.until);acts=act('pickup','Confirm pickup')+act('cancel','Release')}
 if(j.status==='On road')acts=act('deliver','Confirm delivery')+(sharing?.id===j.id?'':act('gps','Share GPS'))
 if(j.status==='Redirect'){
 desc='Need changed · Still in your custody'
 acts=needs().filter(r=>r.i===j.i&&open(s,r)).map(r=>btn('Redirect '+Math.min(open(s,r),j.q)+' to '+esc(r.name),{type:'redirect',id:j.id,h:j.h,i:j.i,q:Math.min(open(s,r),j.q),r:r.id})).join('')+act('return','Return to '+hubs[j.h])
 }
 }
 return card(j.q+' '+items[j.i],desc,acts+btn('Show route',{type:'track',id:j.id},'outline','map-pin'),tag('#'+j.id+' · '+j.status,j.status==='Redirect'?'red':''))
}
const live=()=>s.jobs.filter(j=>['Reserved','On road','Redirect'].includes(j.status))
function missions(){
 const offers=needs().filter(r=>open(s,r)&&(!filter||r.urgent)).flatMap(r=>{
 let choices=hubs.map((_,h)=>h).filter(h=>free(s,h,r.i)>0&&(!range||km(h,r.h)<=[0,5,10,20][range])).sort((a,b)=>km(a,r.h)-km(b,r.h))
 return choices.slice(0,2).map(h=>{
 let q=Math.min(open(s,r),free(s,h,r.i),[1000,5,10,20,100][vehicle]),distance=km(h,r.h)
 return card(q+' '+items[r.i],hubs[h]+' → '+esc(r.name)+'<br>'+distance+' km · '+(q>20?'Van':q>8?'Car':'Small load')+' · '+(10+q)+' pts',btn('Claim pickup',{type:'claim',h,i:r.i,q,r:r.id},'primary'),tag(r.urgent?'Urgent':'Standard',r.urgent?'red':''))
 })
 })
 return '<div class="actions">Volunteer '+select(['Aarav','Meera'],user==='Aarav'?0:1,'person')+go('wallet','My rewards →')+'</div><h2>Active pickups</h2><p>Reservations last 30 minutes. Demo PINs are available in Operations.</p>'+grid(live().filter(j=>j.user).map(j=>job(j)),'No active pickups.')+'<h2>Available deliveries</h2><div class="actions">'+select(['Any vehicle','Bicycle · 5 units','Bike · 10 units','Car · 20 units','Van · 100 units'],vehicle,'vehicle')+select(['Any distance','Within 5 km','Within 10 km','Within 20 km'],range,'range')+btn(filter?'Show all':'Urgent only',{type:'filter'})+'</div>'+grid(offers,'No matching pickups.')+'<h2>Centre transfers</h2>'+grid(live().filter(j=>!j.user).map(j=>job(j)),'No pending transfers.')
}
function donations(admin=false){
 return grid(s.donations.slice().reverse().map(d=>card(d.q+' '+items[d.i],esc(d.name)+' · '+hubs[d.h]+'<br>'+esc(d.date)+(d.locations?'<br>'+d.delivered+' delivered · '+d.damaged+' damaged<br>'+Object.entries(d.locations).filter(([h,q])=>q).map(([h,q])=>hubs[h]+' × '+q).join(' · ')+'<br>'+d.trail.map(t=>t.units+' → '+(t.centre!=null?hubs[t.centre]:esc(s.requests.find(r=>r.id===t.request)?.name))).join('<br>'):''),admin&&d.status==='Pending'?btn('Accept',{type:'receive',id:d.id})+btn('Reject',{type:'reject',id:d.id}):btn('Track donation',{type:'journey',id:d.id})+btn('Print acknowledgement',{type:'print',id:d.id}),tag('EA-'+d.id+' · '+d.status))))
}
function manage(){
 const impact=grid([card(sum(s.requests.map(r=>r.done))+' items delivered','Confirmed at shelters or outreach locations'),card(s.requests.filter(r=>r.done===r.q&&r.q).length+' requests fulfilled',needs().length+' still open'),card(sum(s.jobs.filter(j=>j.to!=null&&j.status==='Delivered').map(j=>j.q))+' items moved','Confirmed between storehouses')])
 return impact+'<div class="actions">'+btn('Redistribution plan',{type:'plan'},'primary','truck')+btn('Manual transfer',{type:'transfer'})+btn('Record damage',{type:'damage'})+'</div><p>Sunday balancing runs automatically while the server is on. Review a plan anytime for emergency shortages.</p><h2>Donation intake</h2>'+donations(true)+'<h2>Outreach reports</h2>'+grid(s.requests.filter(r=>!r.verified).map(r=>card(esc(r.name),hubs[r.h]+' · '+r.q+' '+items[r.i],btn('Verify',{type:'verify',id:r.id}))))+'<h2>Dispatch & receipt PINs</h2>'+grid(live().map(j=>job(j,true)))+'<h2>Travel approvals</h2>'+grid(s.jobs.filter(j=>j.reward&&!j.approved).map(j=>card(j.user+' · ₹'+j.reward,'#'+j.id,btn('Approve',{type:'approve',id:j.id}))))+'<h2>Activity log</h2>'+s.log.slice(0,80).map(l=>'<p>'+fmt(l.time)+' · '+esc(l.type)+' #'+l.id+' '+esc(l.user)+' '+(items[l.i]?esc(l.q)+' '+items[l.i]+' '+hubs[l.h]:'')+'</p>').join('')
}
function wallet(){
 let list=s.jobs.filter(j=>j.user===user&&j.status==='Delivered')
 return recognition(list)+'<h2>'+user+' · '+sum(list.map(j=>j.points))+' points</h2><p>₹'+sum(list.map(j=>j.approved?j.reward:0))+' approved · Simulated travel credit based on straight-line distance between assigned zones. No real payouts.</p>'+grid(list.map(j=>card('#'+j.id+' · '+dest(j),j.points+' points · ₹'+(j.reward||0)+(j.reward?(j.approved?' approved':' pending'):'') )))
}
function render(){
 if(sharing&&!s.jobs.some(j=>j.id===sharing.id&&j.user===user&&j.status==='On road'))stopGPS()
 page=location.hash.slice(1)
 if(!Object.hasOwn(pages,page))page='home'
 header()
 main.innerHTML=page==='home'?home():'<section class="wrap">'+board()+({centres,missions,requests:()=>'<div class="actions">'+btn('Request supplies',{type:'need'},'primary')+btn('Report a need',{type:'report'})+'</div>'+requestCards(s.requests),manage,wallet,history:()=>donate()+donations()})[page]()+'<footer>'+Object.entries(pages).map(([p,x])=>go(p,x)).join('')+'</footer></section>'
 if(page==='home')mount($('.world'))
 else if($('.diorama'))mount($('.diorama'))
 drawStreet()
 lucide.createIcons()
}
function toast(message){$('#toast').textContent=message;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',4200)}
async function sync(a){
 const id=++version
 try{
 const data=await (await fetch('/api',a?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...a,user})}:{})).json()
 if(data.error){toast(data.error);if(modal.open)modal.close();return sync()}
 if(id!==version&&!a)return
 if(a||JSON.stringify(data)!==JSON.stringify(s)){s=data;render()}
 if(a){modal.close();toast(a.type==='donate'?'Donation EA-'+s.seq+' registered. View Donations to track it.':'Saved successfully')}
 }catch(e){console.error(e);toast('Could not connect to the local app.')}
}
function show(title,body){
 modal.innerHTML='<button class="close" aria-label="Close">×</button><h2>'+title+'</h2>'+body
 modal.showModal();lucide.createIcons()
}
function action(a){
 if(a.type==='lang'){localStorage.lang=hindi?'en':'hi';location.reload();return}
 if(a.type==='street'){street=!street;refreshAtlas();return}
 if(a.type==='lab'){afterMove=false;scenario=2;modal.classList.add('storm');document.body.classList.add('snowstorm');refreshLab();modal.showModal();return}
 if(a.type==='phase'){afterMove=a.value;refreshLab();return}
 if(a.type==='weather')return weatherReport()
 if(a.type==='low'){scenario=Math.max(-5,Math.min(12,Math.round(Math.min(...weather.daily.temperature_2m_min))));refreshLab();return}
 if(a.type==='handover')return handover(s.jobs.find(j=>j.id===a.id))
 if(a.type==='journey')return journey(s.donations.find(d=>d.id===a.id))
 if(a.type==='certificate'){
 const trips=s.jobs.filter(j=>j.status==='Delivered'&&j.user===user)
 return show('Ember Altas','<div class="certificate">❄<h3>Certificate of appreciation</h3><h2>'+esc(user)+'</h2><p>For completing '+trips.length+' winter relief trips and moving '+sum(trips.map(j=>j.q))+' items.</p><small>Delhi pilot · Demo record · '+new Date().toLocaleDateString('en-IN')+'</small></div>'+btn('Print or save PDF',{type:'paper'}))
 }
 if(a.type==='gps')return show('Share location for #'+a.id+'?', '<p>Your device location will be visible to other Ember Altas tabs in this browser profile. No location history is saved. Keep this tab open. Sharing ends when you stop, close this tab or complete the trip.</p>'+btn('Start sharing',{type:'startGPS',id:a.id},'primary'))
 if(a.type==='startGPS')return startGPS(a.id)
 if(a.type==='stopGPS'){stopGPS();render();return}
 if(a.type==='track'){
 mapOpen=true;layer=0;focusKey='job'+a.id;zoom=1;panX=panY=0;render()
 $('#atlas').scrollIntoView({behavior:isPaused()?'instant':'smooth'})
 return
 }
 if(a.type==='atlas'){mapOpen=!mapOpen;render();return}
 if(a.type==='jump'){
 const node=page==='missions'&&!live().some(j=>j.user)?document.querySelectorAll('.wrap>h2')[1]:$('#tasks')
 node.scrollIntoView({behavior:isPaused()?'instant':'smooth'})
 return
 }
 if(a.type==='layer'){layer=a.n;focusKey='';zoom=1;panX=panY=0;refreshAtlas();return}
 if(a.type==='zoom'){zoom=a.n?Math.min(3,Math.max(1,zoom+a.n)):1;if(a.n<=0)panX=panY=0;refreshAtlas();return}
 if(['claim','take','weekly'].includes(a.type)){focusKey='';layer=0}
 const {type,id}=a
 if(type==='motion'){toggle();if(mapOpen)refreshAtlas();header();lucide.createIcons();return}
 if(type==='filter'){filter=!filter;render();return}
 if(type==='menu')return show('Ember Altas',Object.entries(pages).map(([p,x])=>go(p,x)).join(''))
 if(type==='plan'){
 let list=plan(s)
 return show('Redistribution plan',list.map(t=>'<p>'+hubs[t.h]+' → '+hubs[t.to]+' · '+t.q+' '+items[t.i]+'</p>').join('')+(list.length?btn('Reserve transfers',{type:'weekly'},'primary'):'All possible transfers are covered.'))
 }
 if(type==='print'){
 let d=s.donations.find(x=>x.id===id)
 return show('Ember Altas · EA-'+id,'<p>'+esc(d.name)+' · '+d.q+' '+items[d.i]+'<br>'+hubs[d.h]+' · '+esc(d.date)+' · '+d.status+'</p>'+btn('Print',{type:'paper'}))
 }
 if(type==='paper')return print()
 const titles={donate:'Donate supplies',need:'Request supplies',report:'Report a need',edit:'Update total needed',pickup:'Confirm pickup',deliver:'Confirm delivery',return:'Confirm return',damage:'Record damage',transfer:'Transfer supplies'}
 if(!titles[type])return sync(a)
 let code=['pickup','deliver','return'].includes(type),named=['need','donate','report'].includes(type),edit=type==='edit'
 let body=code?'<label>Scan QR photo<input type="file" accept="image/*" data-prefix="ember:'+id+':'+type+':"></label><small id="scanNote"></small><label>Four-digit PIN from Operations<input name="code" required pattern="[0-9]{4}" inputmode="numeric"></label>':
 (named?'<label>'+(type==='donate'?'Donor name':type==='need'?'Shelter name':'Outreach location')+'<input name="name" maxlength="90" required></label>':'')+
 (edit?'':'<label>Item'+select(items,0,'i')+'</label><label>'+(type==='donate'?'Drop-off centre':'Local centre')+select(hubs,hub,'h')+'</label>')+
 (type==='transfer'?'<label>Destination'+select(hubs,0,'to')+'</label>':'')+
 '<label>Quantity<input name="q" type="number" min="'+(edit?0:1)+'" max="1000" value="'+(edit?s.requests.find(r=>r.id===id).q:1)+'" required></label>'+
 (named?'<label>'+(type==='donate'?'Drop-off':'Needed by')+'<input type="datetime-local" name="date" required></label>'+(type==='donate'?'<small id="suggest"></small>':'<label><input type="checkbox" name="urgent"> Urgent</label>'):'')
 show(titles[type],'<form>'+body+'<button class="primary">Confirm</button></form>')
 const form=$('form')
 if(type==='donate'){
 form.onchange=()=>{let i=+form.elements.i.value,h=hubs.map((_,x)=>x).sort((x,y)=>balance(s,x,i)-balance(s,y,i))[0];$('#suggest').textContent='Suggested centre · '+hubs[h]+' (lowest balance)'}
 form.onchange()
 }
 form.onsubmit=e=>{
 e.preventDefault()
 let data=Object.fromEntries(new FormData(form))
 for(let k of ['h','i','q','to'])if(k in data)data[k]=+data[k]
 sync({...a,...data,type:type==='transfer'?'claim':type})
 }
}
document.onclick=e=>{
 let b=e.target.closest('button')
 if(e.target.closest('a')||b?.classList.contains('close'))modal.close()
 if(b?.dataset.action)action(JSON.parse(b.dataset.action))
 if(b?.dataset.hub){hub=+b.dataset.hub;focusKey='centre';render()}
}
modal.addEventListener('close',()=>{modal.classList.remove('storm');document.body.classList.remove('snowstorm')})
document.onchange=e=>{
 if(e.target.dataset.prefix){readCode(e.target);return}
 if(e.target.id==='cold'){scenario=+e.target.value;refreshLab();return}
 if(e.target.name==='route'){focusKey=e.target.value;zoom=1;panX=panY=0;refreshAtlas();return}
 if(e.target.name==='vehicle'){vehicle=+e.target.value;render()}
 if(e.target.name==='range'){range=+e.target.value;render()}
 if(e.target.name==='person'){sessionStorage.person=user=+e.target.value?'Meera':'Aarav';render()}
 if(e.target.name==='centre'){hub=+e.target.value;focusKey='centre';render()}
}
onhashchange=()=>{
 // Detach the previous interactive map before mounting a new dashboard.
 streetMap?.remove()
 streetMap=null
 const next=document.createElement('main')
 main.replaceWith(next)
 main=next
 layer=location.hash==='#manage'?2:location.hash==='#requests'?1:0;focusKey='';panX=panY=0;zoom=1;mapOpen=true;scrollTo(0,0);render();if(!isPaused()){
 const ride=document.createElement('div')
 ride.className='ride';ride.innerHTML=icon('truck');document.body.append(ride);lucide.createIcons()
 ride.onanimationend=()=>ride.remove()
 }
 main.animate([{opacity:.3},{opacity:1}],isPaused()?0:390)}
document.body.insertAdjacentHTML('afterbegin','<div class="vista"><div class="sun"></div><div class="moon"></div>'+landscape()+'<div class="shade"></div></div>')
document.addEventListener('input',e=>{
 if(e.target.closest('.clock'))scrollTo(0,e.target.value/1000*($('.journey').offsetHeight-innerHeight))
})
import {L,QRCode,jsQR} from './vendor.js'
import {project,depletion} from './forecast.mjs'
let street=false,streetMap,atlasTrip,weather,forecastTime=0,scenario=2,afterMove=false
const paths=new Map()
function drawStreet(){
 streetMap?.remove();streetMap=null
 const node=$('#streets')
 if(!node||!street)return
 const m=streetMap=L.map(node,{scrollWheelZoom:false,zoomSnap:.25})
 const tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',maxZoom:18}).addTo(m)
 let loaded=false
 tiles.on('tileload',()=>loaded=true)
 setTimeout(()=>{if(!loaded&&m===streetMap&&node.isConnected){street=false;refreshAtlas();toast('Street tiles unavailable. Showing the local diagram.')}},8000)
 const j=atlasTrip
 m.fitBounds(coords,{padding:[38,38]})
 const risk=project(s,12).before.zones
 coords.forEach((pt,h)=>{
 const color=risk[h]?'#ce4726':'#1359ba'
 if(risk[h])L.circle(pt,{radius:Math.min(3200,700+40*risk[h]),stroke:false,fillColor:color,fillOpacity:.22}).addTo(m)
 L.circleMarker(pt,{color:'white',weight:3,radius:9,fillOpacity:1,fillColor:color}).addTo(m).bindTooltip(hubs[h]+' · '+risk[h]+' short',{permanent:innerWidth>820,direction:'top'}).on('click',()=>{hub=h;focusKey='centre';render()})
 })
 if(!j)return
 const end=routeEnd(j),a=coords[j.h],b=coords[end],fix=fixes.get(j.id)
 if(fix&&j.status==='On road')L.circleMarker([fix.latitude,fix.longitude],{fillColor:'#008254',radius:10,fillOpacity:1,color:'white'}).addTo(m).bindTooltip('Shared device location')
 if(j.h===end)return
 if(!fix)m.fitBounds([a,b],{padding:[70,70],maxZoom:13})
 const key=[a,b].map(pt=>pt.slice().reverse().join(',')).join(';')
 const color=j.to!=null?'#974fc2':'#1458cc'
 const direct=L.polyline([a,b],{color,dashArray:'6 8'}).addTo(m)
 const label=$('#roadStatus')
 label.textContent='Looking up a driving route…'
 if(!paths.has(key))paths.set(key,fetch('https://router.project-osrm.org/route/v1/driving/'+key+'?overview=full&geometries=geojson',{signal:AbortSignal.timeout(7500)}).then(r=>r.json()).then(v=>v.routes[0]).catch(()=>null))
 paths.get(key).then(route=>{
 if(!node.isConnected)return
 if(!route){label.textContent='Road service unavailable · Straight line between zones';paths.delete(key);return}
 direct.remove()
 const points=route.geometry.coordinates.map(([x,y])=>[y,x])
 L.polyline(points,{color,weight:5}).addTo(m)
 label.textContent=(route.distance/1000).toFixed(1)+' km · ~'+Math.ceil(route.duration/60)+' min driving between zones · OSRM'
 if(!fix&&!isPaused()&&j.status==='On road'){
 const truck=L.marker(a,{icon:L.divIcon({html:'🚚',className:'miniTruck',iconSize:[28,28]})}).addTo(m)
 function move(t){if(!node.isConnected)return;truck.setLatLng(points[Math.floor(t/60)%points.length]);requestAnimationFrame(move)}
 requestAnimationFrame(move)
 label.textContent+=' · Illustrated truck'
 }
 })
}
async function getWeather(){
 if(Date.now()-forecastTime<900000&&weather)return weather
 const response=await fetch('https://api.open-meteo.com/v1/forecast?latitude=28.61&longitude=77.21&current=temperature_2m&daily=temperature_2m_min&timezone=Asia%2FKolkata&forecast_days=3',{signal:AbortSignal.timeout(8000)})
 const w=await response.json()
 if(!Number.isFinite(w.current.temperature_2m)||!w.daily.temperature_2m_min.every(Number.isFinite))throw Error()
 weather=w;forecastTime=Date.now();return w
}
function lab(){
 const p=project(s,scenario),result=afterMove?p.after:p.before
 return '<div class="labTop">'+tag('SIMULATION · DELHI')+'<h2>Cold wave planner</h2><p>Test a colder night without changing stock or sending volunteers.</p><label>Scenario temperature <strong>'+scenario+'°C</strong><input aria-label="Scenario temperature" type="range" min="-5" max="12" value="'+scenario+'" id="cold"></label></div>'+
 '<div class="actions">'+btn('Before transfers',{type:'phase',value:false},afterMove?'':'primary')+btn('After transfers',{type:'phase',value:true},afterMove?'primary':'')+'</div>'+
 '<div class="metrics">'+[[result.coverage+'%','Demand covered'],[result.gap,'Missing items'],[result.critical,'Zones short']].map(([v,l])=>'<div><strong>'+v+'</strong>'+l+'</div>').join('')+'</div>'+
 '<div class="riskmap"><svg viewBox="0 0 780 414" preserveAspectRatio="none">'+topo+(afterMove?p.moves.map(({h,to})=>'<path d="M'+point(h)+' L'+point(to)+'" stroke="#804ac8" stroke-width="4" stroke-dasharray="9 8" class="flow"/>').join(''):'')+'</svg>'+hubs.map((name,h)=>{const [x,y]=point(h);return '<span class="risk '+(result.zones[h]?'short':'')+'" style="left:'+x/7.8+'%;top:'+y/4.14+'%">'+name+' · '+result.zones[h]+'</span>'}).join('')+'</div>'+
 '<small>Missing items by zone · '+p.need+' units requested · '+p.moves.length+' suggested transfers</small>'+
 '<details><summary>Review simulated transfers</summary>'+p.moves.map(t=>'<p>'+hubs[t.h]+' → '+hubs[t.to]+' · '+t.q+' '+items[t.i]+'</p>').join('')+'</details>'+
 '<small>For every degree below 12°C, the model adds 5% of open demand plus 1.5 blankets and 0.6 medium jackets per zone, rounded up. Transfers protect a 10-unit reserve. These are planning assumptions.</small>'+
 '<div class="actions">'+btn('Check Delhi weather',{type:'weather'},'outline','cloud-sun')+'<div id="forecast"></div></div>'
}
function refreshLab(){
 const output=$('#forecast')?.innerHTML||''
 modal.innerHTML='<button class="close" aria-label="Close">×</button>'+lab()
 $('#forecast').innerHTML=output;lucide.createIcons()
}
async function weatherReport(){
 const out=$('#forecast')
 out.textContent='Fetching Open-Meteo…'
 try{
 const w=await getWeather()
 out.innerHTML='<p>Delhi · '+w.current.temperature_2m+'°C at '+esc(w.current.time.replace('T',' '))+' IST</p>'+w.daily.time.map((d,i)=>'<small>'+esc(d)+' · Low '+w.daily.temperature_2m_min[i]+'°C</small>').join('')+'<a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a>'+btn('Model lowest temperature',{type:'low'})
 }catch{out.textContent='Forecast unavailable. Manual simulation remains available.'}
}
function journey(d){
 const stages=['Registered at '+hubs[d.h],d.status==='Rejected'?'Rejected at inspection':d.status==='Pending'?'Awaiting inspection':'Received and inspected']
 for(const t of d.trail||[])stages.push(t.units+' units → '+(t.centre!=null?hubs[t.centre]:esc(s.requests.find(r=>r.id===t.request)?.name)))
 for(const j of s.jobs.filter(j=>['On road','Redirect'].includes(j.status)))for(const b of j.batches||[])if(b.batch===d.id&&b.units)stages.push(b.units+' units · '+j.status+' #'+j.id)
 show('Donation EA-'+d.id,'<progress max="'+d.q+'" value="'+(d.delivered||0)+'"></progress><p>'+(d.delivered||0)+' of '+d.q+' delivered</p><ol class="trail">'+stages.map(x=>'<li>'+x+'</li>').join('')+'</ol>')
}
function recognition(list){
 const count=list.length
 return '<div class="awards">'+[['First delivery',1],['Winter helper',5],['Community champion',15]].map(([label,n])=>tag((count>=n?'★ ':'☆ ')+label+' · '+n)).join(' ')+(count?btn('Print certificate',{type:'certificate'},'primary','award'):'')+'</div>'
}
function handover(j){
 const kind=j.status==='Reserved'?'pickup':j.status==='Redirect'?'return':'deliver'
 const code=kind==='pickup'?j.pick:j.drop
 show('Trip #'+j.id,'<canvas id="qr"></canvas><p>'+kind+' · '+code+'</p><a id="saveQR" download="trip-'+j.id+'.png">Save QR image</a>')
 const canvas=$('#qr')
 QRCode.toCanvas(canvas,'ember:'+j.id+':'+kind+':'+code,{width:240}).then(()=>{$('#saveQR').href=canvas.toDataURL()})
}
async function readCode(input){
 const note=$('#scanNote')
 try{
 const image=await createImageBitmap(input.files[0])
 const canvas=document.createElement('canvas'),ratio=Math.min(1,1400/Math.max(image.width,image.height))
 canvas.width=image.width*ratio;canvas.height=image.height*ratio
 const c=canvas.getContext('2d');c.drawImage(image,0,0,canvas.width,canvas.height);image.close()
 const result=jsQR(c.getImageData(0,0,canvas.width,canvas.height).data,canvas.width,canvas.height)
 if(!result||!result.data.startsWith(input.dataset.prefix)||!/^\d{4}$/.test(result.data.slice(input.dataset.prefix.length)))throw Error()
 $('input[name=code]').value=result.data.slice(-4);note.textContent='QR read. Confirm the handover below.'
 }catch{note.textContent='Could not match this QR to the trip. Try again or enter the PIN.'}
}
let hindi=localStorage.lang==='hi'
const words={
 'Home':'मुख्य पृष्ठ','Storehouses':'भंडार','Volunteer':'स्वयंसेवक','Shelters':'आश्रय गृह','Operations':'प्रबंधन','Rewards':'पुरस्कार','Donations':'दान','Donate now':'दान करें','Donate supplies':'सामग्री दान करें','Delivering':'पहुंचाएँ','warmth.':'गर्माहट।','Give a blanket, drive a delivery or connect your shelter with volunteers across Delhi.':'कंबल दान करें, सामान पहुँचाएँ या अपने आश्रय गृह को दिल्ली के स्वयंसेवकों से जोड़ें।','At the':'पहुँचे','storehouse.':'भंडार में।','shelter.':'आश्रय गृह में।','On the':'अब','road.':'रास्ते में।','Morning':'सुबह','Afternoon':'दोपहर','Evening':'शाम','Night':'रात','Follow the truck':'ट्रक का सफर','WINTER RELIEF NETWORK':'शीतकालीन राहत नेटवर्क','Inventory':'भंडार सूची','Show map':'नक्शा देखें','Hide map':'नक्शा छिपाएँ','Relief routes':'राहत मार्ग','All':'सभी','Deliveries':'वितरण','Transfers':'स्थानांतरण','On road':'रास्ते में','Delivered':'पहुँचाया','Show route':'मार्ग देखें','Available':'उपलब्ध','Item':'वस्तु','Reserved':'आरक्षित','Incoming':'आने वाला','Balance':'शेष','Request supplies':'सामग्री माँगें','Report a need':'ज़रूरत बताएँ','Update need':'ज़रूरत बदलें','Confirm':'पुष्टि करें','Quantity':'मात्रा','Donor name':'दाता का नाम','Shelter name':'आश्रय गृह का नाम','Local centre':'स्थानीय केंद्र','Drop-off centre':'दान केंद्र','Needed by':'कब तक चाहिए','Urgent':'अत्यावश्यक','Claim pickup':'पिकअप लें','Confirm pickup':'प्राप्ति की पुष्टि','Confirm delivery':'वितरण की पुष्टि','Share GPS':'स्थान साझा करें','Stop sharing':'साझा करना बंद करें','Release':'छोड़ें','Active pickups':'सक्रिय पिकअप','Available deliveries':'उपलब्ध वितरण','Centre transfers':'केंद्रों के बीच स्थानांतरण','Browse pickups':'पिकअप देखें','Urgent only':'अत्यावश्यक','Redistribution plan':'पुनर्वितरण योजना','Reserve transfers':'स्थानांतरण आरक्षित करें','Manual transfer':'मैनुअल स्थानांतरण','Record damage':'नुकसान दर्ज करें','Donation intake':'दान प्राप्ति','Accept':'स्वीकार करें','Reject':'अस्वीकार करें','Activity log':'गतिविधियाँ','Simulate cold wave':'शीत लहर सिमुलेशन','Before transfers':'स्थानांतरण से पहले','After transfers':'स्थानांतरण के बाद','Blankets':'कंबल','Gloves':'दस्ताने','Socks':'मोजे','Caps':'टोपी','Sweaters':'स्वेटर','Demand covered':'माँग पूरी','Missing items':'कमी','Zones short':'कमी वाले क्षेत्र','Street map':'सड़क का नक्शा','Diagram':'आरेख','Track donation':'दान की स्थिति','Cold wave planner':'शीत लहर योजना','Check Delhi weather':'दिल्ली का मौसम','Review plan':'योजना देखें','Claim transfer':'स्थानांतरण लें'
}
function translate(node){
 if(!hindi||!node||node.parentElement?.closest('script,style,.leaflet-container'))return
 if(node.nodeType===3){
 const key=node.data.trim()
 if(Object.hasOwn(words,key))node.data=node.data.replace(key,words[key])
 }else for(const child of node.childNodes)translate(child)
}
if(hindi){
 document.documentElement.lang='hi'
 new MutationObserver(records=>records.forEach(r=>r.addedNodes.forEach(translate))).observe(document.body,{childList:true,subtree:true})
}

await sync()
channel.postMessage({request:true})
setInterval(()=>{if(!modal.open&&!document.hidden)sync()},2500)

