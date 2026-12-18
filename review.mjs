// Treat local model output as untrusted text. Never execute or upload raw HTML.
import {readdirSync,readFileSync,writeFileSync,mkdirSync,lstatSync} from 'node:fs'
import {join} from 'node:path'
import {tools,aliases,hold} from './catalog.mjs'
const root=process.argv[2]
if(!root)throw Error('Pass the robot directory')
const simplify=s=>s.replace(/\.html$/i,'').replace(/_(?:\d{3,}|v\d+)$/,'').replaceAll('-','_').replace(/^calc_/,'')
const keys=new Set([...tools.map(t=>t[0]),...Object.keys(aliases),...hold].map(simplify))
const groups=[[/courier|курьер/i,'courier_earnings_calculator'],[/калори|calorie/i,'calorie_deficit_calculator'],[/объ[её]мн.*вес|volumetric/i,'volumetric_shipping_weight'],[/минимальн.*цен|marketplace_min/i,'marketplace_min_price'],[/расход.*электро|equipment_energy/i,'equipment_energy_cost']]
const report=[]
for(const dir of ['ready','drafts']){
 for(const file of readdirSync(join(root,dir)).filter(x=>/^[\w.-]+\.html$/i.test(x)).sort()){
 const path=join(root,dir,file),stat=lstatSync(path)
 if(!stat.isFile()||stat.size>300000){report.push({dir,file,status:'skip'});continue}
 const html=readFileSync(path,'utf8')
 const title=html.match(/<title>([^<>]+)<\/title>/i)?.[1]||''
 const key=groups.find(([pattern])=>pattern.test(file+' '+title))?.[1]||simplify(file)
 const flags=[]
 if(!title||/\{title\}/i.test(html))flags.push('title')
 if(!/id=["']calcBtn["']/i.test(html)||!/id=["']result["']/i.test(html))flags.push('form')
 if(/<iframe|fetch\s*\(|XMLHttpRequest|<script[^>]+src|eval\s*\(|document\.cookie/i.test(html))flags.push('external-or-dynamic-code')
 if(keys.has(key))flags.push('overlap')
 keys.add(key)
 report.push({dir,file,key,flags,status:flags.length?'hold':'needs-reference-tests'})
 }
}
mkdirSync('work',{recursive:true})
writeFileSync('work/review.json',JSON.stringify(report,null,2))
console.log(report.map(t=>[t.file,t.status,t.flags?.join(',')].join(' ')).join('\n'))
