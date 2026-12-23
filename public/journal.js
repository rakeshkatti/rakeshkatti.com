(() => {
  const get = selector => document.querySelector(selector)
  const root = document.documentElement
  const toggle = get('#swatch')
  const picker = get('#palette')
  const choices = [...picker.querySelectorAll('[data-color]')]

  function sync() {
    const {hue,pick} = root.dataset
    const name = hue.charAt(0).toUpperCase() + hue.slice(1)
    get('#chosen').textContent = name
    toggle.title = 'Accent color · ' + name
    toggle.setAttribute('aria-label','Choose accent color, currently ' + name)
    choices.forEach(b=>b.setAttribute('aria-pressed',b.dataset.color===pick))
    window.rkJournal.apply()
  }

  function close(focus=false) {
    picker.hidden=true
    toggle.setAttribute('aria-expanded','false')
    if(focus) toggle.focus({preventScroll:true})
  }

  toggle.onclick=()=>{
    if (!picker.hidden) return close(true)
    picker.hidden=false
    toggle.setAttribute('aria-expanded','true')
    choices.find(b=>b.getAttribute('aria-pressed')==='true').focus({preventScroll:true})
  }
  choices.forEach(b=>b.onclick=()=>{window.rkJournal.choose(b.dataset.color);sync();close(true)})
  document.querySelectorAll('#theme button').forEach(b=>b.onclick=()=>window.rkJournal.select(b.dataset.mode))
  for(const event of ['pointerdown','focusin']) document.addEventListener(event,e=>{
    if(!picker.hidden && !get('#controls').contains(e.target)) close()
  })
  document.addEventListener('keydown',e=>{
    if (picker.hidden) return
    if (e.key==='Escape') { e.preventDefault(); close(true); return }
    if (!choices.includes(e.target)) return
    const delta = {ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[e.key]
    if(delta) {
      e.preventDefault()
      choices[(choices.indexOf(e.target)+delta+choices.length)%choices.length].focus({preventScroll:true})
    }
  })
  sync()
  get('#controls').hidden=false
  get('#appearance').hidden=false
  const local=get('#local')
  const desktop=window.matchMedia?.('(min-width:1060px)')
  let timer,clock
  function tick() {
    clearTimeout(timer)
    if(!desktop?.matches || document.hidden) return
    const now=new Date()
    clock ||= new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
    local.textContent=clock.format(now)+' IST'
    local.dateTime=now.toISOString()
    local.hidden=false
    timer=setTimeout(tick,60100-now.getSeconds()*1000-now.getMilliseconds())
  }
  desktop?.addEventListener?.('change',tick)
  document.addEventListener('visibilitychange',tick)
  window.addEventListener('pageshow',e=>{if(e.persisted) {close();sync()}})
  tick()
})()
