// Independent of Ollama, the publisher and the seller's private records.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {pathToFileURL} from 'node:url'
const repo='reshatshabanov0666-debug/tools'
const ref='factory-exchange'
const seeds=['калькулятор озон','как рассчитать цену на','расходы продавца на','комиссия за продажу на',
 'как рассчитать логистику на','калькулятор вб','стоимость хранения на','как рассчитать рекламу на',
 'как рассчитать выкуп на','прибыль продавца на','стоимость возврата на','как рассчитать скидку на']
const counters=['views','calculations','demo','browsers','browser-days',
 ...['price','orders','ads','storage','returns','margin','discount','logistics','fbo-fbs','settlement','hub']
 .flatMap(x=>(x==='hub'?['open','demo']:['open','calc','demo']).map(y=>'m5-'+x+'-'+y)),
 ...['search','telegram','telegraph','vk','dzen','share','internal','other','allmptools','tgstat','telegramradar','youtube']
 .flatMap(x=>['open','calc','demo'].map(y=>'src5-'+x+'-'+y))]
export function candidate(raw,position){
 if(typeof raw!=='string')return
 const title=raw.toLowerCase().replaceAll('ё','е').replace(/\s+/g,' ').trim()
 if(!/^[а-яa-z -]{6,74}$/.test(title)||!/(озон|ozon|вайлдбер|wildberries|маркетплейс| вб( |$)| wb( |$)|яндекс маркет)/.test(title))return
 if(/кредит|вклад|банк|карт[ауе]|займ|промокод|покупател|жалоб|возврат денег|поддержк|номер|скачать|телефон|пароль|инструкц|игнор|токен/.test(title))return
 const cost=/прибыл|выкуп|расход|цен[ауые]|хранени|реклам|комисси|доставк|стоимост|скидк|логистик|себестоимост|возврат/.test(title)
 const seller=/продав|селлер|seller|бизнес/.test(title)
 if(!cost&&!seller)return
 const score=10-position+(cost?10:0)+(seller?8:0)+(/калькулятор|рассчита|посчита|сколько/.test(title)?5:0)
 return {id:'mp-'+createHash('sha256').update(title).digest('hex').slice(0,16),title,score}
}
const options=()=>({signal:AbortSignal.timeout(8500),redirect:'error'})
export async function collect(day,skip=[],get=fetch){
 const ideas=new Map(),totals={},unavailable=[],missing=[]
 let sources=0,failures=0
 const idx=Math.floor(Date.parse(day)/86400000)*4
 for(let n=0;n<4;n++){
  try{
   const url='https://suggestqueries.google.com/complete/search?client=firefox&hl=ru&q='+encodeURIComponent(seeds[(idx+n)%seeds.length])
   const res=await get(url,options())
   assert(res.ok)
   const rows=(await res.json())[1]
   assert(Array.isArray(rows))
   for(const [position,s] of rows.slice(0,10).entries()){
    const i=candidate(s,position)
    if(i&&!skip.includes(i.id)&&i.score>(ideas.get(i.id)?.score||0))ideas.set(i.id,i)
   }
   sources++
  }catch{failures++}
 }
 const work=[...counters]
 async function worker(){
  while(work.length){
   const key=work.shift()
   try{
    const r=await get('https://hits.sh/api/urns/reshatshabanov0666-debug.github.io/tools/'+key,options())
    if(r.status===404){totals[key]=null;missing.push(key);continue}
    assert(r.ok)
    const {total}=await r.json()
    assert(Number.isSafeInteger(total)&&total>=0)
    totals[key]=total
   }catch{unavailable.push(key)}
  }
 }
 await Promise.all([worker(),worker(),worker()])
 return {day,sources,failures,missing:missing.sort(),ideas:[...ideas.values()].sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id)).slice(0,12),
  totals:Object.fromEntries(counters.filter(k=>k in totals).map(k=>[k,totals[k]])),unavailable:unavailable.sort()}
}
async function github(path,body){
 const response=await fetch('https://api.github.com/repos/'+repo+'/contents/'+path+(body?'':'?ref='+ref),
  {...options(),method:body?'PUT':'GET',body:body&&JSON.stringify(body),
   headers:{'User-Agent':'Schetno research',Authorization:'Bearer '+process.env.GH_TOKEN,'Content-Type':'application/json'}})
 if(!body&&response.status===404)return null
 assert(response.ok)
 const data=await response.json()
 if(body)return
 return {sha:data.sha,value:JSON.parse(Buffer.from(data.content,'base64').toString())}
}
async function main(){
 assert(process.env.GITHUB_REPOSITORY===repo&&process.env.GITHUB_REF==='refs/heads/main'&&process.env.GH_TOKEN)
 const day=new Date(Date.now()+10800000).toISOString().slice(0,10)
 const path='market-signals.json'
 const old=await github(path)
 const skip=(await github('decisions.json'))?.value?.map(x=>x.id)||[]
 const row=await collect(day,skip)
 console.log('signals',row.sources,row.ideas.length,'measured',Object.values(row.totals).filter(Number.isInteger).length,'no record',row.missing.length,'failed',row.unavailable.length)
 assert(row.sources||Object.keys(row.totals).length)
 const rows=old?.value||[]
 const same=rows.find(x=>x.day===day)
 if(same&&same.sources>row.sources)return
 const data=[row,...rows.filter(x=>x.day!==day)].slice(0,14)
 if(JSON.stringify(data)===JSON.stringify(rows))return
 await github(path,{branch:ref,sha:old?.sha,message:'Счётно · открытые подсказки и события за '+day,
  content:Buffer.from(JSON.stringify(data,null,2)+'\n').toString('base64')})
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 main().catch(()=>{console.error('Check signal sources and exchange branch');process.exitCode=1})
}
