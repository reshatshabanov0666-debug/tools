import assert from 'node:assert/strict'
import {candidate,collect} from './research.mjs'
assert.equal(candidate('номер продавца на озон',0),undefined)
assert.equal(candidate('https://ozon.ru/продавец',0),undefined)
const title='как рассчитать прибыль на озон'
const get=async url=>{
 if(url.startsWith('https://suggestqueries.google.com/'))return Response.json(['',[title,'  '+title,'калькулятор','стоимость возврата на маркетплейсе']])
 assert(url.startsWith('https://hits.sh/api/urns/'))
 if(url.endsWith('views'))return Response.json({total:9})
 if(url.endsWith('calculations'))throw Error()
 return new Response(null,{status:404})
}
const data=await collect('2026-12-20',[],get)
assert.equal(data.sources,4)
assert.equal(data.ideas.length,2)
assert.equal(data.ideas[0].score,25)
assert.deepEqual(data.unavailable,['calculations'])
assert.equal(data.totals.views,9)
assert.equal(data.totals['src5-telegram-calc'],null)
for(const name of ['browsers','browser-days','demo','m5-hub-open','m5-fbo-fbs-calc','src5-allmptools-demo','src5-dzen-open']){
 assert(data.missing.includes(name))
 assert.equal(data.totals[name],null)
}
assert(!data.missing.includes('calculations'))
assert.equal((await collect(data.day,[data.ideas[0].id],get)).ideas.length,1)
console.log('PASS search filters, counters, outages and deduplication')
