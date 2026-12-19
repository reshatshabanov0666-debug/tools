import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {readFileSync} from 'node:fs'
const {chromium}=createRequire(import.meta.url)('playwright')
const b=await chromium.launch(process.platform==='win32'?{channel:'msedge'}:{})
try{
 const p=await b.newPage({viewport:{width:360,height:820}})
 const sent=[]
 await p.route('**/*',async route=>{
  const req=route.request(),url=new URL(req.url())
  if(url.hostname==='hits.sh'){
   sent.push([url.pathname,url.search,req.headers().referer,req.headers().cookie])
   return route.fulfill({status:204})
  }
  const file=url.pathname.split('/').pop()
  if(!['calc_fuel.html','style.css','usage.js'].includes(file))return route.abort()
  return route.fulfill({path:file})
 })
 await p.goto('https://reshatshabanov0666-debug.github.io/tools/calc_fuel.html?private=1')
 const box=p.locator('#usage-opt-in')
 await p.locator('button').click()
 assert.equal(sent.length,0)
 await box.check()
 await p.locator('button').click()
 await p.waitForTimeout(300)
 await box.uncheck()
 await p.locator('button').click()
 await p.reload()
 assert.equal(await box.isChecked(),false)
 assert.deepEqual(sent,['views','calculations'].map(n=>['/reshatshabanov0666-debug.github.io/tools/'+n+'.svg','',undefined,undefined]))
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 console.log('PASS opt-in, revoke, no input, cookies or referrer, mobile')
}finally{await b.close()}
