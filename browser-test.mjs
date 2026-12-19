import {chromium} from 'playwright'
import assert from 'node:assert/strict'
process.env.DB=':memory:'
process.env.PORT='5193'
const {server}=await import('./server.mjs')
const b=await chromium.launch({channel:'msedge'})
try{
 let tabs=await Promise.all([b.newPage(),b.newPage()])
 let [a,m]=tabs
 await Promise.all(tabs.map(async p=>{
 p.setDefaultTimeout(4000)
 p.on('pageerror',console.error)
 await p.goto('http://127.0.0.1:5193/#missions')
 await p.getByText('Claim pickup').first().waitFor()
 }))
 await m.selectOption('[name=person]','1')
 await Promise.all(tabs.map(p=>p.getByText('Claim pickup').first().click()))
 let state=async()=>await (await a.request.get('http://127.0.0.1:5193/api')).json()
 let s=await state(),jobs=s.jobs.filter(j=>j.r===101)
 assert.equal(jobs.length,1)
 let j=jobs[0],p=j.user==='Aarav'?a:m
 await p.getByText('Confirm pickup').first().click()
 await p.fill('[name=code]',j.pick)
 await p.click('form button')
 await p.getByText('Confirm delivery').first().waitFor()
 await p.click('nav a[href="#requests"]')
 await p.getByText('Update need').first().click()
 await p.fill('[name=q]','6')
 await p.click('form button')
 await p.locator('dialog').waitFor({state:'hidden'})
 await p.click('nav a[href="#missions"]')
 await p.getByText('Need changed',{exact:false}).first().waitFor()
 console.log('Two browser sessions, one claim, successful collection and mid-route split')
}finally{await b.close();server.close();process.exitCode??=0}
