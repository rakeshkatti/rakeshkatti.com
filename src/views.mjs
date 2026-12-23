import {readFileSync} from 'node:fs'
const source = path=>readFileSync('src/'+path,'utf8').trim()
const [appearance,theme,palette]=['appearance.js','theme.html','palette.html'].map(source)

export const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const paths={
  writing:'M13 5H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8 M17 3a2.1 2.1 0 0 1 3 3L11 15l-4 1 1-4z',
  projects:'M12 2 3 7v10l9 5 9-5V7z M3 7l9 5 9-5M12 12v10M7.5 4.5l9 5',
  lab:'M9 3h6m-5 0v6l-6.5 10A1.4 1.4 0 0 0 5 21h14a1.4 1.4 0 0 0 1.5-2L14 9V3M7 14h10',
  arrow:'M3 12h17m-6-6 6 6-6 6', back:'M21 12H4m6-6-6 6 6 6',
  cricket:'M16 3l5 5L10 19l-5-5z M7.5 16.5 3 21 M16 18a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0',
  football:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M12 7l5 3-2 6H9l-2-6zM12 7V2M17 10l4.5-1M7 10 2.5 9M9 16l-3 4M15 16l3 4',
  factory:'M3 21V10l6 4v-4l6 4 1-11h4l1 18zM7 17v1m4-1v1m4-1v1',
  pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 0-6 0 3 3 0 1 0 6 0',
  points:'M3 5h18v14H3zM3 10h18M6 15h4',
  bag:'M3 7h18v13H3z M8 7V4h8v3M3 11l9 3 9-3M12 13v3',
  people:'M10 8a3 3 0 1 0-6 0 3 3 0 1 0 6 0M2 19v-1a5 5 0 0 1 10 0v1M14 5a3 3 0 0 1 0 6m2 2a6 6 0 0 1 5 6',
  chart:'M4 4v16h17M9 15v-4m5 4V6m5 9v-3'
}
const icon=name=>`<svg aria-hidden="true" class="icon ${escape(name)}" width="20" height="20" viewBox="0 0 24 24"><path d="${paths[name]||paths.projects}"/></svg>`
const months = new Intl.DateTimeFormat('en-GB',{month:'short',year:'numeric',timeZone:'UTC'})
const time=p=>`<time datetime="${p.date}">${months.format(new Date(p.date))}</time>`
const kinds={lab:'Lab',projects:'Project',writing:'Writing'}
const section=(p,label,body)=>`<section><div class="head"><h2>${escape(p.title)}</h2><a class="more" href="${p.route}">${label}${icon('arrow')}</a></div>${body}</section>`

function entries(items) {
  return items.map(p=>`<a class="entry" href="${p.route}">${icon(p.group)}<span class="title">${escape(p.update||p.short||p.title)}</span><span class="kind">${kinds[p.group]}</span>${time(p)}</a>`).join('')
}

function cards(items) {
  return items.map(p=>{
    const logo=p.icon?.startsWith('/') ? `<img width="40" height="40" src="${escape(p.icon)}" alt="">` : `<div class="projmark">${icon(p.icon || p.group)}</div>`
    const contents=`${logo}<span><strong>${escape(p.title)}</strong>${p.domain?`<span class="domain">${escape(p.domain)}</span>`:''}<small>${escape(p.summary || '')}</small></span>`
    if(!p.html && !p.url) return `<div class="project">${contents}</div>`
    return `<a class="project" href="${escape(p.html?p.route:p.url)}">${contents}${icon('arrow')}</a>`
  }).join('')
}

const posts=items=>items.map(p=>`<a class="post" href="${p.route}"><span>${escape(p.short||p.title)}</span>${time(p)}</a>`).join('')
const copy=(p,cls='copy')=>p.html?`<div class="${cls}">${p.html}</div>`:''
function follow(site) {
  const email = site.subscribe || 'https://feedrabbit.com/subscriptions/new?url='+encodeURIComponent(site.base+'/rss.xml')
  return `<div class="follow">Get new posts <a href="${escape(email)}">by email${site.subscribe?'':' via Feedrabbit'}</a> or <a href="/rss.xml">follow the RSS feed</a>.</div>`
}

