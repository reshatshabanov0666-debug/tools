import {tools as all,aliases,hold} from './catalog.mjs'
import {mkdirSync} from 'node:fs'
mkdirSync('work',{recursive:true})
const byId=id=>all.find(t=>t[0]===id)
const tools=['calc_marketplace_min_price','calc_market_margin','calc_volumetric_shipping_weight','courier-earnings-calculator','fuel-cost-calculator','calc_fuel','calc_equipment_energy_cost','calc_renovation'].map(byId)
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
const {chromium}=createRequire(import.meta.url)('playwright')
const browser=await chromium.launch(process.platform==='win32'?{channel:'msedge'}:{})
const page=await browser.newPage()
const errors=[]
page.on('pageerror',e=>errors.push(e.message))
const go=id=>page.goto(new URL(id+'.html',import.meta.url).href)
const fits=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),page.url())
try{
for(const width of [360,1280]){
 await page.setViewportSize({width,height:850})
 await go('index')
 await fits()
 assert.equal(await page.locator('[data-cat]').count(),all.length)
 await page.locator('nav button').nth(1).click()
 assert.equal(await page.locator('[data-cat]:visible').count(),all.filter(t=>t[1]===all[0][1]).length)
 if(width===1280)await page.screenshot({path:'work/home.png'})
 for(const [id,,,,,inputs,,fn,expected] of all){
  await go(id)
  await fits()
  if(width===360&&id==='calc_fuel')await page.screenshot({path:'work/mobile.png'})
  const field=id==='seller-fbo-fbs'?2:0
  const input=page.locator('input').nth(field)
  const number=async()=>Number((await page.locator('strong').innerText()).split(' ')[0].replace(/[\u00a0\u202f]/g,'').replace(',','.'))
  assert(Math.abs(await number()-expected[0])<0.006,id)
  for(const bad of ['-1','Infinity',' ']){
   await input.fill(bad)
   await page.locator('#calcBtn').click()
   assert.equal(await page.locator('strong').count(),0,id)
  }
  await input.fill('12,5')
  await input.press('Enter')
  assert(Math.abs(await number()-fn(...inputs.with(field,12.5))[0])<0.006,id)
 }
}
for(const [a,b] of Object.entries(aliases)){await go(a);await page.waitForURL('**/'+b+'.html',{timeout:2500})}
for(const id of hold){await go(id);assert.equal(await page.locator('form').count(),0)}
assert.equal(byId('orders-break-even')[7](100,1,1),null)
assert.equal(byId('delivery-per-item')[7](100,0,2),null)
assert.equal(byId('fuel-savings')[7](100,7,8,50)[0],-50)
assert.equal(tools[0][7](1,0,0,100,0),null)
assert.equal(tools[0][7](1,0,0,10,0)[0],1.12)
assert.equal(tools[1][7](0,10),null)
assert.equal(tools[2][7](10,10,10,8,5000)[0],8)
assert.equal(tools[3][7](100,0,10,10,0),null)
assert.equal(tools[4][7](100,8,55,0),null)
assert.equal(tools[5][7](0,5,50),null)
assert.equal(tools[6][7](900,25,2,5),null)
assert.equal(tools[7][7](1,1,1,5,0,0),null)
assert.deepEqual(errors,[])
console.log('PASS: 2 viewports,',all.length,'tools,',Object.keys(aliases).length,'redirects,',hold.length,'paused URLs, boundary inputs')
}finally{await browser.close()}
