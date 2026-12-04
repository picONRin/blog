
// Room navigation: hashes are shareable and browser Back/Forward works.
(function(){
 const rooms = [...document.querySelectorAll('.sections > .section')];
 let articles=[];
 const menu=document.getElementById('reading-menu'); const list=document.getElementById('reading-list');
 const groups=document.getElementById('reading-menu-groups'); const categories=new Map();
 function make(tag,cls,value){const el=document.createElement(tag);el.className=cls;if(value)el.textContent=value;return el;}
 function route(){
   const hash=location.hash.slice(1); const entry=document.getElementById(hash); const reading=entry?.classList.contains('reading-entry'); const id=reading?'wen':hash; const selected=rooms.find(r=>r.id===id);
   rooms.forEach(r=>r.classList.toggle('active',r===selected));
   document.querySelectorAll('.room-menu a').forEach(a=>a.classList.toggle('active-room',Boolean(selected && a.hash==='#'+selected.id)));
   menu.hidden=!!reading;list.hidden=!reading;articles.forEach(a=>a.hidden=a!==entry);
   document.querySelectorAll('.site-header nav a').forEach(a=>{if(a.hash==='#'+id)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
   if(selected){requestAnimationFrame(()=>(reading?entry:selected).scrollIntoView({block:'start'}));}
 }
 document.querySelectorAll('.gallery-item img[onclick]').forEach(img=>{img.tabIndex=0;img.setAttribute('role','button');img.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();img.click();}});});
 window.addEventListener('hashchange',route);route();
 window.loadReadingArticles().then(result=>{articles=result;
 articles.sort((a,b)=>(b.querySelector('time')?.dateTime||'').localeCompare(a.querySelector('time')?.dateTime||''));
 articles.forEach(article=>{const category=article.dataset.category||'其他文字';let group=categories.get(category);if(!group){group=make('section','literary-group');group.dataset.category=category;const heading=make('header','group-heading');const english=make('span','menu-script',article.dataset.categoryEn||'Other Writings');english.lang='en';heading.append(english,make('h3','menu-chinese',category));group.append(heading);groups.append(group);categories.set(category,group);}const link=make('a','menu-item');link.href='#'+article.id;link.append(make('span','menu-item-title',article.querySelector('h3').textContent));const meta=make('span','menu-item-meta');meta.append(make('span','',article.dataset.topic||''),make('span','', (article.querySelector('time')?.dateTime||'').replaceAll('-','.')));link.append(meta);group.append(link);});

 if(location.hash==='#wen'||articles.some(a=>'#'+a.id===location.hash))route();
 }).catch(e=>{groups.textContent='文章加载失败，请通过网站或本地 HTTP 服务访问。';console.error(e);});
})();
