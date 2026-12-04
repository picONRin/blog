
(function(){
const themes=['retro','art','simple'];const drinks={latte:{name:'圣诞树拉花拿铁',src:'images/cafe/圣诞树拉花拿铁.webp'},matcha:{name:'抹茶',src:'images/cafe/matcha_web.webp'}};
function read(k){try{return localStorage.getItem('picoffee.'+k)}catch(e){return null}}
function save(k,v){try{localStorage.setItem('picoffee.'+k,v)}catch(e){}}
function theme(v){if(!themes.includes(v))v='retro';document.documentElement.dataset.cafe=v;document.querySelectorAll('[data-theme-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.themeChoice===v)));save('theme',v)}
function drink(v){if(!Object.hasOwn(drinks,v))v='none';const tray=document.getElementById('cafe-companion');tray.hidden=v==='none';document.querySelectorAll('[data-drink-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.drinkChoice===v)));if(v!=='none'){document.getElementById('cafe-cup').dataset.drink=v;document.getElementById('cafe-drink-image').src=drinks[v].src;document.getElementById('cafe-drink-name').textContent=drinks[v].name;}save('drink',v)}
function clock(){const d=new Date(),h=d.getHours();document.documentElement.dataset.evening=String(h>=19||h<6);document.getElementById('cafe-clock').textContent=String(h).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')+' / '+(h>=19||h<6?'夜间咖啡馆':'日间咖啡馆')}
document.querySelectorAll('[data-theme-choice]').forEach(b=>b.addEventListener('click',()=>theme(b.dataset.themeChoice)));document.querySelectorAll('[data-drink-choice]').forEach(b=>b.addEventListener('click',()=>drink(b.dataset.drinkChoice)));document.getElementById('cafe-clear').addEventListener('click',()=>drink('none'));theme(read('theme'));drink(read('drink'));clock();setInterval(clock,30000);
})();
