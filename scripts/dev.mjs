import {createServer} from 'node:http'
import {existsSync,readFileSync,watch, statSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {execFileSync} from 'node:child_process'
const port=Number(process.env.PORT||3000)
const origin='http://localhost:'+port
function build(){execFileSync(process.execPath,['scripts/build.mjs'],{stdio:'inherit',env:{...process.env,SITE_URL:origin}})}
build()
let timer
for (const dir of ['content','public','src']) watch(dir,{recursive:true},()=>{
 clearTimeout(timer)
 timer=setTimeout(()=>{ try{build()}catch{console.log('Fix the file and save again.')} },150)
})
const mime={html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript',svg:'image/svg+xml',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',xml:'application/xml'}
createServer((req,res)=>{
 try {
 const path=decodeURIComponent(new URL(req.url,origin).pathname)
 const file=resolve('dist','.'+path)
 if (!file.startsWith(resolve('dist')+sep) && file!==resolve('dist')) throw Error('Invalid path')
 let target=file
 if(existsSync(file) && statSync(file).isDirectory()) target=resolve(file,'index.html')
 if(!existsSync(target)){target=resolve('dist/404.html');res.statusCode=404}
 res.setHeader('Content-Type',mime[target.split('.').at(-1)] || 'application/octet-stream')
 res.end(readFileSync(target))
 }catch{res.writeHead(400);res.end('Bad request')}
}).listen(port,'127.0.0.1',()=>console.log('Open '+origin+' and refresh after saving.'))
