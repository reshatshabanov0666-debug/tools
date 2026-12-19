import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {notify,prepare} from './notify-search.mjs'
import {tools} from './catalog.mjs'
import {campaigns} from './sellers.mjs'
const files=['index.html','sellers.html',...tools.map(t=>t[0]+'.html')]
const {payload,pages}=prepare(files)
assert.equal(payload.urlList.length,files.length)
const sellers=readFileSync('sitemap-sellers.txt','utf8').trim().split(/\r?\n/)
assert.equal(new Set(sellers).size,1+Object.keys(campaigns).length)
assert(sellers.every(url=>pages.has(url)&&pages.get(url).includes('class="seller-links"')))
assert.equal(readFileSync('sitemap.xml','utf8').match(/<loc>/g).length,files.length)
assert.match(readFileSync('index.html','utf8'),/google-site-verification/)
for(const path of ['../token.txt','seller-start.html','https://example.org','index.html?x','calc_car_tax.html'])assert.throws(()=>prepare([path]))
let calls=0
const mock=async(url,options)=>{
 if(options.method==='POST'){
  calls++
  assert.equal(url,'https://yandex.com/indexnow')
  assert.deepEqual(JSON.parse(options.body),payload)
  return new Response('',{status:202})
 }
 return new Response(pages.get(url)??payload.key)
}
assert.equal((await notify([...files,files[0]],mock)).status,202)
await assert.rejects(notify(files,async()=>new Response('old version')))
await assert.rejects(notify(files,async(u,o)=>o.method==='POST'?new Response('<html>captcha</html>'):mock(u,o)))
assert.equal(calls,1)
console.log('PASS search, sitemap, stale deploy, duplicates, redirects and HTML challenge')
