(() => {
  const box = document.getElementById('usage-opt-in')
  if (!box || location.hostname !== 'reshatshabanov0666-debug.github.io' ||
      !location.pathname.startsWith('/tools/')) return
  const key = 'tools.optin.v1'
  let viewed = false
  function count(name) {
    if (!box.checked || navigator.globalPrivacyControl || navigator.doNotTrack === '1') return
    fetch('https://hits.sh/reshatshabanov0666-debug.github.io/tools/' + name + '.svg', {
      method: 'GET', credentials: 'omit', mode: 'cors', redirect: 'error',
      cache: 'no-store', referrerPolicy: 'no-referrer', keepalive: true
    }).catch(() => {})
  }
  function view() {
    if (!viewed && box.checked) { viewed = true; count('views') }
  }
  try { box.checked = localStorage.getItem(key) === 'yes' } catch {}
  box.addEventListener('change', () => {
    try {
      if (box.checked) localStorage.setItem(key, 'yes')
      else localStorage.removeItem(key)
    } catch {}
    view()
  })
  document.addEventListener('calc_success', () => count('calculations'))
  view()
})()

