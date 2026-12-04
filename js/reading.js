// Load plain-text Markdown paragraphs, without interpreting HTML.
window.loadReadingArticles=async function(){
 const base=new URL('文/',document.baseURI);
 async function get(url){const r=await fetch(url);if(!r.ok)throw Error('HTTP '+r.status);return r;}
 const local=location.protocol==='file:';
 let index=local?window.PICOFFEE_LOCAL.articles:await (await get(new URL('articles.json',base))).json();
 const extra=(await window.cmsPublic).filter(x=>x.room==='wen');index=[...index.filter(x=>!extra.some(y=>y.id===x.id)),...extra];
 const list=document.getElementById('reading-list');
 const make=(tag,cls,txt)=>{const e=document.createElement(tag);e.className=cls;if(txt!==undefined)e.textContent=txt;return e;};
 const articles=await Promise.all(index.map(async item=>{
 const text=item.text!==undefined?item.text:local?item.text:await (await get(new URL(encodeURIComponent(item.file),base))).text();
 const a=make('article','reading-entry');a.id=item.id;a.lang='zh-CN';a.hidden=true;
 a.dataset.category=item.category;a.dataset.categoryEn=item.category_en;a.dataset.topic=item.topic;
 const h=make('header','reading-header');const t=make('time','',item.date.replace(/^(\d{4})-(\d{2})-(\d{2})$/,(_,y,m,d)=>`${y}年${Number(m)}月${Number(d)}日`));t.dateTime=item.date;
 h.append(make('div','reading-category','READING NOTES · '+item.category),make('h3','',item.title),t,document.createTextNode(' · '),make('span','',item.topic));
 const body=make('div','reading-body');text.trim().split(/\r?\n\s*\r?\n/).forEach(p=>body.append(make('p','',p.replace(/\r?\n/g,''))));
 a.append(h,body,make('footer','reading-end','— 阅读与思考 —'));return a;
 }));list.append(...articles);return articles;
};
