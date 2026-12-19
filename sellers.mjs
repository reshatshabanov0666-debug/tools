export const campaigns={
 'calc_marketplace_min_price':['price','Минимальная цена','Какая цена покроет расходы и комиссию?','При затратах 800 ₽ комиссия 20% начисляется на всю цену. Прибавив к затратам 20%, вы получите 960 ₽ и потеряете 32 ₽. При цене 1 000 ₽ после комиссии останется ровно 800 ₽.','Возьмите комиссию своей категории и схемы доставки. Уточните, на какую цену площадка начисляет комиссию.'],
 'seller-discount':['discount','Скидка продавца','Можно ли дать скидку 20%?','Допустим, цена до акции 1 500 ₽, комиссия 20%, прочие расходы 800 ₽. После скидки 20% останется 160 ₽. При цели 200 ₽ не хватает 40 ₽. Скидка 10% оставит 280 ₽.','Отделите скидку за свой счёт от скидки площадки. Для проверки возьмите сумму, с которой вам начисляют выплату.'],
 'seller-ad-budget':['ads','Бюджет рекламы','Как проверить ставку за клик?','За 100 кликов по 8 ₽ вы заплатите 800 ₽. При четырёх выкупах один обойдётся в 200 ₽. Если выкупов всего два, стоимость выкупа вырастет до 400 ₽.','Пересчитайте сценарий при меньшем числе выкупов. Учитывайте выкупы, а не только оформленные заказы.'],
 'calc_market_margin':['margin','Маржа и наценка','Почему наценка 50% даёт маржу 33,33%?','При затратах 1 000 ₽ и цене 1 500 ₽ остаток равен 500 ₽. Для наценки делим его на 1 000 ₽, для маржи на 1 500 ₽.','Если продаёте на площадке, включите в затраты комиссию в рублях, логистику и возвраты.'],
 'orders-break-even':['orders','Безубыточность','Сколько выкупов покроет ежемесячные расходы?','Если с одной продажи остаётся 300 ₽, то для покрытия 10 000 ₽ постоянных затрат нужно 34 продажи. После 33 продаж не хватает 100 ₽.','Включите затраты на продвижение в одну из групп расходов. Не учитывайте одну сумму дважды.']
}
function share(id,base){
 const link=new URL(id+'.html',base)
 link.searchParams.set('utm_source','telegram')
 link.searchParams.set('utm_campaign','sellers5_share')
 const text=id==='sellers'?'Пять бесплатных калькуляторов для продавцов':campaigns[id][2]
 const url='https://t.me/share/url?url='+encodeURIComponent(link.href)+'&amp;text='+encodeURIComponent(text)
 return `<section class="seller-links">
 <h2>Как оставить себе 200 ₽ с продажи после скидки?</h2>
 <p><a href="https://t.me/schetno_sellers/4" target="_blank" rel="noopener noreferrer">Разбор скидок 10% и 20% в Telegram ↗</a></p>
 <div class="share-actions"><button class="copy-link" type="button">Скопировать ссылку</button><span role="status"></span><a href="${url}" target="_blank" rel="noopener noreferrer">Поделиться в Telegram</a></div>
 <p class="note">В ссылке нет ваших чисел. Получателя вы выбираете сами.</p>
 </section>`
}
export function guide(id,base){
 const entry=campaigns[id]
 if(!entry)return ''
 const [,label,question,answer,tip]=entry
 return '<article class="seller"><small>Для продавцов на маркетплейсах · '+label+'</small><h2>'+question+'</h2><p>'+answer+'</p><p>'+tip+'</p><a class="download" href="seller-start.html" download>Скачать расчёт для трёх товаров ↓</a><p class="note">Бесплатный HTML-файл. Откройте в браузере, введите цены и сравните результаты акции. Работает без интернета.</p>'+share(id,base)+'<a href="sellers.html">Все инструменты продавца →</a></article>'
}
export function hub(base){
 return '<small>Для продавцов Ozon, Wildberries и других площадок</small><h1>Что останется с продажи на маркетплейсе?</h1><p>Пройдите от закупки до выкупа. Подставьте тарифы из кабинета продавца и сравните обычную цену с акционной. Примеры условны и не привязаны к тарифам площадок.</p><div class="grid">'+Object.entries(campaigns).map(([id,[,name,question]],i)=>'<a href="'+id+'.html"><small>0'+(i+1)+' / '+name+'</small><h2>'+question+'</h2><p>Рассчитать →</p></a>').join('')+'</div><article class="seller"><h2>Сравните три товара перед акцией</h2><p>Подставьте закупку, цену, ставку комиссии и затраты на продвижение. Проверьте, где скидка снижает прибыль ниже цели. Сохранить результат можно через печать в PDF.</p><a class="download" download href="seller-start.html">Скачать бесплатный расчёт ↓</a><p class="note">Один файл HTML. Введённые данные остаются на устройстве.</p>'+share('sellers',base)+'</article>'
}
