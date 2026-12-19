import {createServer} from 'node:http'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import {seed,change,expire} from './logic.mjs'
const db=new DatabaseSync(process.env.DB||'ember.db')
db.exec('CREATE TABLE IF NOT EXISTS app(id INTEGER PRIMARY KEY, data TEXT)')
const save=db.prepare('INSERT OR REPLACE INTO app VALUES (1,?)')
const read=db.prepare('SELECT data FROM app WHERE id=1')
function update(action){
 db.exec('BEGIN IMMEDIATE')
 try{
 const old=read.get()?.data,s=old?JSON.parse(old):seed()
 expire(s)
 const india=new Date(Date.now()+19800000)
 if(india.getUTCDay()===0)change(s,{type:'weekly',week:india.toISOString().slice(0,10)})
 if(action)change(s,action)
 const data=JSON.stringify(s)
 if(data!==old)save.run(data)
 db.exec('COMMIT')
 return data
 }catch(e){db.exec('ROLLBACK');throw e}
}
setInterval(()=>update(),60000).unref()
const files={'/leaflet.css':'node_modules/leaflet/dist/leaflet.css','/vendor.js':'vendor.js','/forecast.mjs':'forecast.mjs','/':'index.html','/three.js':'node_modules/three/build/three.module.js','/three.core.js':'node_modules/three/build/three.core.js','/icons.js':'node_modules/lucide/dist/umd/lucide.min.js','/font.woff2':'node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2'}
export const server=createServer(async(req,res)=>{
 try{
 const url=req.url.split('?')[0]
 if(url==='/api'){
 res.setHeader('Content-Type','application/json')
 res.setHeader('Cache-Control','no-store')
 let data=''
 if(req.method==='POST'){
 if(req.headers['content-type']!=='application/json')throw Error('JSON required')
 for await(const chunk of req){data+=chunk;if(data.length>8192)throw Error('Too large')}
 }
 return res.end(update(data?JSON.parse(data):null))
 }
 const file=files[url]||(['/app.js','/scene.js','/logic.mjs','/style.css'].includes(url)&&url.slice(1))
 if(!file){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',file.endsWith('css')?'text/css':file.endsWith('html')?'text/html':file.endsWith('woff2')?'font/woff2':'text/javascript')
 res.end(readFileSync(file))
 }catch(e){res.writeHead(409);res.end(JSON.stringify({error:e.message}))}
}).listen(process.env.PORT||5195,'127.0.0.1',()=>console.log('Ember Altas ready'))




