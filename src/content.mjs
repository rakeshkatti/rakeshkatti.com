import {readdirSync, readFileSync} from 'node:fs'
import {parse} from 'yaml'
import {marked} from 'marked'

export function parseEntry(group,slug,raw) {
  const path = 'content/' + group + '/' + slug + '.md'
  if (!/^[a-z0-9-]+$/.test(slug)) throw Error('Use lowercase letters, numbers and hyphens in '+path)
  const match = raw.replaceAll('\r\n','\n').match(/^---\n([\s\S]+?)\n---(?:\n|$)([\s\S]*)$/)
  if (!match) throw Error('Missing front matter in '+path)
  const meta = parse(match[1])
  const body = match[2].trim()
  if (meta.draft === true) return null
  if (!meta.title || (group==='writing' && (!meta.date || !body))) {
    throw Error('Missing title, date or article text in '+path)
  }
  if (meta.date && (!/^\d{4}-\d{2}-\d{2}$/.test(meta.date) ||
      !Number.isFinite(Date.parse(meta.date)) || new Date(meta.date).toISOString().slice(0,10)!==meta.date)) {
    throw Error('Use a real YYYY-MM-DD date in '+path)
  }
  if (meta.url && !/^https:\/\//.test(meta.url)) throw Error('Use HTTPS in '+path)
  const route = group==='pages' ? (slug==='home'?'/':'/'+slug+'/') : '/'+group+'/'+slug+'/'
  const html = marked.parse(body).replaceAll('<img ', '<img loading="lazy" decoding="async" ')
  return {...meta,slug,route,group,html}
}

function load(group) {
  const folder = 'content/' + group
  return readdirSync(folder).filter(f=>f.endsWith('.md')).sort().map(file=>
    parseEntry(group,file.slice(0,-3),readFileSync(folder+'/'+file,'utf8'))
  ).filter(Boolean)
}

const byOrder = (a,b) => (a.order??1000) - (b.order??1000)
const newest = (a,b) => b.date.localeCompare(a.date)

export function catalog() {
  const pages = Object.fromEntries(load('pages').map(p=>[p.slug,p]))
  const projects = load('projects').sort(byOrder)
  const lab = load('lab').sort(byOrder)
  const writing = load('writing').sort(newest)
  const updates = [...lab,...projects,...writing]
    .filter(p=>p.date && (p.update || p.group==='writing')).sort(newest)
  const all = [...Object.values(pages), ...projects,...lab,...writing]
  return {pages,projects,lab,writing,updates,all}
}
