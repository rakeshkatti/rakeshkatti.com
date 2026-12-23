// Runs before paint. A manual choice always outranks the device setting.
(() => {
  const root = document.documentElement
  const colors = ['forest', 'ocean', 'clay', 'berry', 'ochre']
  const device = window.matchMedia?.('(prefers-color-scheme: dark)')
  const read = key => { try { return localStorage.getItem('rk.' + key) } catch { return null } }
  const save = (key,value) => { try { localStorage.setItem('rk.' + key,value) } catch {} }
  let mode = read('scheme')

  function apply() {
    const theme = ['dark','light'].includes(mode) ? mode : device?.matches ? 'dark' : 'light'
    root.dataset.rkMode = theme
    document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#151918' : '#ffffff'
    document.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === theme))
  }

  function choose(pick, entering = false) {
    const previous = root.dataset.hue || read('last')
    const other = colors.filter(c => c !== previous)
    const fixed = colors.includes(pick)
    const internal = entering && document.referrer.startsWith(location.origin + '/') &&
      performance.getEntriesByType?.('navigation')[0]?.type !== 'reload'
    let current
    try { current = internal && sessionStorage.getItem('rk.visit') } catch {}
    const hue = fixed ? pick : colors.includes(current) ? current : other[Math.floor(Math.random()*other.length)]
    root.dataset.hue = hue
    root.dataset.pick = fixed ? pick : 'shuffle'
    if (!entering) save('color', root.dataset.pick)
    save('last',hue)
    try { sessionStorage.setItem('rk.visit',hue) } catch {}
  }

  apply()
  choose(read('color'),true)
  device?.addEventListener?.('change',apply)
  window.rkJournal = {
    apply, choose,
    select(theme) { mode=theme; save('scheme',mode); apply() }
  }
})()
