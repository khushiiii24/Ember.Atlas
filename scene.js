import * as T from '/three.js'
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
let paused=reduced,night=0,renderScene
export function toggle(){paused=!paused;return paused}
export function isPaused(){return paused}
const canvas=document.querySelector('#weather'),ctx=canvas.getContext('2d')
let stars=[],snow=Array.from({length:170},()=>[Math.random(),Math.random(),.6+Math.random()*2.4])
addEventListener('pointermove',e=>{if(!paused)stars.push([e.clientX,e.clientY,1])})
let last=0,t=0
function frame(now){
 requestAnimationFrame(frame)
 if(now-last<32||document.hidden)return
 last=now
 let w=innerWidth,h=innerHeight
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 ctx.clearRect(0,0,w,h)
 const hero=document.querySelector('.hero')
 if(!paused)t+=.033

 const root=document.body
 const banner=document.querySelector('.diorama')
 if(banner&&scrollY<500)renderScene?.(t,Number(banner.dataset.stage))
 root.classList.toggle('landing',!!hero)
 night=hero?Math.min(1,Math.max(0,scrollY/(hero.parentElement.offsetHeight-h))):0
 const dark=T.MathUtils.smoothstep(night,.55,.94)
 root.style.setProperty('--dusk',Math.exp(-65*(night-.62)**2))
 root.style.setProperty('--night',dark)
 root.style.setProperty('--sx',(55+33*night)+'%')
 root.style.setProperty('--sy',(22-9*Math.sin(night*5)+37*night**3)+'%')
 root.classList.toggle('dark',dark>.46)
 root.classList.toggle('past',!hero||scrollY>hero.parentElement.offsetHeight-h+35)
 if(hero){
 const clock=hero.querySelector('.clock')
 let minutes=Math.round(420+night*840)
 clock.querySelector('strong').textContent=night<.35?'Morning':night<.62?'Afternoon':night<.8?'Evening':'Night'
 clock.querySelector('span').textContent=String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0')
 clock.querySelector('input').value=Math.round(night*1000)
 const step=night<.16?0:night<.4?1:night<.78?2:3
 if(hero.dataset.step!==String(step)){
 hero.dataset.step=step
 const [title,word,copy]=[
 ['Delivering','warmth','Give a blanket, drive a delivery or connect your shelter with volunteers across Delhi.'],
 ['At the','storehouse','Volunteers check each donation, pack the requested supplies and confirm pickup.'],
 ['On the','road','The truck carries blankets through the snow. If needs change, volunteers can redirect spare supplies.'],
 ['At the','shelter','The shelter confirms what arrived. Follow your donation or take the next delivery.']
 ][step]
 hero.querySelector('h1').innerHTML=title+'<br><em>'+word+'.</em>'
 hero.querySelector('p').textContent=copy
 if(!paused)hero.querySelector('.intro').animate([{opacity:.3},{opacity:1}],{duration:380})
 }
 if(scrollY<hero.parentElement.offsetHeight)renderScene?.(t,night)
 }
 if(dark)for(let i=0;i<95;i++){
 ctx.fillStyle='rgba(255,255,255,'+dark*.8+')';ctx.fillRect((i*7919.5)%w,(i*177.4)%(h*.47),1.6,1.6)
 }
 if(!paused)for(let [x,y,r] of snow){
 ctx.globalAlpha=hero&&!root.classList.contains("past")?.8:.42
 ctx.fillStyle='rgba(255,255,255,.87)';ctx.beginPath();ctx.arc((x*w+t*r*6+Math.sin(t+x*25)*10)%w,(y*h+t*(root.classList.contains('snowstorm')?75:16)*r)%h,r,0,7);ctx.fill()
 }
 ctx.globalAlpha=1
 if(!paused)for(let a of stars){
 ctx.fillStyle='rgba(65,150,238,'+a[2]+')';ctx.font=(17*a[2])+'px serif';ctx.fillText('✦',a[0],a[1]++);a[2]-=.045
 }
 stars=stars.filter(a=>a[2]>.05).slice(-18)
}
requestAnimationFrame(frame)
export function landscape(){
 let trees=''
 for(let n=0;n<92;n++){
 let x=n*17,y=502+Math.sin(n*.15)*31+Math.sin(n*.76)*14
 trees+='<use href="#pine" transform="translate('+x+' '+y+') scale('+(0.4+(n*7%13)/13)+')"/>'
 }
 return `<svg class="mountains" viewBox="0 0 1500 700" preserveAspectRatio="none"><defs><g id="pine"><path fill="#88b4da" d="M0 -93L-15 -46L-7 -50L-22 -19L-12 -23L-28 7H28L12 -23L22 -19L7 -50L15 -46Z"/></g></defs>
 <path fill="#effaff" d="M0 447L230 285 345 362 490 301 555 324 803 133 922 224 1003 180 1098 254 1304 88 1398 170 1444 148 1500 204V700H0"/>
 <path fill="#b2d5f2" d="M460 423L803 133 762 212 720 232 659 316 801 242 856 318 922 224 1003 180 971 257 1098 321 1304 88 1256 185 1208 229 1205 274 1361 171 1398 170 1444 148 1404 245 1500 204V700H0"/>
 <path fill="#d6ebfa" d="M0 361Q370 510 650 344T1110 342L1329 247 1500 316V700H0"/>
 <g opacity=".57">${trees}</g><path fill="#e6f4ff" d="M0 415Q340 552 702 461T1500 444V700H0"/>
 <path fill="#f6fafd" d="M0 476Q452 436 786 527T1500 475V700H0"/></svg>`
}
let renderer,scene,camera
export function mount(el){
 if(renderer){el.append(renderer.domElement);return}
 try{renderer=new T.WebGLRenderer({alpha:true,antialias:true})}catch{el.innerHTML='<div class="fallback">🌲 ☃️ 🌲</div>';return}
 el.append(renderer.domElement)
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.7))
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
 scene=new T.Scene()
 camera=new T.OrthographicCamera(-6,6,5,-5,.1,80);camera.position.set(0,7,21);camera.lookAt(0,2,0)
 let sun=new T.DirectionalLight(0xfff6e9,2.3);sun.position.set(-6,11,6);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
 Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9});sun.shadow.normalBias=.025
 let sky=new T.HemisphereLight(0xf6faff,0x90bdff,2)
 scene.add(sky,sun)
 function put(p,m,x,y,z){p.add(m);m.position.set(x,y,z);return m}
 function group(p,...pos){return put(p,new T.Group(),...pos)}
 const mats={}
 function mesh(p,g,c,...pos){
 let m=new T.Mesh(g,mats[c]??=new T.MeshStandardMaterial({color:c,roughness:.83}))
 m.castShadow=m.receiveShadow=true;return put(p,m,...pos)
 }
 function ball(p,c,x,y,z,a,b=a,d=a){let m=mesh(p,new T.SphereGeometry(1,36,26),c,x,y,z);m.scale.set(a,b,d);return m}
 function box(p,c,x,y,z,a,b,d){return mesh(p,new T.BoxGeometry(a,b,d),c,x,y,z)}
 function cyl(p,c,x,y,z,a,b,l,n=40){return mesh(p,new T.CylinderGeometry(a,b,l,n),c,x,y,z)}
 function ring(p,c,x,y,z,a,b){let m=mesh(p,new T.TorusGeometry(a,b,16,60),c,x,y,z);m.rotation.x=Math.PI/2;return m}
 const white=0xf5faff,red=0xee381b,ink=0x10213b,wood=0x6b3c26,blue=0x1758ac
 let floor=new T.Mesh(new T.PlaneGeometry(30,30),new T.ShadowMaterial({color:0x538aca,opacity:.31}))
 floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor)
 function pine(x,z,k){
 let p=group(scene,x,0,z);p.scale.setScalar(k)
 cyl(p,wood,0,.45,0,.13,.2,.9)
 for(let n=0;n<4;n++){
 let r=1.09-n*.17
 cyl(p,0x134968,0,1.26+n*.72,0,.04,r,1.7,11)
 cyl(p,white,0,1.49+n*.72,0,.02,r*.98,1.62,11)
 }
 }
 pine(3.7,-3,1.31);pine(4.97,-1,1.08);pine(-3.75,-3,.88);pine(-2.4,-3,1.2);pine(2.25,-4,1.08)
 const house=group(scene,1.9,0,-1.55);house.rotation.y=-.42
 mesh(house,new T.SphereGeometry(2.09,40,24,0,Math.PI*2,0,Math.PI/2),0x8bbde9,0,0,0)
 for(let j=0;j<6;j++){
 let n=24-3*j
 for(let l=0;l<n;l++){
 let m=mesh(house,new T.SphereGeometry(2.13,8,5,l*6.283/n+j*.34,6.283/n-.016,j*Math.PI/12,.248),j%2?0xe3f6ff:0xd5edff,0,0,0)
 }
 }
 ball(house,white,0,2.11,0,.46,.08,.46)
 box(house,ink,0,.41,2.37,1.06,.82,.1);ball(house,ink,0,.81,2.39,.53,.53,.07)
 for(let k of [-1,1])for(let j=0;j<2;j++)box(house,white,.72*k,.21+j*.43,2.04,.39,.41,.92)
 for(let j=0;j<9;j++){let a=(j+.5)*Math.PI/9;box(house,white,.71*Math.cos(a),.83+.71*Math.sin(a),2.04,.41,.232,.92).rotation.z=a}
 const man=group(scene,-.72,0,1);man.rotation.y=-.29
 ball(man,white,0,1,0,1.22,1.17,1.17);ball(man,white,0,2.62,0,.98,.93,.96)
 for(let d of [-1,1]){
 ball(man,ink,d*.4,2.72,.88,.083,.105,.073);ball(man,white,d*.4-.02,2.76,.943,.024)
 ball(man,0xff9980,d*.59,2.49,.76,.119,.067,.044)
 let arm=group(man,d*.94,1.47,0);arm.rotation.z=-d*(d<0?.8:1.14)
 cyl(arm,wood,0,.58,0,.039,.068,1.27)
 cyl(arm,wood,.12,1,0,.03,.047,.45).rotation.z=-.65
 }
 for(let k=-2;k<=2;k++)ball(man,ink,k*.123,2.295+k*k*.03,.901,.034)
 cyl(man,0xff7616,0,2.56,1.21,.016,.139,.61).rotation.x=1.66
 for(let j=0;j<3;j++)ball(man,ink,0,1.39-j*.398,1.12,.092)
 ring(man,red,0,1.987,0,.85,.214);ring(man,0xc92316,0,1.84,0,.87,.14)
 let scarf=group(man,.55,1.86,.86);scarf.rotation.z=.23;scarf.rotation.x=-.19
 box(scarf,red,0,-.54,0,.425,1.18,.15)
 for(let y of [-.88,-1])box(scarf,white,0,y,.003,.43,.055,.155)
 for(let i=-3;i<4;i++)cyl(scarf,red,i*.06,-1.2,0,.024,.02,.17)
 let cap=group(man,0,3.19,0);cap.rotation.z=-.145
 ball(cap,blue,0,.03,0,.942,.84,.943)
 ring(cap,blue,0,0,0,.85,.156)
 for(let n=0;n<74;n++)ball(cap,blue,.965*Math.sin(n*.085),0,.965*Math.cos(n*.085),.048,.151,.05)
 ball(cap,white,0,.99,0,.278)
 for(let n=0;n<45;n++)ball(cap,white,.224*Math.sin(n)*Math.cos(n*8),.99+.216*Math.cos(n),.224*Math.sin(n)*Math.sin(n*8),.074)
 const truck=group(scene,2.88,0,2.6);truck.rotation.y=.51
 box(truck,ink,0,.42,0,2.56,.23,1.16)
 box(truck,blue,.5,1.13,0,1.84,1.31,1.22);box(truck,white,.5,1.817,0,1.91,.089,1.27)
 box(truck,red,-.973,.781,0,1.11,.69,1.17);box(truck,red,-.85,1.25,0,.81,.65,1.16)
 box(truck,ink,-.871,1.286,0,.667,.428,1.19);box(truck,ink,-1.264,1.286,0,.04,.423,1)
 box(truck,white,-.86,1.601,0,.922,.08,1.21);box(truck,ink,-1.54,.668,0,.055,.236,.704)
 for(let d of [-1,1]){
 ball(truck,0xffce62,-1.54,.85,d*.437,.048,.12,.113)
 for(let x of [-.969,.922])for(let [r,c] of [[.354,ink],[.186,white],[.09,blue]])cyl(truck,c,x,.36,d*(.8-r*.27),r,r,.139).rotation.x=1.571
 }
 for(let n=0;n<3;n++)box(truck,white,.5,1.19,.624,.618,.076,.026).rotation.z=n*Math.PI/3
 for(let [x,z,k] of [[-2.5,2,.78],[-3.23,2.32,.51],[-2.32,2.91,.56],[4.44,1,.64]]){
 box(scene,0xd98c47,x,k/2,z,k,k,k);box(scene,0xffdda6,x,k/2,z,.127,k+.012,k+.012);box(scene,white,x,k*.57,z+k*.51,k*.38,k*.23,.014)
 }
 for(let n=0;n<35;n++)ball(scene,white,Math.sin(n*32)*5,.01,-3+Math.cos(n)*1.3,.54,.24,.52)

 const route=group(scene,0,0,0)
 const lights=[]
 function glow(p,x,y,z,r){
 const lamp=ball(p,0xffcf72,x,y,z,r)
 lamp.material.emissive.set(0xffab38)
 const halo=new T.Sprite(new T.SpriteMaterial({map:flare,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 put(p,halo,x,y,z+.09);halo.scale.setScalar(r*10);lights.push(halo)
 }
 const disc=document.createElement('canvas');disc.width=disc.height=128
 const pen=disc.getContext('2d'),gradient=pen.createRadialGradient(64,64,0,64,64,64)
 gradient.addColorStop(0,'#fffacf');gradient.addColorStop(.32,'#ffbb5075');gradient.addColorStop(1,'#ffab3200')
 pen.fillStyle=gradient;pen.fillRect(0,0,128,128)
 const flare=new T.CanvasTexture(disc)
 function cabin(x,label,color){
 const c=group(route,x,0,-1.6);c.rotation.y=.18
 box(c,color,0,1.42,0,5,2.84,3.25)
 for(let k=1;k<13;k++)box(c,wood,0,k*.218,1.63,5,.031,.024)
 const shape=new T.Shape()
 shape.moveTo(-2.5,2.8);shape.lineTo(0,4.31);shape.lineTo(2.5,2.8)
 mesh(c,new T.ExtrudeGeometry(shape,{depth:3.25,bevelEnabled:false}),color,0,0,-1.625)
 for(let d of [-1,1]){
 box(c,wood,d*1.41,3.53,0,3.42,.21,4).rotation.z=-d*.54
 box(c,white,d*1.41,3.72,0,3.46,.24,4.14).rotation.z=-d*.54
 box(c,ink,1.58*d,1.45,1.68,1.22,1.28,.09)
 let pane=box(c,0xffc16a,1.58*d,1.45,1.74,1.07,1.13,.06)
 pane.material.emissive.set(0xff8d24)
 box(c,wood,1.58*d,1.45,1.79,.075,1.15,.06)
 box(c,wood,1.58*d,1.45,1.79,1.1,.075,.06)
 box(c,white,1.58*d,.84,1.79,1.33,.12,.25)
 glow(c,.8*d,2.11,1.83,.095)
 }
 box(c,ink,0,1,1.69,1.2,2,.12);box(c,wood,0,.94,1.77,1.04,1.88,.09)
 ball(c,0xffce62,.39,1,1.85,.065)
 box(c,wood,1.55,3.87,0,.55,1.48,.57)
 box(c,white,1.55,4.63,0,.67,.13,.7)
 const sign=document.createElement('canvas');sign.width=512;sign.height=112
 let g=sign.getContext('2d');g.fillStyle='#113767';g.fillRect(0,0,512,112);g.fillStyle='white';g.font='bold 55px Arial';g.textAlign='center';g.fillText(label,256,76)
 let map=new T.CanvasTexture(sign);map.colorSpace=T.SRGBColorSpace
 put(c,new T.Mesh(new T.PlaneGeometry(3.69,.81),new T.MeshBasicMaterial({map})),0,2.71,1.82)
 }
 cabin(-9,'STOREHOUSE',0x94532e);cabin(-29,'NIGHT SHELTER',0xa34129)
 for(let x of [-5.6,-12.6,-14,-16.5,-18,-19.9,-22,-24,-25.4,-32.8,-34])pine(x,-2.4+Math.sin(x),.84+.45*Math.abs(Math.sin(x)))
 for(let x=-33;x<-6;x+=3){
 ball(route,white,x,.05,.44,1.85,.33,.56)
 if(x<-12&&x>-25){
 cyl(route,ink,x,1.49,.87,.046,.09,3)
 glow(route,x,3,.87,.18)
 cyl(route,ink,x,3.23,.87,.01,.34,.26)
 }
 }

 const contact=new T.Mesh(new T.PlaneGeometry(4.7,2.55),new T.MeshBasicMaterial({map:flare,color:0x081f40,transparent:true,opacity:.85,depthWrite:false}))
 put(truck,contact,0,.012,0);contact.rotation.x=-Math.PI/2
 const wheels=[]
 for(let x of [-.969,.922]){
 const wheel=group(truck,x,.36,.824);wheels.push(wheel)
 for(let k=0;k<5;k++)ball(wheel,ink,.123*Math.cos(k*1.257),.123*Math.sin(k*1.257),0,.024)
 }
 for(let d of [-1,1])glow(truck,-1.58,.85,d*.437,.095)
 box(truck,white,-1.56,.46,0,.09,.11,1.2)
 for(let n=0;n<4;n++)box(truck,0x9ba9b6,-1.58,.597+n*.047,0,.033,.016,.64)
 for(let n=0;n<11;n++){let a=n*Math.PI/10;glow(house,.73*Math.cos(a),.82+.73*Math.sin(a),2.54,.048)}
 box(house,0xffc16a,0,.42,2.46,1,.84,.05);ball(house,0xffc16a,0,.82,2.46,.5,.5,.039)
 for(let k=0;k<26;k++){
 const a=k*2*Math.PI/26
 const pts=Array.from({length:10},(_,j)=>new T.Vector3(.943*Math.cos(j*.163)*Math.cos(a),.03+.848*Math.sin(j*.163),.943*Math.cos(j*.163)*Math.sin(a)))
 mesh(cap,new T.TubeGeometry(new T.CatmullRomCurve3(pts),12,.019,5),0x3779ca,0,0,0)
 }
 const roadZ=x=>3.06+.63*Math.sin(x*.45)
 for(let offset of [-.85,.85]){
 let points=Array.from({length:90},(_,k)=>new T.Vector3(4-k*.45,-.025,roadZ(4-k*.45)+offset))
 mesh(route,new T.TubeGeometry(new T.CatmullRomCurve3(points),120,.036,6),0xb2cce6,0,0,0)
 }
 const village=group(scene,0,0,0)
 for(const child of [...scene.children])if(child!==village&&child!==truck&&child!==floor&&!child.isLight)village.add(child)
 let prev=0
 renderScene=(t,night)=>{
 const w=renderer.domElement.parentElement?.clientWidth
 if(!w)return
 if(prev!==w){renderer.setSize(w,w/1.2);prev=w}
 sky.intensity=2-night*.9;sun.intensity=2.28-night*1.85
 man.rotation.y=-.32+.123*Math.sin(t*1.4);
 const smooth=(a,b)=>T.MathUtils.smoothstep(night,a,b)
 const travel=10.7*smooth(.015,.29)+20.6*smooth(.34,.95)
 const x=2.88-travel
 village.position.x=travel-2.5*smooth(0,.25)+.3*smooth(.55,.93)
 truck.position.set(x+village.position.x,.01,roadZ(x))
 truck.rotation.y=.51*(1-smooth(0,.2))+.28*Math.cos(.45*x)
 truck.scale.setScalar(1+.38*smooth(.18,.48)-.23*smooth(.7,.95))
 for(const wheel of wheels)wheel.rotation.z=travel/.354
 sun.position.x=-6+13*night
 sun.color.setRGB(1,1-.38*Math.sin(Math.PI*night),.9-.44*Math.sin(Math.PI*night))
 for(const lamp of lights)lamp.material.opacity=.26+.71*night
 camera.zoom=1+.12*smooth(.2,.52)-.12*smooth(.63,.95)
 camera.updateProjectionMatrix()
 renderer.render(scene,camera)
 }
}


