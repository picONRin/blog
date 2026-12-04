// Gallery data is independent of the page template.
(async()=>{const gallery=document.getElementById('gallery'),status=document.getElementById('gallery-status');
 try{let rows;if(location.protocol==='file:'){rows=window.PICOFFEE_LOCAL.gallery;}else{const r=await fetch('画/gallery.json');if(!r.ok)throw Error('HTTP '+r.status);rows=await r.json();}
 const frag=document.createDocumentFragment();const make=(tag,cls,txt)=>{const e=document.createElement(tag);e.className=cls;if(txt!==undefined)e.textContent=txt;return e;};
 for(const row of rows){if(row.year){const el=make('div','year-section');el.id='year-'+row.year;el.append(make('h3','',row.year));frag.append(el);continue;}
 const el=make('div','gallery-item'),img=make('img','');img.loading='lazy';img.decoding='async';const original=new URL(row.src,document.baseURI).href;if(row.thumbnail){img.addEventListener("error",()=>{img.src=original;},{once:true});img.src=row.thumbnail;}else window.PicoffeeThumbnail(img,row.src);img.alt=row.alt;img.tabIndex=0;img.setAttribute('role','button');img.addEventListener('click',()=>showPreview(original,el));img.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();img.click();}});
 const desc=make('div',''); // Preserve original line breaks, treat all other text as plain text.
 const temp=document.createElement('template');temp.innerHTML=row.description;for(const child of temp.content.childNodes){if(child.nodeName==='BR')desc.append(document.createElement('br'));else desc.append(document.createTextNode(child.textContent));}
 el.append(img,make('div','caption',row.caption),desc);frag.append(el);allPaintings.push({src:original,caption:row.caption,desc:desc.textContent});
 }gallery.replaceChildren(frag);
 }catch(e){status.textContent='画作加载失败，请通过网站或本地 HTTP 服务访问。';console.error(e);}
})();
