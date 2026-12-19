import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {tools} from './catalog.mjs'
import {campaigns} from './sellers.mjs'
import {readFileSync} from 'node:fs'
const price=tools.find(t=>t[0]==='calc_marketplace_min_price')[7]
assert.deepEqual(price(600,150,50,20,0,25),[1000,200,1066.67,66.67,266.6675])
assert.equal(price(800,0,0,25,0,20)[3],-66.67)
assert.equal(price(0,0,0,0,0,0)[3],0)
assert.equal(price(1,0,0,0,0,99.999999)[2],100000000)
for(const rate of [-1,100,101,Infinity,NaN])assert.equal(price(800,0,0,20,0,rate),null)
for(const rate of [0,10,17.5,25,99]){
 const cost=97123
 const amount=Math.round(price(800,21.23,50,20,100,rate)[2]*100)
 // Verify both coverage and minimality using integer basis points.
 assert(amount*(10000-rate*100)>=cost*10000)
 assert((amount-1)*(10000-rate*100)<cost*10000)
}
const discount=tools.find(t=>t[0]==='seller-discount')[7]
const logistics=tools.find(t=>t[0]==='seller-logistics')[7]
assert.deepEqual(logistics(90,60,80,60),[127.5,190,62.5,6250])
assert.deepEqual(logistics(90,60,60,80),[190,127.5,-62.5,-6250])
assert.deepEqual(logistics(0,40,100,100),[0,0,0,0])
assert.deepEqual(logistics(80,0,100,50),[80,160,80,8000])
for(const args of [[1,2,0,50],[1,2,50,0],[1,1,101,80],[1,1,80,101],[-1,0,80,60],[0,-1,80,60],[NaN,1,1,1],[1e9,1,0.000001,1]])assert.equal(logistics(...args),null)
for(const n of [1,53,777,1000]){
 const [first,second,diff,extra]=logistics(83.25,20.5,n/10,90)
 const total=1000*83.25+(1000-n)*20.5
 assert(Math.abs(first*n-total)<1e-6)
 assert(Math.abs(extra-(second-first)*100)<1e-6)
 assert(Math.abs(diff*100-extra)<1e-6)
}
const returns=tools.find(t=>t[0]==='seller-returns')[7]
assert.deepEqual(returns(120,100,20,160),[30,80,80,2400,130,10400])
assert.deepEqual(returns(80,50,0,100),[0,50,100,0,100,5000])
assert.equal(returns(120,100,60,160)[5],-800)
assert.equal(returns(12.5,11,10,100)[4],-25)
for(const args of [[1,0,0,1],[1,20,20,1],[1,11,12,1],[1,1.5,1,1],[1,20,0.5,1],[1,3,-1,1],[-1,4,1,0]])assert.equal(returns(...args),null)
const storage=tools.find(t=>t[0]==='seller-storage')[7]
assert.deepEqual(storage(4000,100,20),[50,40,10])
assert.deepEqual(storage(0,1,0),[0,0,0])
assert.equal(storage(1,3,0)[0],0.34)
assert.equal(storage(1,3,10)[0],0.38)
for(const args of [[1,0,1],[1,1.1,1],[1,1,100],[1,2,101]])assert.equal(storage(...args),null)
const ads=tools.find(t=>t[0]==='seller-ad-budget')[7]
assert.equal(discount(1500,800,20,20,200)[0],160)
assert.equal(discount(1500,800,20,0,200)[0],400)
assert.equal(discount(1500,800,20,10,200)[0],280)
assert.equal(discount(1250,800,20,0,200)[0],200)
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
 for(const id of ['sellers',...Object.keys(campaigns)]){
  await page.goto(base+id+'.html?private=NEVERSEND#sensitive')
  if(id!=='sellers')await page.locator('form input').first().fill('987654321')
  await fit()
  const links=page.locator('.seller-links a')
  assert.equal(await links.count(),2)
  assert.equal(await links.first().getAttribute('href'),'https://t.me/schetno_sellers/4')
  const url=new URL(await links.last().getAttribute('href'))
  assert.equal(url.origin+url.pathname,'https://t.me/share/url')
  assert.deepEqual([...url.searchParams.keys()],['url','text'])
  assert.equal(url.searchParams.get('url'),base+id+'.html?utm_source=telegram&utm_campaign=sellers5_share')
  assert.equal(url.searchParams.get('text'),campaigns[id]?.[2]??'Бесплатные калькуляторы для продавцов')
  for(const link of await links.all())assert.match(await link.getAttribute('rel'),/noreferrer/)
 }
 await page.goto(base+'seller-logistics.html')
 const buyout=page.getByLabel('Выкуп для сравнения, %')
 await buyout.fill('100')
 await page.locator('#calcBtn').click()
 assert.match(await page.locator('output').innerText(),/-37,5 ₽/)
 await buyout.fill('0')
 await page.locator('#calcBtn').click()
 assert.equal(await page.locator('strong').count(),0)
 await page.goto(base+'calc_marketplace_min_price.html')
 const second=page.getByLabel('Комиссия для сравнения, %')
 await second.fill('17,5')
 await page.locator('#calcBtn').click()
 assert.match(await page.locator('output').innerText(),/-30,30? ₽/)
 await second.fill('100')
 await page.locator('#calcBtn').click()
 assert.equal(await page.locator('strong').count(),0)
 await page.goto(base+'seller-start.html');await fit()
 assert.equal(await page.locator('#low').innerText(),'1 из 2')
 await page.locator('#add').click()
 assert(await page.locator('#add').isDisabled())
 const more=page.locator('#more a')
 assert.equal(await more.getAttribute('href'),'https://t.me/schetno_sellers/4')
 assert.match(await more.getAttribute('rel'),/noreferrer/)
 await fit()
 await page.emulateMedia({media:'print'})
 assert(!(await more.isVisible()))
 await page.emulateMedia({media:'screen'})
 assert(await more.isVisible())
 await page.locator('#goal').fill('-1')
 assert.equal(await page.locator('#net').innerText(),'—')
 assert.deepEqual(errors,[])
 console.log('PASS sellers, SEO, commission, limits, attribution, consent and demo')
}finally{await b.close()}
