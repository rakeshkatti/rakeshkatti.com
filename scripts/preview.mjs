// Package all routes into one navigable HTML file, separate from the deployed site.
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {catalog} from '../src/content.mjs'
import {article,layout} from '../src/views.mjs'

const data = catalog()
const site = {base:'https://blog.rakeshkatti.com'}
const id = p => p.route==='/' ? 'top' : p.route.slice(1,-1).replaceAll('/','--')
const link = url => {
  const p = data.all.find(p=>p.route===url || p.route===url+'/')
  if(p) return '#'+id(p)
  if(url==='/rss.xml') return site.base+url
  throw Error('Preview link is not a page: '+url)
}
function asset(path) {
  const type={svg:'image/svg+xml',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',gif:'image/gif'}[path.split('.').pop()]
  if(!type || path.includes('..')) throw Error('Unknown preview asset '+path)
  return 'data:'+type+';base64,'+readFileSync('dist'+path).toString('base64')
}

const css=readFileSync('public/site.css','utf8').replace(/url\("(\/[^"]+)"\)/g,(_,path)=>'url("'+asset(path)+'")')+`
  main>.page {display:none;scroll-margin-top:140px}
  main>.page:target {display:block}
  main>.page:target~#home {display:none}
`
const nav=`
  function showRoute() {
    const current = document.getElementById(location.hash.slice(1))
    const page = current?.matches('article.page') ? current : null
    document.title = page ? page.querySelector('h1').textContent+' — Rakesh Katti' : 'Rakesh Katti — Product Engineer'
    for(const a of document.querySelectorAll('nav a')) {
      if(page && a.hash==='#'+page.dataset.section) a.setAttribute('aria-current','page')
      else a.removeAttribute('aria-current')
    }
    window.scrollTo(0,0)
  }
  window.addEventListener('hashchange',showRoute)
  showRoute()
`
const pages=data.all.filter(p=>p.route!=='/').map(p=>{
  const section=p.group==='pages'?p.slug:p.group
  return article(p,data,site).replace('<article ', '<article id="'+id(p)+'" data-section="'+section+'" ')
}).join('\n')+article(data.pages.home,data,site)

const html=layout(data.pages.home,data,site,pages)
  .replace('<link rel="stylesheet" href="/site.css">',()=>'<style>'+css+'</style>')
  .replace('<script src="/journal.js" defer></script>','')
  .replace('href="/icon.svg"','href="'+asset('/icon.svg')+'"')
  .replace(/href="(\/[^"]*)"/g,(_,url)=>'href="'+link(url)+'"')
  .replace(/src="(\/[^"]*)"/g,(_,url)=>'src="'+asset(url)+'"')
  .replace('</body>',()=>'<script>'+readFileSync('public/journal.js','utf8')+'\n'+nav+'</script></body>')
mkdirSync('preview',{recursive:true})
writeFileSync('preview/Rakesh-Katti-Lately.html',html)
