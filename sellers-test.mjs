import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {tools} from './catalog.mjs'
import {campaigns} from './sellers.mjs'
import {readFileSync} from 'node:fs'
const discount=tools.find(t=>t[0]==='seller-discount')[7]
const ads=tools.find(t=>t[0]==='seller-ad-budget')[7]
assert.equal(discount(1500,800,20,20,200)[0],160)
assert.equal(discount(100,100,0,100,0)[3],0)
assert.equal(discount(100,120,0,0,0)[3],-20)
assert.equal(discount(100,0,100,0,0),null)
assert.equal(discount(100,0,1,101,0),null)
assert.equal(ads(100,10,20,60,3.89)[2],0.38)
assert.equal(ads(100,80,20,1,5)[2],0)
assert.equal(ads(100,0,0,0,101),null)
assert.equal(ads(100,0,0,0,0)[2],0)
const {chromium}=createRequire(import.meta.url)('playwright')
const b=await chromium.launch(process.platform==='win32'?{channel:'msedge'}:{})
try{
 const page=await b.newPage({viewport:{width:360,height:780}})
 const sent=[],errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 const base='https://reshatshabanov0666-debug.github.io/tools/'
 await page.route('**/*',route=>{
  const r=route.request(),u=new URL(r.url())
  if(u.hostname==='hits.sh'){
   sent.push([u.pathname.split('/').pop(),u.search,r.headers().referer,r.headers().cookie])
   return route.fulfill({status:204})
  }
  const file=u.pathname.split('/').pop()
  if(!/^[a-z0-9_-]+\.(html|css|js)$/.test(file))return route.abort()
  return route.fulfill({path:file})
 })
 const fit=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await page.goto(base+'seller-discount.html?utm_source=telegram&private=NEVERSEND')
 await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:s=>window.copied=s}}))
 await page.locator('.copy-link').click()
 assert.equal(await page.evaluate(()=>window.copied),base+'seller-discount.html?utm_source=share&utm_campaign=sellers5')
 assert(!await page.locator('body').innerText().then(t=>t.includes('@VERSION')))
 const box=page.locator('#usage-opt-in')
 await page.locator('#calcBtn').click();assert.equal(sent.length,0)
 await box.check()
 await page.locator('#calcBtn').click()
 await page.locator('#calcBtn').click()
 await page.locator('a[download]').click()
 await page.waitForTimeout(300)
 await box.uncheck()
 await page.locator('#calcBtn').click()
 await page.reload()
 assert.equal(await box.isChecked(),false)
 assert.deepEqual(sent.map(a=>a[0]).sort(),['views','calculations','calculations','m5-discount-open','src5-telegram-open','m5-discount-calc','src5-telegram-calc','m5-discount-demo','src5-telegram-demo'].map(x=>x+'.svg').sort())
 assert(sent.every(a=>!a[1]&&!a[2]&&!a[3]))
 await page.goto(base+'sellers.html');await fit()
 const sitemap=readFileSync('sitemap.xml','utf8')
 for(const [id,[topic]] of Object.entries(campaigns)){
  assert(sitemap.includes('/'+id+'.html'))
  assert.equal(await page.locator('a[href="'+id+'.html"]').count(),1)
  assert(readFileSync('usage.js','utf8').includes("'"+id+"':'"+topic+"'"))
 }
 await page.goto(base+'seller-start.html');await fit()
 assert.equal(await page.locator('#low').innerText(),'1 из 2')
 await page.locator('#add').click()
 assert(await page.locator('#add').isDisabled())
 await page.locator('#goal').fill('-1')
 assert.equal(await page.locator('#net').innerText(),'—')
 assert.deepEqual(errors,[])
 console.log('PASS sellers, SEO, commission, limits, attribution, consent and demo')
}finally{await b.close()}
