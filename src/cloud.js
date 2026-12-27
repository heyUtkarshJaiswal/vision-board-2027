import {createClient} from '@supabase/supabase-js';
export const db=createClient(SITE_URL,PUBLIC_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
const reply=(status,value={})=>({status,ok:status===200,json:async()=>value});
export async function openAccount(){
 const {data:{session},error}=await db.auth.getSession();
 if(error||!session){location.replace('/');return null}
 const u=session.user;
 const result=await db.from('vision_boards').select('revision,state').eq('user_id',u.id).maybeSingle();
 if(result.error)throw Error('Cannot open your board. Check your connection and Supabase setup.');
 return {id:u.id,email:u.email,name:u.email?.split('@')[0]||'Member',version:result.data?.revision||0,state:result.data?.state||{preset:u.user_metadata?.preset==='classic'?'classic':'custom'}};
}
export async function boardRequest(account,{method,body,headers}){
 const session=(await db.auth.getSession()).data.session;
 if(!session||session.user.id!==account.id)return reply(401);
 if(method==='POST'){
 const {error}=await db.auth.signOut({scope:'local'});return reply(error?503:200)
 }
 const table=()=>db.from('vision_boards');
 if(method==='PUT'){
 const {version,state}=JSON.parse(body);
 const q=version===0?table().insert({user_id:account.id,revision:1,state}):table().update({state,revision:version+1}).eq('user_id',account.id).eq('revision',version);
 const r=await q.select('revision').maybeSingle();
 if(r.status===401)return reply(401);
 if(r.error)return reply(r.error.code==='23505'?409:503);
 return r.data?reply(200,{version:r.data.revision}):reply(409)
 }
 const r=await table().select('revision,state').eq('user_id',account.id).neq('revision',Number(headers['X-Version'])).maybeSingle();
 if(r.error)return reply(r.status===401?401:503);
 return reply(200,r.data?{version:r.data.revision,state:r.data.state}:{version:Number(headers['X-Version'])})
}
