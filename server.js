export default {async fetch(req,env){
 const path=new URL(req.url).pathname
 if(path in assets && Object.hasOwn(assets,path))return new Response(assets[path],{headers:{"Content-Type":(path==="/"?"text/html":path.endsWith("css")?"text/css":"text/javascript")+"; charset=utf-8"}})
 if(path!=="/api/data")return new Response(null,{status:404})
 async function db(){
 const d=env.DB
 await d.prepare('CREATE TABLE IF NOT EXISTS tracker (id INTEGER PRIMARY KEY, rev INTEGER, data TEXT)').run()
 return d
}
if(req.method==="GET"){
 const row=await (await db()).prepare('SELECT rev,data FROM tracker WHERE id=1').first()
 return Response.json(row||{rev:0},{headers:{'Cache-Control':'no-store'}})
}
if(req.method==="POST"){
 if(req.headers.get('content-type')!=='application/json')return new Response(null,{status:400})
 const {rev,data}=await req.json()
 const d=await db()
 const result=await (rev===0?d.prepare('INSERT OR IGNORE INTO tracker VALUES(1,1,?)').bind(JSON.stringify(data)):d.prepare('UPDATE tracker SET rev=rev+1,data=? WHERE id=1 AND rev=?').bind(JSON.stringify(data),rev)).run()
 return Response.json({}, {status:result.meta.changes?200:409})
}
return new Response(null,{status:405})}}
