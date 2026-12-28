import './cursor.js';
import {db} from './cloud.js';
const by=id=>document.getElementById(id);
let create=false;
function mode(c){
 create=c;by('register').ariaPressed=String(c);by('login').ariaPressed=String(!c);
 by('setup').hidden=!c;by('password').autocomplete=c?'new-password':'current-password';
 by('enter').textContent=c?'Create my board':'Sign in';by('status').textContent=''
}
by('login').onclick=()=>mode(false);by('register').onclick=()=>mode(true);
async function resume(){
 const {data:{session}}=await db.auth.getSession();
 if(session)location.replace('/board')
}
resume();
document.querySelector('form').onsubmit=async e=>{
 e.preventDefault();by('enter').disabled=true;by('status').textContent='Connecting…';
 try{
 const credentials={email:by('username').value.trim(),password:by('password').value};
 const {data,error}=create?await db.auth.signUp({...credentials,options:{data:{preset:by('preset').value},emailRedirectTo:location.origin+'/'}}):await db.auth.signInWithPassword(credentials);
 if(error){by('status').textContent=error.message;return}
 if(!data.session){by('status').textContent='Check your inbox for a confirmation link, then sign in.';return}
 location.replace('/board')
 }catch{by('status').textContent='Unable to connect. Check your network.'}finally{by('enter').disabled=false}
};
