const reply=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
async function matches(a,b){const enc=new TextEncoder();const hash=async s=>new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(s)));const [x,y]=await Promise.all([hash(a),hash(b)]);let diff=0;for(let i=0;i<x.length;i++)diff|=x[i]^y[i];return diff===0;}
export async function onRequest({request,env}){
 if(!['GET','POST'].includes(request.method))return reply({error:'不支持此操作'},405);
 if(typeof env.OWNER_TOKEN!=='string'||env.OWNER_TOKEN.length<32)return reply({error:'店主密钥尚未配置（至少32字符）'},503);
 const auth=request.headers.get('Authorization')||'';
 if(!auth.startsWith('Bearer ')||auth.length>1024||!await matches(auth.slice(7),env.OWNER_TOKEN))return reply({error:'店主密钥不正确'},401);
 if(!env.DB)return reply({error:'数据库尚未绑定'},503);
 try{
  if(request.method==='GET'){
   const url=new URL(request.url), before=url.searchParams.get('before'), filter=url.searchParams.get('filter')||'pending';
   if(!['pending','public','all'].includes(filter)|| (before!==null&&(!Number.isSafeInteger(Number(before))||Number(before)<1)))return reply({error:'参数错误'},400);
   const clauses=[],args=[];if(filter!=='all'){clauses.push('approved=?');args.push(filter==='public'?1:0);}if(before!==null){clauses.push('id<?');args.push(Number(before));}
   const {results}=await env.DB.prepare('SELECT id,name,message,created_at,approved FROM guestbook'+(clauses.length?' WHERE '+clauses.join(' AND '):'')+' ORDER BY id DESC LIMIT 51').bind(...args).all();
   const rows=results.slice(0,50);return reply({messages:rows,next:results.length>50?rows[49].id:null});
  }
  if(request.headers.get('Origin')!==new URL(request.url).origin||!request.headers.get('Content-Type')?.startsWith('application/json'))return reply({error:'请求来源或格式错误'},403);
  const reader=request.body?.getReader();if(!reader)return reply({error:'请求为空'},400);let n=0,raw='';const decoder=new TextDecoder();while(true){const {done,value}=await reader.read();if(done)break;n+=value.byteLength;if(n>2048){await reader.cancel();return reply({error:'请求过长'},413);}raw+=decoder.decode(value,{stream:true});}raw+=decoder.decode();let data;try{data=JSON.parse(raw);}catch{return reply({error:'格式错误'},400);}
  if(!data||!Number.isSafeInteger(data.id)||data.id<1||!['approve','hide','delete'].includes(data.action))return reply({error:'参数错误'},400);
  const result=data.action==='delete'?await env.DB.prepare('DELETE FROM guestbook WHERE id=?').bind(data.id).run():await env.DB.prepare('UPDATE guestbook SET approved=? WHERE id=?').bind(data.action==='approve'?1:0,data.id).run();
  return result.meta.changes?reply({ok:true}):reply({error:'留言不存在或未改变'},404);
 }catch(e){console.error('Owner database operation failed');return reply({error:'数据库操作失败'},503);}
}
