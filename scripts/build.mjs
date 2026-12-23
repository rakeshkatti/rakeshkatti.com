import {skyline} from '../src/skyline.mjs'
import {cpSync, readFileSync, mkdirSync, writeFileSync,rmSync,existsSync} from 'node:fs'
import {dirname, join} from 'node:path'
import {catalog} from '../src/content.mjs'
import {layout,article,escape} from '../src/views.mjs'

const base=(process.env.SITE_URL || 'https://rakeshkatti.com').replace(/\/+$/,'')
const prefix=new URL(base).pathname.replace(/\/+$/,'')
const site={base,subscribe:process.env.NEWSLETTER_URL}
if(site.subscribe && new URL(site.subscribe).protocol!=='https:') throw Error('Use a public HTTPS subscription URL')
const data=catalog()
const dist='dist'
function put(path,body){
 const file=join(dist,path)
 mkdirSync(dirname(file),{recursive:true})
 writeFileSync(file,body)
}
function localLinks(html) {
 return html.replace(/(href|src)="\/(?!\/)([^"]*)"/g,(_,attr,rest)=>{
   const url = '/'+rest
   const page=data.all.find(p=>p.route===url || p.route===url+'/')
   if(!page && url!=='/rss.xml' && !existsSync(join('public',url))) throw Error('Missing link '+url)
   return attr+'="'+prefix+(page?.route||url)+'"'
 })
}
rmSync(dist,{force:true,recursive:true})
cpSync('public',dist,{recursive:true})
for (const night of [false,true]) {
  const file = night ? 'bengaluru-night.svg' : 'bengaluru.svg'
  if (!existsSync(join(dist,file))) put(file,skyline(night))
}
if(prefix) put('site.css',readFileSync('public/site.css','utf8').replaceAll('url("/','url("'+prefix+'/'))
for(const p of data.all) {
 const html=layout(p,data,site,article(p,data,site))
 put(p.route+'index.html',localLinks(html))
}
const missing={title:'Page not found',group:'pages',route:'/404/'}
put('404.html',localLinks(layout(missing,data,site,'<article class="page"><h1>Page not found</h1><a class="back" href="/">Back to the homepage</a></article>')))
put('rss.xml',`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>Rakesh Katti</title><link>${escape(base)}/</link><description>Writing on product engineering, software and the tools I use.</description>
<atom:link href="${escape(base)}/rss.xml" rel="self" type="application/rss+xml"/>
${data.writing.map(p=>`<item><title>${escape(p.title)}</title><link>${escape(base+p.route)}</link>
<guid isPermaLink="false">rakeshkatti.com/writing/${p.slug}</guid>
<pubDate>${new Date(p.date).toUTCString()}</pubDate>
<description>${escape(p.html.replace(/(href|src)="\//g,'$1="'+base+'/'))}</description></item>`).join('\n')}
</channel></rss>`)
put('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${data.all.filter(p=>!p.original).map(p=>'<url><loc>'+escape(base+p.route)+'</loc></url>').join('\n')}
</urlset>`)
put('.nojekyll','')
console.log('Built '+data.all.length+' pages and '+data.writing.length+' RSS items in dist/')
