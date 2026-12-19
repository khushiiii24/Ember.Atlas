import {chromium} from 'playwright'
const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
try{
const p=await browser.newPage({viewport:{width:1280,height:800}})
p.on('pageerror',console.log)
p.on('console',m=>console.log(m.text().slice(0,170)))
await p.goto('http://127.0.0.1:5195')
await p.waitForTimeout(1200)
await p.screenshot({path:'desktop.jpg'})
for (let [name,pos] of [['depot',.29],['road',.59],['night',.97],['lower',1.37],['reset',0]]){
 await p.evaluate(n=>scrollTo(0,n*(document.querySelector('.journey').offsetHeight-innerHeight)),pos)
 await p.waitForTimeout(760)
 if(pos)await p.screenshot({path:name+'.jpg'})
}
await p.setViewportSize({width:390,height:844})
await p.waitForTimeout(500)
await p.screenshot({path:'mobile.jpg'})
for(let route of ['missions','requests','manage','centres','wallet','history','home']){
 await p.goto('http://127.0.0.1:5195/#'+route)
 await p.waitForTimeout(200)
 console.log(route,await p.locator('h1').first().textContent({timeout:1500}),await p.evaluate(()=>document.body.scrollWidth))
}
}finally{await browser.close()}



