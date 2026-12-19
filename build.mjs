import {guide,hub,campaigns} from './sellers.mjs'
import {tools,aliases,hold} from './catalog.mjs'
import {writeFileSync as save} from 'node:fs'
import assert from 'node:assert/strict'
const base=process.env.SITE_URL||'https://reshatshabanov0666-debug.github.io/tools/'
if(base) assert(/^https:\/\/[\w.-]+\/[\w/-]*$/.test(base)&&base.endsWith('/'))
const page=(id,title,desc,body,hidden=false)=>save(id+'.html',`<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">${id==="index"?'<meta name="google-site-verification" content="9pvl7U3Y3a6K7BM3qX3yejqWwhQbf8srnxxA8W_XBoY" />':""}<title>${title} — Счётно</title><meta name="description" content="${desc}">${hidden?'<meta name="robots" content="noindex,follow">':base?'<link rel="canonical" href="'+base+(id==='index'?'':id+'.html')+'">':''}<link rel="stylesheet" href="style.css"></head><body><header><a href="index.html"><b>±</b> Счётно</a><a href="index.html">Все расчёты ↗</a></header><main>${body}</main><footer>Все вычисления выполняются в браузере. <a href="index.html">К каталогу</a>${hidden?'':'<p><label><input id="usage-opt-in" type="checkbox" autocomplete="off" style="width:auto;min-height:0"> Разрешить статистику через hits.sh</label><br>Сервис получит IP-адрес, тип события, тему страницы и категорию источника перехода. Введённые числа не отправляются. Итоги общедоступны. Выбор сохраняется в этом браузере. Снимите флажок, чтобы отключить.</p><script src="usage.js"></script>'}</footer></body></html>`)
for(const id of Object.keys(campaigns))assert(tools.some(t=>t[0]===id))
page('sellers','Калькуляторы для продавцов на маркетплейсах','Проверьте цену, скидку, маржу и бюджет рекламы. Учтите расходы на хранение, возвраты и невыкупы. Укажите свои тарифы для Ozon или Wildberries.',hub(base))
const cards=list=>'<div class="grid">'+list.map(([id,cat,name,desc])=>`<a href="${id}.html" data-cat="${cat}"><div class="rowtop" style="display:flex;justify-content:space-between;align-items:center"><small>${cat}</small><b>↗</b></div><h2>${name}</h2><p>${desc}</p></a>`).join('')+'</div>'
const cats=['Все',...new Set(tools.map(t=>t[1]))]
page('index','Онлайн-калькуляторы для дома и бизнеса','Рассчитайте цену товара, расходы на возвраты, маржу, стоимость поездки, заработок за смену и стоимость отделки.',`<small>Бесплатно · Без регистрации</small><h1>Калькуляторы на каждый день</h1><p>Выберите задачу, подставьте свои числа и посмотрите, как получился результат.</p><a class="collection" href="sellers.html">Для продавцов на маркетплейсах →</a><nav aria-label="Категории">${cats.map((c,i)=>'<button aria-pressed="'+(!i)+'">'+c+'</button>').join('')}</nav>${cards(tools)}<script>
const buttons=document.querySelectorAll('nav button')
buttons.forEach((b,i)=>b.onclick=()=>{
 buttons.forEach(x=>x.setAttribute('aria-pressed',x===b))
 document.querySelectorAll('[data-cat]').forEach(x=>x.hidden=i>0&&x.dataset.cat!==b.textContent)
})
</script>`)
function calculate(formula,labels){
 const form=document.querySelector('form'),out=document.querySelector('output')
 function run(event){
 event?.preventDefault()
 const values=Array.from(form.querySelectorAll('input'),x=>x.value.trim().replace(',','.'))
 const result=values.every(v=>/^\d+(\.\d{1,6})?$/.test(v)&&Number(v)<=1e9)?formula(...values.map(Number)):null
 if(!result||result.some(n=>!Number.isFinite(n)||Math.abs(n)>1e12)){
 out.textContent='Проверьте поля и условия под формой. Введите неотрицательные числа до миллиарда, не более шести знаков после запятой.';return}
 out.replaceChildren()
 result.forEach((v,i)=>{
 const [name,unit]=labels[i].split(', ')
 const line=document.createElement('div')
 line.className=i?'row':''
 const key=document.createElement('span'),num=document.createElement(i?'b':'strong')
 key.textContent=name
 const digits=unit==='₽'?2:3
 num.textContent=(Math.abs(v)>0&&Math.abs(v)<0.5*10**-digits?v.toExponential(2):v.toLocaleString('ru-RU',{maximumFractionDigits:digits}))+' '+unit
 line.append(key,num);out.append(line)
 })
 if(event)document.dispatchEvent(new CustomEvent('calc_success',{detail:location.pathname}))
 }
 form.onsubmit=run
 form.oninput=()=>out.textContent='Нажмите «Рассчитать», чтобы обновить результат.'
 run()
}
const ids=tools.map(t=>t[0])
assert.equal(new Set([...ids,...hold,...Object.keys(aliases)]).size,ids.length+hold.length+Object.keys(aliases).length)
for(const [id,cat,title,desc,fields,values,labels,fn,expected,help] of tools){
 const result=fn(...values)
 assert.equal(result.length,expected.length)
 expected.forEach((x,i)=>assert(Math.abs(result[i]-x)<1e-7,id))
 const related=tools.filter(t=>t[0]!==id).sort((a,b)=>Number(b[1]===cat)-Number(a[1]===cat)).slice(0,2)
 page(id,title+' онлайн',desc,`<small>${cat}</small><h1>${title}</h1><p>${desc}</p><div class="layout"><form><div class="fields">${fields.split('|').map((label,i)=>'<label>'+label+'<input type="text" inputmode="decimal" required value="'+values[i]+'"></label>').join('')}</div><button id="calcBtn">Рассчитать</button></form><aside><small>Результат</small><output id="result" aria-live="polite"></output></aside></div><article><h2>Как считаем</h2><p>${help}</p>${id==="seller-storage"?'<p><a class="collection" href="calc_marketplace_min_price.html">Проверить полную цену с учётом хранения →</a></p>':""}<small>Расчёт справочный. При открытии показан пример.</small></article>${guide(id,base)}<div id="ad-partner-slot"></div><h2>Другие расчёты</h2>${cards(related)}<script>(${calculate})(${fn},${JSON.stringify(labels.split('|'))})</script>`)
}
for(const [id,target] of Object.entries(aliases)){
 assert(ids.includes(target))
 page(id,'Адрес изменился','Откройте обновлённый расчёт.',`<a href="${target}.html">Открыть обновлённый расчёт →</a><script>location.replace('${target}.html')</script>`,true)
}
for(const id of hold)page(id,'Проверяем формулу','Расчёт временно недоступен.','<h1>Проверяем формулу</h1><p>Этот расчёт временно недоступен.</p>'+cards(tools.slice(0,2)),true)
if(base)save('sitemap.xml','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+['','sellers.html',...ids.map(id=>id+'.html')].map(p=>'<url><loc>'+base+p+'</loc></url>').join('')+'</urlset>')
if(base)save('sitemap-sellers.txt',['sellers',...Object.keys(campaigns)].map(id=>base+id+'.html').join('\n')+'\n')
console.log(ids.length,'reference calculations passed')