export function article(p,{pages,updates,projects,writing,lab},site) {
  if(p.slug==='home' && p.group==='pages') return `<article id="home"><h1>${escape(p.title)}</h1>${copy(p,'intro')}
    ${section(pages.lately,'All updates',entries(updates.slice(0,3)))}
    ${section(pages.projects,'All projects',cards(projects.slice(0,3)))}
    ${follow(site)}</article>`
  const parent=p.group==='pages'?pages.home:pages[p.group]
  let body=copy(p)
  if(p.group==='pages'){
    if(p.slug==='lately')body+=entries(updates)
    if(p.slug==='projects')body+=cards(projects)+'<p class="after"><a class="inline" href="/lab/">See what’s still in the Lab</a></p>'
    if(p.slug==='lab')body+=cards(lab)
    if(p.slug==='writing')body+=posts(writing)+follow(site)
  } else if(p.group==='writing'){
    body=`<div class="byline">${time(p)}${p.original?`<a href="${escape(p.original)}">Original on Hashnode ↗</a>`:''}</div>`+body+follow(site)
  } else if(p.url) {
    body+=`<p class="after"><a class="inline" href="${escape(p.url)}">${p.slug==='iplscenarios'?'Open the simulator':'Visit '+escape(p.title)} ↗</a></p>`
  }
  return `<article class="page${p.group==='writing'?' long':''}" tabindex="-1"><a class="back" href="${parent.route}">${icon('back')}${parent===pages.home?'Home':escape(parent.title)}</a><h1>${escape(p.title)}</h1>${body}</article>`
}

export function layout(p,data,site,inside) {
  const title=p.route==='/'?'Rakesh Katti — Product Engineer':p.title+' — Rakesh Katti'
  const current=p.group==='pages'?p.slug:p.group
  const nav=['writing','projects','lab','about'].map(n=>`<a href="/${n}/" class="${n}"${n===current?' aria-current="page"':''}>${escape(data.pages[n].title.replace('About me','About'))}</a>`).join('')
  const description=p.summary || p.html?.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim().slice(0,155) || 'Rakesh Katti, product engineer in Bengaluru. Projects, writing and experiments.'
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light dark"><meta name="theme-color" content="#ffffff">
<title>${escape(title)}</title><meta name="description" content="${escape(description)}">
<link rel="canonical" href="${escape(p.original||site.base+p.route)}">
<link rel="alternate" type="application/rss+xml" title="Rakesh Katti" href="/rss.xml">
<link rel="icon" href="/icon.svg"><script>${appearance}</script>
<link rel="stylesheet" href="/site.css"><script src="/journal.js" defer></script></head>
<body id="top"><div class="rk-surface"><div class="rk-layout"><div class="journal">
<header><a class="mark" href="/" aria-label="Rakesh Katti, home">rk.</a>
<div class="tools"><nav aria-label="Main">${nav}</nav>
<div id="appearance" hidden>${theme}</div></div></header>
<main>${inside}</main>
<footer><span>© Rakesh Katti</span><div class="links"><a class="footabout" href="/about/">About</a><a href="https://github.com/rakeshkatti">GitHub</a><a href="https://www.linkedin.com/in/rakeshkatti/">LinkedIn</a>
<div class="controls" id="controls" hidden>${palette}</div></div></footer></div>
<figure class="city"><div class="city-art" role="img" aria-label="Bengaluru with the Metro, Vidhana Soudha and the cricket stadium"></div><figcaption>Bengaluru <time id="local" aria-label="Local time in Bengaluru" hidden></time></figcaption></figure>
</div></div></body></html>`
}
