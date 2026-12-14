import {readFileSync as read,writeFileSync as write,mkdirSync,cpSync} from 'node:fs'
let assets={}
for(let f of ['index.html','app.js','icons.js','style.css'])assets[f==='index.html'?'/':'/'+f]=read(f,'utf8')
mkdirSync('dist/server',{recursive:true})
write('dist/server/index.js','const assets='+JSON.stringify(assets)+';\n'+read('server.js','utf8'))
cpSync('.openai','dist/.openai',{recursive:true})
cpSync('drizzle','dist/.openai/drizzle',{recursive:true})
