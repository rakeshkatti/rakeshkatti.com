import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import {catalog,parseEntry} from '../src/content.mjs'

const read = path => readFileSync(path,'utf8')

test('publishing a Markdown entry requires valid front matter and excludes drafts',()=>{
  const entry = '---\ntitle: Test post\ndate: 2026-12-23\n---\nHello **world**'
  const page = parseEntry('writing','hello-world',entry)
  assert.equal(page.route,'/writing/hello-world/')
  assert.match(page.html,/<strong>world<\/strong>/)
  assert.throws(()=>parseEntry('writing','bad',entry.replace('12-23','02-30')))
  assert.equal(parseEntry('writing','scratch','---\ndraft: true\n---\n'),null)
})

test('the catalogue is ordered, and URLs are unique',()=>{
  const {all,writing,projects,lab}=catalog()
  assert.equal(new Set(all.map(p=>p.route)).size,all.length)
  for (const [i,p] of writing.entries()) if(i) assert.ok(writing[i-1].date>=p.date)
  for (const p of [...projects,...lab]) assert.ok(p.summary && p.title)
})

test('mode respects a manual override and accent persists until shuffle is chosen',()=>{
  const storage=new Map()
  const script=read('src/appearance.js')
  function visit(dark,internal=false) {
    const root={dataset:{}}
    const window={matchMedia:()=>({matches:dark})}
    const store={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}
    const document={documentElement:root,referrer:internal?'https://site.test/':'',querySelector:()=>({}),querySelectorAll:()=>[]}
    vm.runInNewContext(script,{window,document,localStorage:store,sessionStorage:store,location:{origin:'https://site.test'},performance:{}})
    return {state:root.dataset,control:window.rkJournal}
  }
  const {state,control}=visit(true)
  assert.equal(state.rkMode,'dark')
  assert.equal(visit(true,true).state.hue,state.hue)
  assert.notEqual(visit(true).state.hue,state.hue)
  control.select('light')
  control.choose('clay')
  const second=visit(true)
  assert.equal(second.state.rkMode,'light')
  assert.equal(second.state.hue,'clay')
  second.control.select('dark')
  assert.equal(visit(false).state.rkMode,'dark')
  second.control.choose('shuffle')
  assert.notEqual(second.state.hue,'clay')
})

for(const prefix of ['/rakeshkatti.com','']) {
  test('page, asset and feed links under '+(prefix || '/'),()=>{
    const base='https://site.test'+prefix
    execFileSync(process.execPath,['scripts/build.mjs'],{env:{...process.env,SITE_URL:base}})
    const {all,writing}=catalog()
    const home=read('dist/index.html')
    assert.ok(home.includes('href="'+prefix+'/projects/"'))
    assert.ok(home.includes('href="'+prefix+'/rss.xml"'))
    assert.ok(home.indexOf('id="swatch"')>home.indexOf('<footer>'))
    assert.ok(read('dist/site.css').includes('url("'+prefix+'/bengaluru.svg")'))
    for(const name of ['bengaluru','bengaluru-night']) {
      const city=read('dist/'+name+'.svg')
      assert.match(city,/viewBox="0 0 1080 740"/)
      assert.doesNotMatch(city,/NaN|Infinity|undefined/)
    }
    for(const p of all) assert.match(read('dist'+p.route+'index.html'),/<h1>/)
    const rss=read('dist/rss.xml')
    assert.equal(rss.split('<item>').length-1,writing.length)
    for(const p of writing) assert.ok(rss.includes(base+p.route))
  })
}
