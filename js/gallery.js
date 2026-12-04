// Gallery data is independent of the page template.
(async()=>{const gallery=document.getElementById('gallery'),status=document.getElementById('gallery-status');
 try{let rows;if(location.protocol==='file:'){rows=window.PICOFFEE_LOCAL.gallery;}else{const r=await fetch('画/gallery.json');if(!r.ok)throw Error('HTTP '+r.status);rows=await r.json();}
 const extra=(await window.cmsPublic).filter(x=>x.room==='hua');for(const x of extra){const y=x.date.slice(0,4);const item={...x,alt:'画作',caption:'创作于: '+x.date};let pos=rows.findIndex(r=>r.year===y);if(pos<0){rows.push({year:y},item);}else{let end=pos+1;while(end<rows.length&&!rows[end].year)end++;rows.splice(end,0,item);}}
 const frag=document.createDocumentFragment();const make=(tag,cls,txt)=>{const e=document.createElement(tag);e.className=cls;if(txt!==undefined)e.textContent=txt;return e;};
 let grid; const grids=[];
 for(const row of rows){if(row.year){const el=make('div','year-section');el.id='year-'+row.year;el.append(make('h3','',row.year));frag.append(el);grid=make('div','gallery-year-grid');frag.append(grid);grids.push(grid);continue;}
 if(!grid){grid=make('div','gallery-year-grid');frag.append(grid);grids.push(grid);}
 const el=make('div','gallery-item'),img=make('img','');img.loading='lazy';img.decoding='async';const original=new URL(row.src,document.baseURI).href;if(row.thumbnail){img.addEventListener("error",()=>{img.src=original;},{once:true});img.src=row.thumbnail;}else window.PicoffeeThumbnail(img,row.src);img.alt=row.alt;img.tabIndex=0;img.setAttribute('role','button');img.addEventListener('click',()=>showPreview(original,el));img.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();img.click();}});
 const desc=make('div',''); // Preserve original line breaks, treat all other text as plain text.
 const temp=document.createElement('template');if(row.id?.startsWith('cms-'))temp.content.append(document.createTextNode(row.description));else temp.innerHTML=row.description;for(const child of temp.content.childNodes){if(child.nodeName==='BR')desc.append(document.createElement('br'));else desc.append(document.createTextNode(child.textContent));}
 el.append(img,make('div','caption',row.caption),desc);grid.append(el);allPaintings.push({src:original,caption:row.caption,desc:desc.textContent});
 }gallery.replaceChildren(frag);
 if(typeof ResizeObserver==='function'){
   const resizeCard=card=>{const height=card.getBoundingClientRect().height;if(height>0){const gap=parseFloat(getComputedStyle(card.parentElement).getPropertyValue('--masonry-gap'))||16;const span=String(Math.ceil(height+gap));if(card.style.gridRowEnd!==`span ${span}`)card.style.gridRowEnd=`span ${span}`;}};
   const observer=new ResizeObserver(entries=>{for(const {target} of entries)resizeCard(target);});
   for(const grid of grids){grid.classList.add('is-masonry');for(const card of grid.children){resizeCard(card);observer.observe(card);}}
 }

 }catch(e){status.textContent='画作加载失败，请通过网站或本地 HTTP 服务访问。';console.error(e);}
})();
