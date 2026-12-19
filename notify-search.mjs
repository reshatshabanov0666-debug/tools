import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
const base='https://reshatshabanov0666-debug.github.io/tools/'
const keyLocation=base+'indexnow.txt'
const read=file=>readFileSync(new URL(file,import.meta.url),'utf8').replaceAll('\r','')
export function prepare(files){
 const key=read('indexnow.txt').trim()
 assert(/^[a-f0-9]{32}$/.test(key))
 const sitemap=read('sitemap.xml')
 const pages=new Map()
 for(const file of new Set(files)){
  assert(/^[a-z0-9_-]+\.html$/.test(file))
  const url=base+(file==='index.html'?'':file)
  assert(sitemap.includes('<loc>'+url+'</loc>'),file)
  const html=read(file)
  assert(html.includes('rel="canonical" href="'+url+'"')&&!html.includes('noindex'))
  pages.set(url,html)
 }
 assert(pages.size>0 && pages.size<=100)
 return {payload:{host:new URL(base).hostname,key,keyLocation,urlList:[...pages.keys()]},pages}
}
export async function notify(files,request=fetch){
 const {payload,pages}=prepare(files)
 for(const [url,expected] of [[keyLocation,payload.key],...pages]){
  const res=await request(url,{redirect:'error',signal:AbortSignal.timeout(15000)})
  assert(res.ok&&(await res.text()).replaceAll('\r','').trim()===expected.trim(),'Deployment pending: '+url)
 }
 const res=await request('https://yandex.com/indexnow',{method:'POST',redirect:'error',
  headers:{'Content-Type':'application/json; charset=utf-8'},body:JSON.stringify(payload),signal:AbortSignal.timeout(20000)})
 const mime=res.headers.get('content-type')||''
 const body=await res.text()
 assert([200,202].includes(res.status)&&!mime.includes('html')&&!body.trim().startsWith('<'),'IndexNow HTTP '+res.status+' '+mime)
 return {status:res.status,urls:payload.urlList}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 console.log(await notify(process.argv.slice(2)))
}
