import './build.js'
import {createServer} from 'node:http'
import {DatabaseSync} from 'node:sqlite'
const db=new DatabaseSync('opportuna.sqlite')
const worker=(await import('./dist/server/index.js')).default
createServer(async(req,res)=>{
let body=''
for await(let c of req)body+=c
let r=await worker.fetch(new Request('http://localhost'+req.url,{method:req.method,headers:req.headers,body:body||undefined}),{DB:{prepare(sql){let s=db.prepare(sql);return {run:()=>s.run(),first:()=>s.get(),bind:(...a)=>({run:()=>({meta:s.run(...a)})})}}}})
res.writeHead(r.status,Object.fromEntries(r.headers));res.end(await r.text())
}).listen(Number(process.env.PORT||process.argv[process.argv.indexOf('--port')+1])||5173,'127.0.0.1')
