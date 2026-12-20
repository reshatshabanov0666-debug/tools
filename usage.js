(() => {
  const copy=document.querySelector('.copy-link')
  if(copy)copy.onclick=async()=>{
    const url=new URL(location.pathname,location.origin)
    url.searchParams.set('utm_source','share')
    url.searchParams.set('utm_campaign','sellers5')
    try{
      await navigator.clipboard.writeText(url.href)
      copy.nextElementSibling.textContent='Скопировано без введённых данных'
    }catch{copy.nextElementSibling.textContent=url.href}
  }
  const box = document.getElementById('usage-opt-in')
  if (!box || location.hostname !== 'reshatshabanov0666-debug.github.io' ||
      !location.pathname.startsWith('/tools/')) return
  const key = 'tools.optin.v2'
  const topic = ({
    'seller-logistics':'logistics','seller-fbo-fbs':'fbo-fbs',
    'seller-returns':'returns',
    'seller-storage':'storage',
    'seller-discount':'discount','seller-ad-budget':'ads','calc_marketplace_min_price':'price',
    'calc_market_margin':'margin','orders-break-even':'orders','sellers':'hub'
  })[location.pathname.split('/').pop().split('.')[0]]
  function source() {
    const tag = new URLSearchParams(location.search).get('utm_source')?.toLowerCase()
    if (['telegram','telegraph','vk','dzen','search','share'].includes(tag)) return tag
    try {
      const host=new URL(document.referrer).hostname
      if(host===location.hostname)return 'internal'
      if(/(^|\.)(google\.(com|ru)|ya\.ru|yandex\.(com|ru))$/.test(host))return 'search'
      if(/(^|\.)t\.me$/.test(host))return 'telegram'
      if(/(^|\.)vk\.(ru|com)$/.test(host))return 'vk'
      if(/(^|\.)dzen\.ru$/.test(host))return 'dzen'
    } catch {}
    return 'other'
  }
  const sent = new Set()
  function count(name, once=false) {
    if (!box.checked || navigator.globalPrivacyControl || navigator.doNotTrack === '1') return
    if (once && sent.has(name))return
    sent.add(name)
    fetch('https://hits.sh/reshatshabanov0666-debug.github.io/tools/' + name + '.svg', {
      method: 'GET', credentials: 'omit', mode: 'cors', redirect: 'error',
      cache: 'no-store', referrerPolicy: 'no-referrer', keepalive: true
    }).catch(() => {})
  }
  function event(type) {
    if (!topic || !box.checked) return
    count('m5-'+topic+'-'+type,true)
    count('src5-'+source()+'-'+type,true)
  }
  function view(){count('views',true);event('open')}
  try { box.checked = localStorage.getItem(key) === 'yes' } catch {}
  box.addEventListener('change', () => {
    try {
      if (box.checked) localStorage.setItem(key, 'yes')
      else localStorage.removeItem(key)
    } catch {}
    view()
  })
  document.addEventListener('calc_success', () => {count('calculations');event('calc')})
  for(const link of document.querySelectorAll('a[download]'))link.addEventListener('click',()=>event('demo'))
  view()
})()
