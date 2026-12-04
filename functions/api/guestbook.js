const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
export async function onRequest({request,env}){
  if(!['GET','POST'].includes(request.method))return json({error:'不支持此请求。'},405);
  if(!env.DB)return json({error:'留言数据库尚未绑定。'},503);
  try{
    if(request.method==='GET'){
      const {results}=await env.DB.prepare('SELECT name,message,created_at FROM guestbook WHERE approved=1 ORDER BY id DESC LIMIT 100').all();
      return json({messages:results});
    }
    const origin=request.headers.get('Origin');
    if(origin!==new URL(request.url).origin)return json({error:'仅接受本站提交。'},403);
    if(!request.headers.get('Content-Type')?.startsWith('application/json'))return json({error:'请求格式错误。'},415);
    const reader=request.body?.getReader();if(!reader)return json({error:'请求为空。'},400);
    let total=0;const decoder=new TextDecoder();let raw='';
    while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>12000){await reader.cancel();return json({error:'留言过长。'},413);}raw+=decoder.decode(value,{stream:true});}raw+=decoder.decode();
    let d;try{d=JSON.parse(raw);}catch{return json({error:'请求格式错误。'},400);}
    if(!d||typeof d.name!=='string'||typeof d.message!=='string'||typeof d.website!=='string')return json({error:'请求格式错误。'},400);
    const name=d.name.trim()||'匿名访客',message=d.message.trim();
    if(d.website.trim())return json({error:'提交未通过验证。'},400);
    if(name.length>40||!message||message.length>1000)return json({error:'昵称或留言长度不符合要求。'},400);
    const created=new Date().toISOString();
    // Basic duplicate suppression; moderation is mandatory. No visitor IP stored.
    const cutoff=new Date(Date.now()-60000).toISOString();
    const result=await env.DB.prepare('INSERT INTO guestbook(name,message,created_at) SELECT ?,?,? WHERE NOT EXISTS (SELECT 1 FROM guestbook WHERE name=? AND message=? AND created_at>=?)').bind(name,message,created,name,message,cutoff).run();
    if(!result.meta.changes)return json({error:'请勿重复提交相同留言。'},429);
    return json({ok:true},201);
  }catch(e){console.error('Guestbook database failure',e);return json({error:'留言数据库暂不可用，请联系店主。'},503);}
}
