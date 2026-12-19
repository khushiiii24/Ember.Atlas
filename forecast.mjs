import {hubs,items,sum,free,open,plan,active} from './logic.mjs'

// A planning scenario only. All new requests and stock changes are on copies.
export function project(state,temp=2){
 const model=structuredClone(state)
 const extra=Math.max(0,12-temp)
 const demand=hubs.map((_,h)=>items.map((_,i)=>sum(state.requests.filter(r=>r.h===h&&r.i===i&&r.verified).map(r=>open(state,r)))))
 for(const [h,row] of demand.entries()){
  for(const [i,n] of row.entries()){
   const q=Math.ceil(extra*(n*.05+(i===0?1.5:i===1?.6:0)))
   if(q)model.requests.push({id:-100*h-i-1,h,i,q,done:0,verified:true,urgent:true})
   row[i]+=q
  }
 }
 const supply=demand.map((row,h)=>row.map((_,i)=>free(state,h,i)+sum(state.jobs.filter(j=>j.to===h&&j.i===i&&active(j)).map(j=>j.q))))
 const need=sum(demand.flat())
 function report(){
  const zones=demand.map((row,h)=>sum(row.map((q,i)=>Math.max(0,q-supply[h][i]))))
  const gap=sum(zones)
  return {zones,gap,critical:zones.filter(Boolean).length,coverage:need?Math.round(100*(need-gap)/need):100}
 }
 const before=report(),moves=plan(model)
 for(const {h,to,q,i} of moves){supply[h][i]-=q;supply[to][i]+=q}
 return {before,after:report(),moves,need}
}
export function depletion(state,h){
 const since=Date.now()-7*86400000
 const picked=new Set(state.log.filter(l=>l.type==='pickup'&&l.time>=since).map(l=>l.id))
 return items.map((_,i)=>{
  const used=sum(state.jobs.filter(j=>j.h===h&&j.i===i&&picked.has(j.id)&&j.to==null).map(j=>j.q))
  return used?Math.floor(free(state,h,i)*7/used):null
 })
}
