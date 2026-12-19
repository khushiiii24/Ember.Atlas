import test from 'node:test'
import assert from 'node:assert/strict'
import {seed,free,expire,plan,change} from './logic.mjs'
const claim={type:'claim',user:'Aarav',h:0,i:0,q:30,r:101}
test('Expiry restores available stock',()=>{
 let s=seed();change(s,claim);assert.equal(free(s,0,0),150)
 s.jobs[0].until=0;expire(s);assert.equal(free(s,0,0),180)
})
test('A shelter reducing its request before pickup releases only surplus',()=>{
 let s=seed();change(s,claim);change(s,{type:'edit',id:101,q:8})
 assert.equal(free(s,0,0),172)
})
test('Transfers are conserved and a weekly plan is not duplicated',()=>{
 let s=seed(),a={type:'weekly',week:'2026-12-20'}
 assert.ok(plan(s).length)
 change(s,a);let n=s.jobs.length;change(s,a);assert.equal(s.jobs.length,n)
 const j=s.jobs[0],before=s.stock[j.to][j.i],id=j.id,user='Meera'
 change(s,{type:'take',id,user});change(s,{type:'pickup',id,user,code:j.pick})
 assert.equal(s.stock[j.to][j.i],before)
 change(s,{type:'deliver',id,user,code:j.drop,q:j.q})
 assert.equal(s.stock[j.to][j.i],before+j.q)
})
test('Concurrent claims, mid-route reduction, reroute and duplicate delivery',async()=>{
 process.env.DB=':memory:';process.env.PORT='5199'
 const {spawn}=await import('node:child_process')
 const proc=spawn(process.execPath,['server.mjs'])
 try{
 await new Promise((res,rej)=>{proc.stdout.once('data',res);proc.on('exit',()=>rej(Error('Server stopped')))})
 const post=async a=>(await fetch('http://127.0.0.1:5199/api',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(a)})).json()
 const both=await Promise.all([post(claim),post({...claim,user:'Meera'})])
 assert.equal(both.filter(s=>s.error).length,1)
 const j=both.find(s=>s.jobs).jobs.find(x=>x.r===101),{id,user}=j
 await post({type:'pickup',code:j.pick,id,user})
 const edited=await post({type:'edit',id:101,q:15})
 const rest=edited.jobs.find(x=>x.status==='Redirect')
 assert.equal(rest.q,15)
 let s=await post({type:'redirect',id:rest.id,h:0,i:0,q:15,r:103,user})
 for(let job of s.jobs.filter(x=>x.status==='On road')){
 let action={type:'deliver',id:job.id,user,q:15,code:job.drop}
 s=await post(action);assert.ok((await post(action)).error)
 }
 assert.equal(s.requests[0].done,15);assert.equal(s.requests[2].done,15)
 assert.equal(s.jobs.filter(x=>x.reward).length,1)
 }finally{proc.kill()}
})
test('Batch receipt follows stock across centres and into a shelter',()=>{
 const s=seed(),user='Meera'
 change(s,{type:'donate',h:0,i:0,q:12,name:'Demo'})
 const d=s.donations[0]
 change(s,{type:'receive',id:d.id})
 for(const route of [{h:0,to:1},{h:1,r:101}]){
 change(s,{type:'claim',user,i:0,q:12,...route})
 const j=s.jobs.at(-1)
 change(s,{type:'pickup',user,id:j.id,code:j.pick})
 change(s,{type:'deliver',user,id:j.id,code:j.drop,q:12})
 }
 assert.equal(d.delivered,12);assert.equal(d.trail.length,2)
})
import {project} from './forecast.mjs'
test('Cold wave forecast is isolated and conserves supply',()=>{
 const model=seed(),before=structuredClone(model)
 const severe=project(model,-5)
 assert.ok(severe.need>project(model,12).need)
 assert.ok(severe.after.gap<=severe.before.gap)
 assert.deepEqual(model,before)
})
test('Urgent requests take priority over shorter nonurgent trips',()=>{
 const s=seed()
 s.requests=[{id:1,h:1,i:0,q:10,verified:true,urgent:false,done:0},{id:2,h:2,i:0,q:10,verified:true,urgent:true,done:0}]
 s.stock.forEach((row,h)=>row[0]=h===0?20:0)
 const moves=plan(s).filter(t=>t.i===0)
 assert.equal(moves.length,1)
 assert.equal(moves[0].to,2)
 assert.equal(moves[0].q,10)
})
