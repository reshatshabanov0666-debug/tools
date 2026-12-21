// Runs only from the protected publication path on main. No generated code is imported.
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {setTimeout as wait} from 'node:timers/promises'

const source='reshatshabanov0666-debug/tools'
const channel='@schetno_sellers'
const site='https://reshatshabanov0666-debug.github.io/tools/'
const channelUrl='https://t.me/schetno_sellers'
const store='https://app.lava.top/products/4d80dd4d-a674-4e52-ac7d-2fddb78952bd'
const branch='factory-exchange'
const env=process.env
function ensure(ok,message='validation failed'){if(!ok)throw Error(message)}
export const queue=JSON.parse(readFileSync(new URL('queue.json',import.meta.url),'utf8'))
export const moscow=ms=>new Date(ms+10800000).toISOString().slice(0,10)
export function monday(day){
 const d=new Date(day+'T00:00:00Z')
 d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7)
 return d.toISOString().slice(0,10)
}
export function validate(items){
 ensure(Array.isArray(items)&&items.length>0)
 const clean=s=>typeof s==='string'&&!/(?:[a-zа-яё0-9_-]+\.)+[a-zа-яё]{2,}|[a-z]+:|www\.|@|[<>]|[\u200b-\u200f\u202a-\u202e\u2066-\u2069]/iu.test(s)
 const ids=new Set(),texts=new Set(),dates=new Set(),weeks=new Map()
 for(const i of items){
  if(i.video!==undefined)ensure(i.kind==='telegram'&&!i.native&&i.id==='delivery-buyout'&&i.video==='delivery-90.mp4'&&i.page==='seller-logistics'&&render(i).length<=1024)
  ensure(i.reviewed===true&&typeof i.id==='string'&&/^[a-z][a-z0-9-]{1,60}$/.test(i.id)&&!ids.has(i.id))
  ids.add(i.id)
  ensure(/^\d{4}-\d\d-\d\d$/.test(i.day)&&moscow(Date.parse(i.day))===i.day)
  ensure(['telegram','telegraph'].includes(i.kind))
  ensure(!dates.has(i.kind+i.day))
  dates.add(i.kind+i.day)
  const week=i.kind+'-'+monday(i.day)
  weeks.set(week,(weeks.get(week)||0)+1)
  ensure(weeks.get(week)<=2,'weekly limit')
  if(i.kind==='telegram'){
   if(i.native){ensure(['2026-12-20','2026-12-22'].includes(i.day));continue}
   ensure([2,4].includes(new Date(i.day).getUTCDay()))
   ensure(clean(i.text)&&i.text.length>=100&&i.text.length<2000)
   ensure(i.pro===undefined||typeof i.pro==='boolean')
   ensure(!texts.has(i.text));texts.add(i.text)
  }else{
   ensure(!i.native&&!i.pro)
   ensure(Array.isArray(i.parts)&&i.parts.length>=3&&i.parts.length<=22)
   for(const s of [i.title,...i.parts,i.cta])ensure(clean(s)&&s.trim()&&s.length<1500)
   ensure(i.title.length<=200&&!texts.has(i.title));texts.add(i.title)
  }
  ensure(typeof i.page==='string'&&/^[a-z0-9_-]{3,70}$/.test(i.page))
 }
}
export function choose(kind,items,ms){
 const today=moscow(ms)
 const start=Date.parse(today+'T11:00:00+03:00')
 if(kind==='telegram'&&(ms<start-23*60000||ms>=start+60000))return
 return items.find(i=>i.kind===kind&&!i.native&&i.day===today)
}
export function render(i){
 const url=site+i.page+'.html?utm_source='+i.kind+'&utm_campaign=sellers5&utm_content='+i.id
 if(i.kind==='telegram')return i.text+'\n'+url+(i.pro?'\n\n'+
 'Для проверки до 100 товаров за раз можно вставить строки из Excel в «Счётно Про». Разовая покупка — 490 ₽.\n'+store:'')
 const anchor=(href,label)=>({tag:'p',children:[{tag:'a',attrs:{href},children:[label]}]})
 return [...i.parts.map(s=>s.startsWith('# ')?{tag:'h3',children:[s.slice(2)]}:{tag:'p',children:[s]}),
  anchor(url,i.cta),anchor(channelUrl,'Счётно в Telegram · разборы для продавцов')]
}
async function request(url,opts={}){
 return fetch(url,{...opts,redirect:'error',signal:AbortSignal.timeout(18000)})
}
async function service(kind,method,data={}){
 const tg=kind==='telegram'
 const url=tg?'https://api.telegram.org/bot'+env.TELEGRAM_KEY+'/'+method:'https://api.telegra.ph/'+method
 const body=tg?JSON.stringify(data):new URLSearchParams([...Object.entries(data).map(([k,v])=>[k,typeof v==='object'?JSON.stringify(v):String(v)]),['access_token',env.TELEGRAPH_KEY]])
 const res=await request(url,{method:'POST',headers:tg?{'Content-Type':'application/json'}:{},body})
 const reply=await res.json()
 ensure(res.ok&&reply.ok,'destination rejected')
 return reply.result
}
async function identity(kind){
 if(kind==='telegraph'){
  const info=await service(kind,'getAccountInfo',{fields:['author_name','author_url']})
  ensure(info.author_url===channelUrl&&info.author_name==='Счётно')
  const history=await service(kind,'getPageList',{limit:200})
  ensure(Array.isArray(history.pages))
 }else{
  const me=await service(kind,'getMe')
  ensure(me.is_bot&&me.username==='schetno_sellers_pub_bot')
  const member=await service(kind,'getChatMember',{chat_id:channel,user_id:me.id})
  ensure(member.status==='administrator'&&member.can_post_messages===true)
  for(const [perm,allowed] of Object.entries(member)){
   if(perm.startsWith('can_')&&allowed)ensure(['can_manage_chat','can_post_messages','can_be_edited'].includes(perm),'unexpected channel rights')
  }
 }
 console.log(kind,'verified')
}
async function gh(path,method='GET',body){
 const res=await request('https://api.github.com/repos/'+source+'/contents/publications/'+path+(method==='GET'?'?ref='+branch:''),{
  method,headers:{Authorization:'Bearer '+env.GH_TOKEN,'User-Agent':'Schetno','Content-Type':'application/json'},
  body:body&&JSON.stringify(body)})
 if(res.status===404&&method==='GET')return null
 ensure(res.ok,'ledger HTTP '+res.status)
 const j=await res.json()
 return method==='GET'?{sha:j.sha,data:JSON.parse(Buffer.from(j.content,'base64').toString('utf8'))}:j
}
async function put(path,data,sha){
 const saved=await gh(path,'PUT',{branch,sha,message:'Счётно · '+path+' · '+data.status,content:Buffer.from(JSON.stringify(data,null,2)+'\n').toString('base64')})
 return {sha:saved.content.sha,data}
}
async function paused(){
 const flag=await gh('pause.json')
 return !!flag&&flag.data.status!=='active'
}
async function remoteArticle(i){
 const list=await service('telegraph','getPageList',{limit:200})
 return list.pages.find(x=>x.title===i.title)
}
export function telegramPost(i){
 const common={chat_id:channel,allow_paid_broadcast:false}
 if(!i.video)return ['sendMessage',{...common,text:render(i)}]
 ensure(i.id==='delivery-buyout'&&i.video==='delivery-90.mp4'&&render(i).length<=1024)
 return ['sendVideo',{...common,video:site+'delivery-90.mp4',caption:render(i),supports_streaming:true}]
}
async function post(i){
 if(i.kind==='telegram'){
  const msg=await service(i.kind,...telegramPost(i))
  ensure(msg.chat.username===channel.slice(1)&&Number.isSafeInteger(msg.message_id))
  return {url:channelUrl+'/'+msg.message_id}
 }
 return service(i.kind,'createPage',{title:i.title,author_name:'Счётно',author_url:channelUrl,content:render(i)})
}
async function confirm(i,result){
 if(i.kind==='telegram')ensure(/^https:\/\/t\.me\/schetno_sellers\/\d+$/.test(result.url))
 else{
  ensure(result.title===i.title&&/^https:\/\/telegra\.ph\/[a-z0-9_-]+$/i.test(result.url))
  const res=await request(result.url)
  const html=await res.text()
  ensure(res.ok&&html.includes(site+i.page+'.html')&&html.includes(channelUrl))
 }
}
async function live(i){
 const url=site+i.page+'.html'
 const res=await request(url)
 const html=await res.text()
 ensure(res.ok&&html.includes('rel="canonical" href="'+url+'"')&&!html.includes('noindex'))
 if(i.pro)ensure((await request(store)).ok)
}
const real={gh,put,post,live,confirm,paused,remoteArticle,now:Date.now}
export async function deliver(i,io=real){
 const inSlot=()=>choose(i.kind,[i],io.now())===i&&(i.kind!=='telegram'||io.now()>=Date.parse(i.day+'T11:00:00+03:00'))
 if(!inSlot())return
 const path=i.kind+'-'+i.day+'.json'
 if(await io.paused())return
 let old=await io.gh(path)
 if(old?.data.status==='published')return
 if(old)ensure(old.data.id===i.id&&old.data.status==='pending')
 let result=i.kind==='telegraph'?await io.remoteArticle(i):null
 if(!result){
  ensure(!old,'prior attempt requires review')
  await io.live(i)
  if(await io.paused())return
  if(!inSlot())return
  old=await io.put(path,{id:i.id,status:'pending',at:new Date(io.now()).toISOString()})
  ensure(old?.sha&&old.data.status==='pending'&&old.data.id===i.id)
  if(await io.paused())return
  if(!inSlot())return
  result=await io.post(i)
 }
 await io.confirm(i,result)
 await io.put(path,{id:i.id,status:'published',url:result.url,at:new Date(io.now()).toISOString()},old?.sha)
 console.log(i.kind,'published',result.url)
}
async function run(){
 validate(queue)
 ensure(env.GITHUB_REPOSITORY===source&&env.GITHUB_REF==='refs/heads/main')
 if(env.HOLD==='1'||await paused()){console.log('paused');return}
 const check=env.MODE!=='publish'||env.GITHUB_EVENT_NAME!=='schedule'
 const errors=[]
 for(const kind of ['telegraph','telegram']){
  try{
   const item=choose(kind,queue,Date.now())
   if(!check&&(!item||!['both',kind].includes(env.ACTIVE)))continue
   if(!env[kind.toUpperCase()+'_KEY']){
    console.log(kind,'not configured')
    ensure(!['both',kind].includes(env.ACTIVE))
    continue
   }
   await identity(kind)
   if(check){
    for(const i of queue.filter(x=>x.kind===kind&&!x.native&&x.day>=moscow(Date.now())))await live(i)
    continue
   }
   if(kind==='telegram'){
    const delay=Date.parse(item.day+'T11:00:00+03:00')-Date.now()
    if(delay>0)await wait(delay)
   }
   await deliver(item)
  }catch{errors.push(kind)}
 }
 if(check&&!(await gh('ready.json')))await put('ready.json',{status:'ready'})
 if(errors.length)throw Error('verify '+errors.join(', '))
 console.log('publication check complete')
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 run().catch(e=>{console.error(/^verify (telegraph|telegram)(, telegram)?$/.test(e.message)?e.message:'Delivery stopped. Check queue, permissions and ledger.');process.exitCode=1})
}
