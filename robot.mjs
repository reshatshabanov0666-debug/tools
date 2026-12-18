// Ollama proposes examples. Only reference functions determine correct answers.
import {existsSync,writeFileSync,mkdirSync,readFileSync} from 'node:fs'
import {tools} from './catalog.mjs'
const queue=[
 ['packaging-cost','Расходы на упаковку партии в рублях. Входы: число товаров, цена коробки, стоимость наполнителя на один товар, стоимость этикетки на один товар. Каждый товар упакован отдельно.',(n,b,c,d)=>n*(b+c+d)],
 ['trip-split','Общая стоимость поездки на одного участника с учётом платной дороги. Входы: стоимость бензина за весь путь, стоимость платной дороги, стоимость парковки, число участников.',(a,b,c,d)=>(a+b+c)/d],
 ['tile-packs','Количество упаковок плитки. Входы: площадь пола в м², запас в процентах от 1 до 30, площадь плитки в одной упаковке в м².',(a,b,c)=>b<=30?Math.ceil(a*(100+b)/(100*c)):null],
 ['orders-break-even','Сколько продаж нужно в месяц для покрытия постоянных расходов? Входы по порядку: постоянные расходы в рублях, цена за штуку, переменные расходы на штуку. Ответ — целое количество продаж с округлением вверх.',(a,b,c)=>b>c?Math.ceil(a/(b-c)):null],
 ['delivery-per-item','Цена доставки на единицу товара в рублях. Входы: стоимость доставки всей партии в рублях, количество коробок, штук в одной коробке. Раздели стоимость на общее количество штук.',(a,b,c)=>a/b/c],
 ['fuel-savings','Экономия на топливе за месяц в рублях. Входы: пробег в километрах, старый расход л на 100 км, новый меньший расход л на 100 км, цена литра. Умножь пробег на разницу расходов и на цену, раздели на 100.',(a,b,c,d)=>b>c?a*(b-c)*d/100:null]
]
mkdirSync('work/examples',{recursive:true})
const record='work/attempts.json'
const attempts=existsSync(record)?JSON.parse(readFileSync(record,'utf8')):{}
const item=queue.filter(([id])=>!tools.some(t=>t[0]===id)&&!existsSync('work/examples/'+id+'.json')&&(attempts[id]||0)<3).sort(([a],[b])=>(attempts[a]||0)-(attempts[b]||0))[0]
if(!item){console.log('No pending examples');process.exit(0)}
const [id,task,reference]=item
const model='qwen2.5:7b-instruct-q4_K_M'
const prompt=task+' Придумай простой реалистичный числовой пример. Только JSON {"inputs":[целые положительные числа в заданном порядке]}. Без формул, текста и единиц.'
const res=await fetch('http://127.0.0.1:11434/api/generate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model,prompt,format:'json',stream:false,options:{num_predict:140,temperature:0.25,seed:99+(attempts[id]||0)}}),signal:AbortSignal.timeout(150000)})
if(!res.ok)throw Error('Ollama HTTP '+res.status)
const output=await res.json()
attempts[id]=(attempts[id]||0)+1
writeFileSync(record,JSON.stringify(attempts))
const {inputs}=JSON.parse(output.response)
if(!Array.isArray(inputs)||inputs.length!==reference.length||!inputs.every(n=>Number.isSafeInteger(n)&&n>0&&n<=1e7))throw Error('Invalid example inputs')
const limits={'packaging-cost':[10000,500,500,100],'trip-split':[50000,10000,5000,8],'tile-packs':[1000,30,10]}
if(limits[id]?.some((max,i)=>inputs[i]>max))throw Error('Example outside expected range')
const actual=reference(...inputs)
if(!Number.isFinite(actual)||actual<=0||actual>1e9)throw Error('Reference mismatch, held for retry')
const checked={id,inputs,answer:actual}
writeFileSync('work/examples/'+id+'.json',JSON.stringify(checked,null,2),{flag:'wx'})
console.log(checked)

