const j=(x,status=200)=>Response.json(x,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const types={'image/webp':'webp','image/png':'png','image/jpeg':'jpg','application/pdf':'pdf','audio/mpeg':'mp3','audio/wav':'wav','audio/ogg':'ogg','application/zip':'zip'};
export async function onRequest({request,env}){
 const u=new URL(request.url);
 if(request.method==='GET'||request.method==='HEAD'){
  const key=u.searchParams.get('key');
  if(!/^[a-f0-9-]{36}\.(webp|png|jpg|pdf|mp3|wav|ogg|zip)$/.test(key||''))return j({},404);
  return new Response(null,{status:302,headers:{Location:'/cms-media/'+key,'Cache-Control':'no-store'}});
 }
 if(request.method!=='POST'||request.headers.get('Origin')!==u.origin)return j({},403);
 const token=request.headers.get('Authorization')||'';
 if(!env.OWNER_TOKEN||env.OWNER_TOKEN.length<32||token.length>1024)return j({error:'未授权'},401);
 const hash=async s=>new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)));
 const [a,b]=await Promise.all([hash(token),hash('Bearer '+env.OWNER_TOKEN)]);
 if(a.reduce((d,x,i)=>d|(x^b[i]),0)!==0)return j({error:'未授权'},401);
 if(!env.GITHUB_TOKEN||!/^[-\w.]+\/[-\w.]+$/.test(env.GITHUB_REPO||''))return j({error:'请配置 GITHUB_TOKEN 和 GITHUB_REPO'},503);
 const type=request.headers.get('Content-Type');if(!types[type])return j({error:'不支持的文件类型'},400);
 const max=20*1024*1024;
 if(Number(request.headers.get('Content-Length'))>max)return j({error:'单文件最大20 MiB'},413);
 try{
  const reader=request.body?.getReader();if(!reader)return j({error:'文件为空'},400);
  let total=0;const chunks=[];while(true){const {done,value}=await reader.read();if(done)break;total+=value.length;if(total>max){await reader.cancel();return j({error:'单文件最大20 MiB'},413);}chunks.push(value);}
  if(!total)return j({error:'文件为空'},400);
  const bytes=new Uint8Array(total);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.length;}
  const parts=[];for(let i=0;i<bytes.length;i+=24576)parts.push(btoa(String.fromCharCode(...bytes.subarray(i,i+24576))));
  const key=crypto.randomUUID()+'.'+types[type];const branch=env.GITHUB_BRANCH||'main';
  const r=await fetch('https://api.github.com/repos/'+env.GITHUB_REPO+'/contents/cms-media/'+key,{method:'PUT',headers:{Authorization:'Bearer '+env.GITHUB_TOKEN,Accept:'application/vnd.github+json','Content-Type':'application/json','User-Agent':'Picoffee-CMS','X-GitHub-Api-Version':'2022-11-28'},body:JSON.stringify({message:'Add Picoffee media '+key,content:parts.join(''),branch}),redirect:'error'});
  if(!r.ok)return j({error:'GitHub 上传失败（HTTP '+r.status+'），请检查仓库、分支和令牌权限。'},502);
  return j({url:'/api/media?key='+key});
 }catch{return j({error:'上传失败，请检查网络或文件大小。'},502);}
}
