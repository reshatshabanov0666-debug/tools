import assert from 'node:assert/strict'
import {queue,validate,choose,render,deliver,telegramPost} from './publish.mjs'
validate(queue)
const at=(day,time='11:00:01')=>Date.parse('2026-12-'+day+'T'+time+'+03:00')
const tg=choose('telegram',queue,at(24))
const article=choose('telegraph',queue,at(20))
for(const day of [20,22,23])assert.equal(choose('telegram',queue,at(day)),undefined)
assert.equal(choose('telegram',queue,at(24,'11:01:00')),undefined)
assert.equal(choose('telegram',queue,at(24,'10:40:00')),tg)
assert.equal(tg.id,'commission')
const clip=choose('telegram',queue,at(31))
const [method,video]=telegramPost(clip)
assert.equal(method,'sendVideo')
assert.equal(video.video,'https://reshatshabanov0666-debug.github.io/tools/delivery-90.mp4')
assert.equal(video.allow_paid_broadcast,false)
assert.equal(video.caption,render(clip))
assert.equal(telegramPost(tg)[0],'sendMessage')
assert.throws(()=>validate([{...clip,video:'foreign.mp4'}]))
assert.equal(article.id,'storage')
assert(render(tg).includes('utm_source=telegram'))
assert(!render(tg).includes('lava.top'))
assert(render(choose('telegram',queue,at(29))).includes('490 ₽'))
assert.throws(()=>validate([...queue,{...tg,day:'2026-12-25',id:'over'}]))
assert.throws(()=>validate([...queue,{...article,day:'2026-12-31',id:'over',title:'Третья статья'}]),/weekly limit/)
assert.equal(choose('telegram',queue,at(31)).id,'delivery-buyout')
assert.equal(choose('telegraph',queue,at(30)).id,'logistics-scenarios')
assert.equal((100*90+20*60)/80,127.5)
assert.equal((100*90+40*60)/60,190)
assert.equal((190-127.5)*100,6250)
assert.throws(()=>validate([{...tg,text:tg.text+' https://example.org'}]))
assert.throws(()=>validate([{...tg,text:tg.text+' example.org'}]))
assert.throws(()=>validate([{...tg,pro:'false'}]))
assert.throws(()=>validate([{...tg,page:undefined}]))
assert.throws(()=>validate([{...article,reviewed:false}]))
assert.throws(()=>validate([{...tg,page:'../../token'}]))
let calls=0,log,halt=false
const io={
 now:()=>at(24),paused:async()=>halt,gh:async()=>log,
 put:async(key,data,sha)=>{assert.equal(sha,log?.sha);return log={sha:'receipt',data}},
 live:async()=>{},post:async()=>{calls++;throw Error('timeout')},confirm:async()=>{},
 remoteArticle:async()=>null
}
await deliver(tg,{...io,now:()=>at(24,'10:59:59')})
await deliver(tg,{...io,now:()=>at(24,'11:01:00')})
assert.equal(log,undefined)
halt=true
await deliver(tg,io)
assert.equal(log,undefined)
halt=false
await assert.rejects(deliver(tg,io),/timeout/)
assert.equal(log.data.status,'pending')
await assert.rejects(deliver(tg,io),/review/)
assert.equal(calls,1)
log=undefined
io.post=async()=>{calls++;return {url:'mock'}}
await deliver(tg,io)
await deliver(tg,io)
assert.equal(calls,2)
io.now=()=>at(20)
log={sha:'receipt',data:{status:'pending',id:article.id}}
io.remoteArticle=async()=>({url:'mock'})
await deliver(article,io)
assert.equal(log.data.status,'published')
assert.equal(calls,2)
console.log('PASS delivery limits, native exclusions, timing, pause, recovery and deduplication')
