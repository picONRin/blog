const json=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
export async function onRequest({request,env}){
 if(!env.GUESTBOOK_DB)return json({error:'留言服务尚未配置'},503);
 const db=env.GUESTBOOK_DB;
 try{
  if(request.method==='GET'){
   const {results}=await db.prepare('SELECT name,message,created_at FROM guestbook WHERE approved=1 ORDER BY id DESC LIMIT 100').all();return json({messages:results});
  }
  if(request.method!=='POST')return json({error:'不支持的请求'},405);
  if(request.headers.get('Origin')!==new URL(request.url).origin)return json({error:'请求来源无效'},403);
  if(!request.headers.get('Content-Type')?.startsWith('application/json'))return json({error:'请求格式无效'},415);
  const reader=request.body?.getReader();if(!reader)return json({error:'留言不能为空'},400);
  let size=0,parts=[];while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>8192){await reader.cancel();return json({error:'留言过长'},413)}parts.push(value)}
  let bytes=new Uint8Array(size),offset=0;for(const part of parts){bytes.set(part,offset);offset+=part.length}let data;try{data=JSON.parse(new TextDecoder().decode(bytes))}catch{return json({error:'请求格式无效'},400)}
  if(!data||typeof data!=='object')return json({error:'请求格式无效'},400);
  if(data.website)return json({error:'提交未通过检查'},400);
  const name=typeof data.name==='string'?data.name.trim():'',message=typeof data.message==='string'?data.message.trim():'';
  if(name.length>40||!message||message.length>1000)return json({error:'昵称最多40字，留言为1至1000字'},400);
  const now=new Date().toISOString();
  const result=await db.prepare(`INSERT INTO guestbook(name,message,created_at,approved) SELECT ?,?,?,0 WHERE (SELECT COUNT(*) FROM guestbook WHERE approved=0)<200 AND NOT EXISTS(SELECT 1 FROM guestbook WHERE name=? AND message=? AND created_at>?)`).bind(name||'匿名访客',message,now,name||'匿名访客',message,new Date(Date.now()-60000).toISOString()).run();
  if(!result.meta.changes)return json({error:'留言重复或待审核队列已满，请稍后再试'},429);
  return json({ok:true},201);
 }catch(e){return json({error:'留言服务暂不可用'},503)}
}
