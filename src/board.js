import './cursor.js';
import {prism} from './prism.js';
import {db,openAccount,boardRequest} from './cloud.js';
document.getElementById('retry').onclick=()=>location.reload();
document.getElementById('leave').onclick=async()=>{await db.auth.signOut({scope:'local'});location.replace('/')};
openAccount().then(account=>{if(account)start(account)}).catch(err=>{
 document.getElementById('connectError').textContent=err.message||'Unable to open the saved board.'
});
function start(account){

const PLAN={name:'',habits:[],goals:[],top:[],week:[],look:'night',cards:['water','gym']};


const $=i=>document.getElementById(i),p2=x=>String(x).padStart(2,'0'),iso=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
const ob=v=>!!v&&typeof v=='object'&&!Array.isArray(v),ar=v=>Array.isArray(v)?v:[],st=v=>typeof v=='string'?v:typeof v=='number'?String(v):'',DK=/^\d{4}-\d\d-\d\d$/;
// every plan and every saved file goes through these, so a missing or wrong piece can't break the page
const cP=p=>({name:st(p.name).replace(/\s+/g,' ').replace(/[\d@:\/].*$/,'').trim().slice(0,24).trim(),look:['night','alpine','desert'].includes(p.look)?p.look:'night',habits:ar(p.habits).slice(0,5).map(st),goals:ar(p.goals).slice(0,4).map(g=>{g=Array.isArray(g)?g:[g];const q=ar(g[1]).slice(0,4).map(st);return[st(g[0]),q.length?q:['Start','Halfway','Almost','Done']]}),top:[0,1,2].map(i=>st(ar(p.top)[i])),week:[0,1,2,3,4,5,6].map(i=>st(ar(p.week)[i]))});
const cS=j=>{if(!ob(j)||!ob(j.days)||!ob(j.week)||!j.goals||typeof j.goals!='object'||!ob(j.plan)||!Array.isArray(j.plan.habits)||!Array.isArray(j.plan.goals))throw 0;
 const o={days:{},goals:{},week:{},plan:cP(j.plan)};for(const k in j.week)if(DK.test(k))o.week[k]=st(j.week[k]);for(let i=0;i<4;i++)if(j.goals[i])o.goals[i]=[0,1,2,3].map(n=>+!!ar(j.goals[i])[n]);
 if(j.annual)o.annual=annualData(j.annual);
 o.titles=annualNames.map((n,i)=>st(j.titles?.[i]).slice(0,42)||n);o.cardsMode=!!j.cardsMode;
 o.dailyHabits=ar(j.dailyHabits).filter(ob).map(h=>({label:st(h.label),start:DK.test(h.start)?h.start:ar(h.dates).filter(k=>DK.test(k)).sort()[0]||tdy(),dates:ar(h.dates).filter(k=>DK.test(k))}));
 for(const k in j.days){const d=j.days[k];if(!DK.test(k)||!ob(d))continue;const h={};if(d.h)for(let i=0;i<5;i++)if(d.h[i])h[i]=1;const e=o.days[k]={h,note:st(d.note),t:ar(d.x).map((_,i)=>+!!ar(d.t)[i]),x:ar(d.x).map(st)};if(d.on)e.on=1;if(typeof d.s=='number')e.s=Math.max(0,Math.min(100,d.s))}cX(j,o);readWidgets(j,o);
if(ob(j.pad))o.pad=cleanPad(j.pad);
else{
 const dates=Object.keys(o.days).sort(),today=iso(new Date()),last=dates.filter(k=>k<=today).pop();
 const pad=cleanPad({x:[],t:[]});pad.x=[];pad.t=[];
 for(const k of dates.filter(k=>k===last||k>today)){
 const d=o.days[k];d.x.forEach((v,i)=>{if(v.trim()&&(k===last||!pad.x.includes(v))){pad.x.push(v);pad.t.push(d.t[i])}})
 }
 for(const v of o.park||[])if(!pad.x.includes(v)){pad.x.push(v);pad.t.push(0)}
 pad.note=dates.filter(k=>o.days[k].note).map(k=>o.days[k].note).join('\n\n');
 o.pad=cleanPad(pad)
}
return o};
let S={days:{},goals:{},week:{}};
const P=()=>S.plan||(S.plan=cP(PLAN));let ED=false,shown=0;
function cleanPad(p){const x=ar(p.x).map(st);if(!x.length)x.push('');return {x,t:x.map((v,i)=>+(!!v.trim()&&!!ar(p.t)[i])),note:st(p.note)}}
const padData=()=>S.pad||(S.pad=cleanPad({}));
const now=()=>new Date(),day=k=>S.days[k]||(S.days[k]={h:{},t:[],x:[]});
const mon=()=>{const d=now();d.setHours(12,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7);return[...Array(7)].map((_,i)=>{const e=new Date(d);e.setDate(d.getDate()+i);return e})};
const hn=()=>0,hd=d=>0,td=d=>d.t.filter((v,i)=>v&&(d.x[i]||'').trim()).length;

const countTasks=d=>d.x.filter(x=>x.trim()).length;
function tasks(root,D){
 const b=$(root);
 function add(){
 
 if(D.x.at(-1)?.trim()||!D.x.length){D.x.push('');D.t[D.x.length-1]=0;save();tasks(root,D)}
 b.querySelector('.t:last-of-type input[type=text]').focus()
 }
 b.replaceChildren(...D.x.map((x,i)=>{
 const r=el('div',{className:'t'+(D.t[i]?' done':'')});
 const cb=el('input',{type:'checkbox',disabled:!x.trim(),checked:!!D.t[i],ariaLabel:'Done: '+x,onchange:()=>{D.t[i]=+cb.checked;r.classList.toggle('done',cb.checked);save();nums();if(cb.checked)burst(cb,12)}});
 const field=el('input',{type:'text',value:x,placeholder:'Add a task…',ariaLabel:'Task '+(i+1),onkeydown:e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();add()}},oninput:()=>{D.x[i]=field.value;cb.ariaLabel='Done: '+field.value;cb.disabled=!field.value.trim();if(!field.value.trim()){D.t[i]=0;cb.checked=false;r.classList.remove('done')}save();nums()}});
 r.append(cb,field,el('button',{className:'del',ariaLabel:'Remove task '+(i+1),onclick:()=>{D.x.splice(i,1);D.t.splice(i,1);if(!D.x.length)D.x.push('');save();tasks(root,D);nums()}},'×'));return r
 }),el('button',{className:'addtask',onclick:add},'+ Add task'))
}
const score=k=>{const d=S.days[k];return score2(k,!d?0:d.s!=null?d.s:Math.round(hn()?100*hd(d)/hn():0))};
let BAD=false,UNW='';
function asNow(){return JSON.stringify(S,(k,v)=>k=='pg'?0:v)}function unOff(){if(UNW&&UNW!=asNow()){UNW='';$('tst').classList.remove('on')}}

$('conflict').oncancel=e=>e.preventDefault();
const apiHeaders={'Content-Type':'application/json','X-Account':account.id};
let revision=account.version,dirty=false,pending=null,collision=false,timer,navAway=false,checking=false;
function statusBoard(text){$('syncState').textContent=text}
function save(){
 rememberWidgets();
 when();unOff();dirty=true;statusBoard('Saving…');clearTimeout(timer);timer=setTimeout(flush,290)
}
async function flush(){
 clearTimeout(timer);
 if(pending){await pending;if(!dirty||collision||BAD)return;return flush()}
 if(!dirty||collision)return;
 dirty=false;BAD=false;
 const state={...S,pg:'day'};
 const body=JSON.stringify({version:revision,state});
 pending=(async()=>{
 try{
 const r=await boardRequest(account,{method:'PUT',headers:apiHeaders,body,keepalive:body.length<35000});
 if(r.status===401||r.status===409){collision=true;dirty=true;conflict(r.status);return}
 if(!r.ok)throw Error('Save unavailable');
 revision=(await r.json()).version;
 statusBoard(dirty?'Saving…':'Synced')
 }catch{dirty=true;BAD=true;statusBoard('Unsaved · Retry');when()}
 })();
 await pending;pending=null;
 if(dirty&&!BAD&&!collision)return flush()
}
function conflict(code){
 statusBoard('Review changes');
 $('conflictText').textContent=code===401?'Your session changed. Download your unsaved copy, then sign in again.':'Another device saved first. Download your edits before loading the newer board. No changes were overwritten.';
 if(!$('conflict').open)$('conflict').showModal()
}
async function checkBoard(){
 if(draft||checking||collision||document.hidden||pending)return;
 if(dirty){await flush();return}
 checking=true;
 try{
 const v=revision,r=await boardRequest(account,{headers:{...apiHeaders,'X-Version':String(v)}});
 if(r.status===401){if(dirty||pending){collision=true;conflict(401)}else location.reload();return}
 if(!r.ok)throw Error();
 const other=await r.json();
 if(dirty||pending||revision!==v)return;
 if(other.version!==revision){
 if(document.querySelector('dialog[open]')||document.activeElement.matches('input,textarea,select')||ED){statusBoard('Update waiting');return}
 const pg=S.pg;S=cS(other.state);S.pg=pg;revision=other.version;draw();toast('Updated from another device')
 }
 statusBoard('Synced')
 }catch{statusBoard('Offline · Retry')}finally{checking=false}
}
setInterval(checkBoard,15000);addEventListener('focus',checkBoard);addEventListener('online',checkBoard);
document.addEventListener('visibilitychange',()=>document.hidden?flush():checkBoard());
addEventListener('pagehide',flush);addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
addEventListener('beforeunload',e=>{if(!navAway&&(dirty||pending)){flush();e.preventDefault();e.returnValue=''}});
$('syncState').onclick=()=>collision?conflict(409):checkBoard();
$('loadCloud').onclick=()=>{navAway=true;location.reload()};
$('downloadLocal').onclick=()=>$('bk').click();
$('signOut').onclick=async()=>{
 await flush();if(dirty||collision){toast('Resolve unsaved edits before signing out.');return}
 try{const r=await boardRequest(account,{method:'POST',headers:apiHeaders,body:'{}'});if(r.ok||r.status===401){navAway=true;location.replace('/')}else throw Error()}catch{toast('Still signed in. Check your connection.')}
};
$('userLabel').textContent='@'+account.name;
$('rs').onclick=()=>$('fl').click();
$('fl').onchange=async e=>{
 const file=e.target.files[0];e.target.value='';if(!file)return;
 const prior=S;
 try{
 const next=cS(JSON.parse(await file.text()));
 if(!confirm('Replace your current board with this backup? Back up any changes first.'))return;
 S=next;draw();save();await flush()
 }catch{S=prior;draw();toast('Unable to load this planner backup.')}
};
function configure(){
 $('person').value=P().name;
 $('firstGoal').value=S.titles[0];$('secondGoal').value=S.titles[1];
 $('cardsMode').checked=!!S.cardsMode;
 $('options').showModal()
}
$('custom').onclick=configure;
$('settingsForm').onsubmit=e=>{
 e.preventDefault();P().name=$('person').value.trim().slice(0,24);
 S.titles=[$('firstGoal').value.trim()||'Goal one',$('secondGoal').value.trim()||'Goal two'];
 S.cardsMode=$('cardsMode').checked;
 const labels=$('starter').value.split(',').map(x=>x.trim().slice(0,80)).filter(Boolean);
 for(const label of labels)if(!S.dailyHabits.some(h=>h.label.toLowerCase()===label.toLowerCase()))S.dailyHabits.push({label,dates:[],start:tdy()});
 $('starter').value='';$('options').close();draw();save()
};
$('phb').onclick=()=>{$('siteUrl').textContent=location.origin;$('phoneGuide').showModal()};
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
function initBoard(){
 const fresh=!!account.state.preset;
 if(!fresh)S=cS(account.state);
 else{
 const classic=account.state.preset==='classic';
 S={days:{},week:{},goals:{},plan:cP(PLAN),titles:classic?annualNames.slice():['Goal one','Goal two'],annual:classic?annualData():[[],[]],dailyHabits:[],cardsMode:!classic};
 }
 draw();$('app').classList.remove('wait');
 if(fresh){save();if(account.state.preset==='custom')configure()}
}
let when=()=>{$('when').textContent=now().toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})+(BAD?'. Not synced. Retry or use Back up.':'')};
const el=(t,a={},...c)=>{const e=document.createElement(t);for(const k in a)k in e?e[k]=a[k]:e.setAttribute(k,a[k]);e.append(...c);return e};
const ip=(v,l,f)=>el('input',{type:'text',className:'e',value:v,ariaLabel:l,oninput:e=>{f(e.target.value);save()}});

const annualNames=['Travel abroad','Get an internship'];
function annualData(raw){
 const defaults=[['Pick a destination and dates','Set a budget and save','Check passport and visa needs','Book travel and accommodation','Take the trip abroad'],['Update my CV and GitHub','Shortlist internship roles','Send applications','Prepare for interviews','Accept an internship offer']];
 return defaults.map((steps,i)=>Array.isArray(raw?.[i])?raw[i].filter(ob).map(q=>({label:st(q.label),done:!!q.done})):steps.map(label=>({label,done:false})))
}
function renderAnnual(){
 S.annual||=annualData();
 S.dailyHabits||=[];
 [...S.annual,S.dailyHabits].forEach((items,i)=>renderList(items,i))
}
function renderList(items,i){
 const daily=i===2,box=$(['abroad','intern','dailyHabits'][i]),title=daily?'Habits':S.titles[i],counter=el('strong',{ariaLive:'polite'}),fill=el('i');
 const checked=q=>daily?q.dates.includes(tdy()):q.done;
 const icon=el('span',{className:'goalIcon',ariaHidden:'true'});
 icon.innerHTML='<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round">'+(i?'<rect x="2" y="7" width="20" height="14" rx="3"/><path d="M8 7V4h8v3M2 12q10 4 20 0M12 12v4"/>':'<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.6" ry="10"/><path d="M2 12h20"/>')+'</svg>';

 if(daily)icon.innerHTML='<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="m7 12 3 3 7-7"/></svg>';
 function update(){const n=items.filter(checked).length,complete=n>0&&n===items.length;counter.textContent=complete?'Complete':n+' / '+items.length;fill.style.width=(items.length?100*n/items.length:0)+'%';box.classList.toggle('achieved',complete)}
 const rows=el('div',{className:'checkRows'}),form=el('form',{className:'newRow'}),entry=el('input',{type:'text',placeholder:daily?'Add a daily habit…':'Add a milestone…',ariaLabel:'New item for '+title,autocomplete:'off'});
 form.append(entry,el('button',{type:'submit',ariaLabel:'Add to '+title},'+ Add'));
 form.onsubmit=e=>{e.preventDefault();const label=entry.value.trim();if(!label){entry.focus();return}items.push(daily?{label,dates:[],start:tdy()}:{label,done:false});save();renderList(items,i);const list=box.querySelector('.checkRows');list.scrollTop=list.scrollHeight;box.querySelector('form input').focus({preventScroll:true})};
 items.forEach((q,j)=>{
 const badge=el('small');
 function streakBadge(){if(!daily||!S.cardsMode||ED)return;let n=0;const z=now();if(!q.dates.includes(tdy()))z.setDate(z.getDate()-1);while(q.dates.includes(iso(z))){n++;z.setDate(z.getDate()-1)}badge.textContent=n+'d streak'}
 streakBadge();
 const cb=el('input',{type:'checkbox',checked:checked(q),ariaLabel:q.label,onchange:()=>{
 if(daily){q.dates=q.dates.filter(k=>k!==tdy());if(cb.checked)q.dates.push(tdy())}else q.done=cb.checked;
 streakBadge();update();save();if(cb.checked&&items.every(checked))burst(counter,22)
 }});
 const remove=el('button',{className:'removeItem',ariaLabel:'Remove '+q.label,title:'Remove item',onclick:()=>{
 const draft=entry.value;items.splice(j,1);save();renderList(items,i);box.querySelector('form input').value=draft;
 toast(daily?'Habit removed':'Milestone removed',()=>{const current=daily?S.dailyHabits:S.annual[i];current.splice(j,0,q);save();renderList(current,i)})
 }},'×');
 const content=ED?ip(q.label,title+' step '+(j+1),v=>{q.label=v;cb.ariaLabel=v;remove.ariaLabel='Remove '+v}):el('span',{},q.label||'Step '+(j+1));
 rows.append(el('div',{className:'goalLine'},el(ED?'div':'label',{},cb,content),...(daily&&S.cardsMode&&!ED?[badge]:[]),remove))
 });
 if(!items.length)rows.append(el('small',{},daily?'Check off each habit daily. Your list resets at midnight.':'Add your first milestone below.'));
 box.classList.toggle('tiles',daily&&S.cardsMode); box.replaceChildren(el('h2',{},icon,title,counter),el('div',{className:'goalMeter'},fill),rows,form);update()
}
function roll(to){const a=shown,t0=performance.now();shown=to;if(matchMedia('(prefers-reduced-motion:reduce)').matches){$('n').textContent=to;return}const f=t=>{const u=Math.min(1,(t-t0)/1000);if(shown!==to)return;$('n').textContent=Math.round(a+(to-a)*(1-Math.pow(1-u,3)));u<1&&requestAnimationFrame(f)};requestAnimationFrame(f);setTimeout(()=>{if(shown===to)$('n').textContent=to},1100)}
function arc(c,v){const L=2*Math.PI*c.r.baseVal.value;c.style.strokeDasharray=L;c.style.strokeDashoffset=L*(1-v);c.style.opacity=v?1:0}
function nums(){const t=iso(now()),D=day(t),s=score(t),left=TR().filter(c=>hitC(D,c)<1).length,h=now().getHours(),nm=P().name?', '+P().name:'';
 roll(s);arc(document.querySelector('.dial .arc'),s/100);window.SUN=s/100;
 $('say').textContent=s==100?'Everything done'+nm+'.':s?(s>=50?'On track'+nm+'. ':'Moving'+nm+'. ')+left+' left today.':(h<12?'Good morning':h<18?'Good afternoon':'Good evening')+nm+'.';
 let k=now(),r=0;if(score(iso(k))<50)k.setDate(k.getDate()-1);while(score(iso(k))>=50){r++;k.setDate(k.getDate()-1)}
 $('st').replaceChildren(...[['To-do',td(padData())+' of '+countTasks(padData())],['Days in a row',r]].map(([a,b])=>el('div',{},a,el('b',{},String(b)))));
 document.querySelectorAll('.d').forEach(e=>{const i=e.querySelector('i'),v=score(e.dataset.k);i.style.height=v+'%';i.parentNode.style.setProperty('--h',v)});
 document.querySelectorAll('#yr i').forEach(e=>{const v=score(e.dataset.k);e.title=e.dataset.k+': '+v;e.style.background=v?`rgba(255,${Math.round(215-v*.45)},${Math.round(160-v*.8)},${.45+v*.0055})`:'';e.style.boxShadow=v>60?'0 0 .6rem rgba(255,160,80,.8)':''})}
function draw(){const t=iso(now()),D=day(t),W=mon();D.on=1;when();
tasks('top',padData());
 renderAnnual();
 document.querySelector('.days').replaceChildren(...W.map((d,i)=>{const k=iso(d),e=el('div',{className:'d'+(k==t?' now':'')},el('span',{className:'dn'},d.toLocaleDateString('en-US',{weekday:'short'})),el('div',{className:'tr'},el('i')),el('textarea',{ariaLabel:'Plan for '+k,value:S.week[k]??P().week[i],oninput:e=>{S.week[k]=e.target.value;save()}}));e.dataset.k=k;return e}));
 const f=new Date(2027,0,1,12),b=t<'2027'?mon()[0]:f,y=$('yr');y.replaceChildren();let c=1,m=-1;for(let d=new Date(b);d.getFullYear()<=2027;d.setDate(d.getDate()+1)){const w=(d.getDay()+6)%7;if(w==0&&+d!=+b)c++;if(d.getMonth()!=m&&(d.getDate()<8||m<0)&&!(m<0&&d.getMonth()==11)){m=d.getMonth();y.append(el('em',{style:'grid-column:'+c},d.toLocaleDateString('en-US',{month:'short'})))}const e=el('i',{style:`grid-area:${w+2}/${c}`});e.dataset.k=iso(d);y.append(e)}
 const n=Math.round((f-new Date(now().setHours(12,0,0,0)))/864e5);$('cd').textContent=n>1?n+' days away':n==1?'Starts tomorrow':(l=>l>1?l+' days left':l==1?'Last day':'Year complete')(Math.round((new Date(2028,0,1,12)-new Date(now().setHours(12,0,0,0)))/864e5));
 $('look').replaceChildren(...['night','alpine','desert'].map(l=>el('button',{ariaPressed:String((P().look||'night')==l),onclick:()=>{P().look=l;save();window.LOOK=l;draw()}},({night:'Prism',alpine:'Jade',desert:'Ruby'})[l])));window.LOOK=P().look||'night';document.body.dataset.look=window.LOOK;nums()}
/* ---------- Today: the page you touch. Everything saves with the rest of the planner. ---------- */
const CALM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const CARDS={water:['Water',16,'L'],gym:['Gym',1,'']};const litres=q=>+(q/4).toFixed(3)+' L';
const isC=v=>typeof v=='string'&&CARDS.hasOwnProperty(v);
const MOOD=['Stormy','Rainy','Cloudy','Brighter','Sunny'],WD=['sun','mon','tue','wed','thu','fri','sat'];
const nz=(v,a,b)=>typeof v=='number'&&isFinite(v)?Math.max(a,Math.min(b,v)):null;
// cleans everything this page saves, the same way the rest of the planner does
function cX(j,o){if(j.me)o.me=1;const id=ar(j.tr).filter((v,i,a)=>isC(v)&&a.indexOf(v)==i).slice(0,3);o.tr=id.length==3?id:null;o.goal={};if(ob(j.goal))for(const k in CARDS){const v=nz(j.goal[k],1,100000);if(v)o.goal[k]=v}if(!j.goal?.litreTarget)o.goal.water=16;o.goal.litreTarget=1;o.mv=st(j.mv).slice(0,40);o.pg=['year','calendar'].includes(j.pg)?j.pg:'day';o.base=st(j.base);o.life={};if(ob(j.life))for(const k in j.life)if(/^\d{4}-\d\d$/.test(k)&&Array.isArray(j.life[k]))o.life[k]=[0,1,2,3,4,5,6,7].map(i=>{const v=nz(j.life[k][i],0,10);return v?Math.max(1,Math.round(v)):0});
 o.park=ar(j.park).map(st).filter(v=>v.trim());const c=j.climb;if(c===undefined)delete o.climb;else o.climb=ob(c)&&st(c.n)&&nz(c.days,1,366)?{n:st(c.n).slice(0,40),days:Math.round(nz(c.days,1,366)),done:ar(c.done).filter(d=>DK.test(d))}:null;o.peaks=ar(j.peaks).filter(p=>ob(p)&&st(p.n)).map(p=>({n:st(p.n),days:nz(p.days,1,366)||1,on:st(p.on)}));
 for(const k in o.days){const d=j.days[k],e=o.days[k];if(Array.isArray(d.tracked))e.tracked=d.tracked.filter(x=>typeof x==='string'&&/^(water|gym|m[0-9a-f-]{36})$/.test(x));if(Number.isFinite(d.waterGoal))e.waterGoal=d.waterGoal;if(splits.includes(d.split))e.split=d.split;if(pressDay(e.split)&&Array.isArray(d.press)&&d.press.length===3&&d.press.every(p=>Array.isArray(p)&&Number.isInteger(p[0])&&p[0]>0&&Number.isFinite(p[1])&&p[1]>0))e.press=d.press;if(d.workout)e.workout=st(d.workout);if(ob(d.v)){e.v={};for(const c in CARDS){const v=nz(d.v[c],0,100000);if(v!=null)e.v[c]=v}}if(Array.isArray(d.p))e.p=d.p.map(st);if(Array.isArray(d.c))e.c=d.c.filter(isC).slice(0,3);if(d.o||d.on&&d.c===undefined&&k==iso(new Date()))e.o=1}}
const TR=()=>['water','gym'];
const gl=c=>(S.goal||(S.goal={litreTarget:1}))[c]||CARDS[c][1],val=(d,c)=>d&&d.v&&d.v[c]!=null?d.v[c]:null,tdy=()=>iso(now()),CL=()=>S.climb===undefined?(S.climb=Array.isArray(PLAN.climb)&&PLAN.climb[0]?{n:st(PLAN.climb[0]),days:Math.max(1,+PLAN.climb[1]||30),done:[]}:null):S.climb;
const hitC=(d,c)=>Math.min(1,(val(d,c)||0)/(c==='water'?(d.waterGoal||gl(c)):1));
// The day you move over from the first planner (o) counts the better of the 2 scores, so moving never breaks a streak.
function score2(k,old){
 if((S.off?.length||S.metrics?.length)&&k===tdy()){
 const parts=dailyParts();return parts.length?Math.round(100*parts.reduce((n,p)=>n+p[1],0)/parts.length):0
 }
 const d=S.days[k];
 if(d?.tracked && k!==tdy() && d.s==null){
  const hits=d.tracked.map(id=>{
   if(id==='water'||id==='gym')return hitC(d,id);
   const entry=metrics().find(m=>m.id===id)?.logs[k];
   return entry?Math.min(1,entry.value/entry.target):0
  });
  return hits.length?Math.round(100*hits.reduce((a,b)=>a+b,0)/hits.length):0
 }
 if(!d||d.s!=null||!d.c?.length)return old;
const cards=d.c.reduce((a,c)=>a+hitC(d,c),0)/d.c.length;
return Math.round(100*cards)}
// a new goal or a new habit counts from today. The days before keep the score they had.
function keepS(){const t=tdy();for(const k in S.days)if(k<t&&S.days[k].s==null)S.days[k].s=score(k)}
let pT;const put=(c,v,lazy)=>{const d=day(tdy());(d.v||(d.v={}))[c]=v;if(lazy){if(!pT)pT=setTimeout(()=>{pT=0;save();nums()},260);return}clearTimeout(pT);pT=0;save();nums()};
// touch: a tap, or a finger that moves sideways. Up and down is the page scrolling, and that changes nothing.
function swipe(G,e,go,end){const x=e.clientX,y=e.clientY;let on=0,off=0;G.onpointermove=q=>{if(off)return;const a=Math.abs(q.clientX-x),b=Math.abs(q.clientY-y);if(!on){if(b>10&&b>a){off=1;return}if(a<8)return;on=1;G.setPointerCapture(q.pointerId)}go(q)};G.onpointerup=q=>{if(!off)go(q);G.onpointermove=G.onpointerup=G.onpointercancel=null;if(!off&&end)end()};G.onpointercancel=()=>{G.onpointermove=G.onpointerup=G.onpointercancel=null;if(on&&end)end()}}
function burst(e,n=22){if(document.body.classList.contains("quietV"))return;if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;for(let i=0;i<n;i++){const s=el('i',{className:'spk'});s.style.left=x+'px';s.style.top=y+'px';document.body.append(s);const a=Math.random()*6.28,q=60+Math.random()*110;s.animate([{transform:'none',opacity:1},{transform:`translate(${Math.cos(a)*q}px,${Math.sin(a)*q-40}px) scale(.2)`,opacity:0}],{duration:700+Math.random()*500,easing:'cubic-bezier(.1,.7,.3,1)'}).onfinish=()=>s.remove()}}
let tT,tN=0;function toast(m,undo,w){const t=$('tst'),n=++tN;UNW='';if(undo&&(!w||w=='Undo'))setTimeout(()=>{if(n==tN)UNW=asNow()},0);t.replaceChildren(m,...(undo?[el('button',{onclick:()=>{undo();t.classList.remove('on')}},w||'Undo')]:[]));t.classList.add('on');clearTimeout(tT);tT=setTimeout(()=>t.classList.remove('on'),undo?Math.max(8000,m.length*110):Math.max(2800,m.length*95))}
document.body.append(el('div',{id:'tst',role:'status'}));
/* a card's name is a menu: swap the card or change its goal */
function menu(b,i){document.querySelectorAll('.menu:not(#mo)').forEach(m=>m.remove());const c=TR()[i],m=el('div',{className:'menu'},...Object.keys(CARDS).filter(k=>!TR().includes(k)).map(k=>el('button',{onclick:()=>{TR()[i]=k;day(tdy()).c=TR().slice();m.remove();save();draw()}},'Show '+CARDS[k][0])));
 if(CARDS[c][1]>1){const n=el('span'),up=q=>{if(q){keepS();for(const [k,d] of Object.entries(S.days))if(k<tdy()&&d.v?.water&&!d.waterGoal)d.waterGoal=gl(c)}S.goal[c]=Math.max(1,gl(c)+q*(c=='read'||c=='save'?5:1));if(c=='sleep')S.goal[c]=Math.min(10,S.goal[c]);if(c=='water')S.goal[c]=Math.min(100000,S.goal[c]);day(tdy()).waterGoal=gl('water');n.textContent='Goal '+(c=='water'?litres(gl(c)):gl(c));save();card(i);nums()};up(0);m.append(el('div',{},n,el('span',{},el('button',{ariaLabel:'Lower goal',onclick:()=>up(-1)},'\u2212'),' ',el('button',{ariaLabel:'Raise goal',onclick:()=>up(1)},'+'))))}
 pop(m,$('c'+i).querySelector('h2 button'))}
function pop(m,b){document.body.append(m);const r=b.getBoundingClientRect();m.style.left=Math.max(8,Math.min(innerWidth-m.offsetWidth-8,r.left))+'px';m.style.top=Math.max(8,Math.min(innerHeight-m.offsetHeight-8,r.bottom+8))+'px';m.querySelector('button').focus();const off=e=>{if(e.type=='keydown'?e.key=='Escape':!m.contains(e.target)&&e.target!=b){m.remove();removeEventListener('pointerdown',off,true);removeEventListener('keydown',off)}};addEventListener('pointerdown',off,true);addEventListener('keydown',off)}
const icon=(i)=>`<svg viewBox="0 0 48 48" aria-hidden="true">${i>=3?`<circle cx="${i==4?24:31}" cy="${i==4?24:17}" r="${i==4?10:8}" fill="#ffc46b"/>`+(i==4?[...Array(8)].map((_,a)=>`<path d="M24 5v5" stroke="#ffc46b" stroke-width="3.4" stroke-linecap="round" transform="rotate(${a*45} 24 24)"/>`).join(''):''):''}${i<4?`<path d="M14 36a8 8 0 0 1-.6-16A11 11 0 0 1 34 18.500a8.800 8.800 0 0 1 .6 17.500z" fill="${['#7e8bb8','#b9c6ea','#e8eeff','#fff'][i]}"/>`:''}${i==1?'<path d="M17 39l-2 5M25 39l-2 5M33 39l-2 5" stroke="#6fc3ff" stroke-width="3" stroke-linecap="round"/>':i==0?'<path d="M26 31l-6 8h5l-3 7 9-10h-5l3-5z" fill="#ffd266"/>':''}</svg>`;
const TRK='M4 74C40 70 60 48 92 52S140 26 176 18';
function makeBottle(pad,initial,goal,add){
 const canvas=el('canvas',{className:'flask',role:'button',tabIndex:0,ariaLabel:'Water bottle. Tap to log 0.25 litres, drag to spin or shake. Press Space to shake or Enter to log.'});
 const hint=el('span',{className:'flaskHint'},'Tap +0.25 L · Drag or shake');
 pad.append(canvas,hint);
 const c=canvas.getContext('2d'),sin=Math.sin,cos=Math.cos,clip=(n,v)=>Math.max(-v,Math.min(v,n)),tau=Math.PI*2;
 let splashAt=0;let yaw=.4,angle=0,spin=0,roll=0,tilt=0,wave=0,energy=0,held=null,move=false,dx=0,dy=0,x=0,y=0,vx=0,vy=0,fill=Math.min(1,initial/goal),target=fill,prev=0,t=0,frame,until=0;
 const shell=new Path2D('M-24 -83 L-24 -72 C-24 -62 -44 -64 -44 -45 L-44 83 Q-44 98 -29 98 L29 98 Q44 98 44 83 L44 -45 C44 -64 24 -62 24 -72 L24 -83 Z');
 function grad(x1,y1,x2,y2,stops){const g=c.createLinearGradient(x1,y1,x2,y2);stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g}
 function rect(x,y,w,h,r,color){c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
 function line(x,y,u,v,color,width=1){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=color;c.lineWidth=width;c.stroke()}
 const metal=['#50351f','#ffe7ac','#dbad64','#b67b37','#ffdc82','#805433','#fff1bc','#6d4227'];
 const bubbles=Array.from({length:52},()=>[Math.random()*82-41,Math.random(),Math.random()*6,Math.random()*1.85+.65]);
 function paint(){
 const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
 const ratio=Math.min(2.4,devicePixelRatio||1.5);
 if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)}
 c.resetTransform();c.clearRect(0,0,canvas.width,canvas.height);
 const scale=Math.min(canvas.width/280,canvas.height/244);
 c.translate(canvas.width/2,canvas.height/2);c.scale(scale,scale);
 const glow=c.createRadialGradient(x,y,8,x,y,120);glow.addColorStop(0,'rgba(58,228,239,'+(.12+energy*.28)+')');glow.addColorStop(1,'transparent');c.fillStyle=glow;c.fillRect(-150,-140,300,280);
 c.save();c.translate(x,y+sin(t*2)*2);c.rotate(angle);
 c.fillStyle=grad(-44,0,44,0,['#97f9ff85','#24839966','#1235468a','#0c253b99','#6dfaea77']);c.fill(shell);
 c.save();c.clip(shell);
 const a=angle+tilt,amp=1.3+energy*8;
 c.save();c.rotate(-a);
 // Project the liquid volume onto the direction of gravity as the bottle tilts.
 const A=44*Math.abs(sin(a)),B=81*Math.abs(cos(a)),wide=Math.max(A,B),narrow=Math.min(A,B),fraction=Math.min(fill,1-fill);
 const edge=fraction<narrow/(2*wide)?wide+narrow-Math.sqrt(8*wide*narrow*fraction):wide*(1-2*fraction);
 const level=(fill>.5?-edge:edge)+15*cos(a);
 if(fill>.0001){
 for(let j=0;j<2;j++){
 c.beginPath();for(let u=-145;u<=145;u+=3)c.lineTo(u,level+amp*sin(u*.069+t*(3+j)+j*3)+j*3);
 c.strokeStyle='#abffff';c.lineWidth=1.4;c.stroke();c.lineTo(145,155);c.lineTo(-145,155);c.closePath();
 c.fillStyle=j?grad(0,level,0,110,['#5df7f3','#0caacb','#2253ae']):'#6af7f6ad';c.fill()
 }
 c.clip();c.strokeStyle='#d1ffffb0';c.lineWidth=.85;
 for(const [u,b,p,r] of bubbles){const sy=111-((b*225+t*(9+r*5+energy*8))%225);c.beginPath();c.arc(u+sin(p+t*3)*4,sy,r*(.6+energy),0,tau);c.stroke()}
 }
 c.restore();
 for(let j=0;j<2;j++){
 const z=yaw+j*Math.PI;if(cos(z)<=0)continue;
 c.save();c.translate(42*sin(z),15);c.scale(cos(z),1);
 c.strokeStyle='#ffe9a9';c.lineWidth=1.5;c.beginPath();c.moveTo(0,-22);c.lineTo(16,0);c.lineTo(0,22);c.lineTo(-16,0);c.closePath();c.stroke();
 c.fillStyle='#ffda7f';c.fill(new Path2D('M0 -13L8 0L0 13L-8 0Z'));c.restore()
 }
 for(const side of [-1,1]){const z=yaw+side*1.13;if(cos(z)>0)for(let j=0;j<11;j++){const u=43*sin(z);line(u,-42+j*12,u-side*(j%5?6:14)*cos(z),-42+j*12,'#edffffae',1.4)}}
 c.fillStyle=grad(-44,0,44,0,['#06132e80','#ffffff55','#ffffff09','#ffffff00','#ffffff00','#03102f50','#aaffff45']);c.fillRect(-46,-86,92,190);
 rect(-35,-45,4,122,2,'#fff6');rect(36,-41,2,114,1,'#aff9');
 c.restore();c.strokeStyle='#d7fcfcd9';c.lineWidth=1.3;c.stroke(shell);
 rect(-42,84,84,13,6,grad(-42,0,42,0,['#131421','#5c5361','#1c2232','#111823','#514b50']));rect(-42,85,84,3,1,grad(-42,0,42,0,metal));
 rect(-28,-102,56,23,5,grad(-28,0,28,0,metal));rect(-28,-98,56,14,2,grad(-28,0,28,0,['#131420','#57404a','#191726','#0d1224','#403b49']));
 for(let j=0;j<36;j++){const z=yaw+j*tau/36;if(cos(z)>0){const u=27*sin(z);line(u,-97,u,-85,'#ffebba66',.9)}}
 rect(-25,-77,50,5,2,grad(-25,0,25,0,metal));c.restore()
 }
 const quiet=()=>document.body.classList.contains('quietV');
 function run(stamp){
 frame=0;if(!canvas.isConnected)return;
 const dt=Math.min(.04,(stamp-prev)/1000)||.016;prev=stamp;
 if(canvas.offsetWidth){
 if(!quiet()){t+=dt;yaw+=dt*(.46+spin);spin*=Math.exp(-2.4*dt)}
 if(!held){dx=dy=0;roll+=(-32*Math.atan2(sin(angle),cos(angle))-5.4*roll)*dt;angle+=roll*dt}
 vx+=((dx-x)*185-vx*19)*dt;vy+=((dy-y)*185-vy*19)*dt;x+=vx*dt;y+=vy*dt;
 wave+=(-55*tilt-4.6*wave)*dt;tilt=clip(tilt+wave*dt,1);energy*=Math.exp(-1.8*dt);
 fill+=(target-fill)*(1-Math.exp(-6*dt));
 if(quiet()&&!held){x=y=angle=tilt=energy=roll=wave=vx=vy=spin=0;fill=target}
 paint()
 }
 if(canvas.offsetWidth&&(!quiet()||held||stamp<until))frame=requestAnimationFrame(run)
 }
 function wake(){if(!frame)frame=requestAnimationFrame(run)}
 const observer=new ResizeObserver(()=>{if(!canvas.isConnected)observer.disconnect();else wake()});observer.observe(canvas);
 function kick(){window.visionFX?.('shake');if(quiet())return;energy=1;wave=6;spin=12;roll=4;wake()}
 canvas.onpointerdown=e=>{
 if(held||e.button!==0)return;canvas.setPointerCapture(e.pointerId);held={id:e.pointerId,x:e.clientX,y:e.clientY,last:e.clientX,time:e.timeStamp};move=false;roll=0;canvas.classList.add('grabbing');wake()
 };
 canvas.onpointermove=e=>{
 if(!held||held.id!==e.pointerId)return;
 const q=e.clientX-held.x,b=e.clientY-held.y;if(!move&&Math.hypot(q,b)<5)return;move=true;
 const speed=clip((e.clientX-held.last)/Math.max(9,e.timeStamp-held.time),3);
 dx=clip(q*.26,24);dy=clip(b*.27,14);angle=clip(q*.012,1.36);yaw+=(e.clientX-held.last)*.022;roll=speed*5;spin=speed*6;
 if(Math.abs(speed)>1.1&&e.timeStamp-splashAt>240){window.visionFX?.("shake");splashAt=e.timeStamp}wave=clip(wave+speed*2,9);energy=Math.min(1,energy+Math.abs(speed)*.24+Math.abs(b)*.004);
 held.last=e.clientX;held.time=e.timeStamp
 };
 function release(e){if(!held||e.pointerId!==held.id)return;
 if(e.timeStamp-held.time>95)roll=spin=0;
 const tap=!move&&Math.hypot(e.clientX-held.x,e.clientY-held.y)<5&&e.type==='pointerup';held=null;canvas.classList.remove('grabbing');if(tap)add();wake()}
 canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=release;
 canvas.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)e.key==='Enter'?add():kick()}};
 canvas.onclick=e=>{if(e.detail===0&&!e.pointerType)add()};
 canvas.syncMotion=wake;wake();
 return {canvas,update(n){target=Math.min(1,n/goal);if(!quiet()){wave=3;energy=.85;spin=5;vy=-90}wake()}}
}
function card(i){const c=TR()[i],s=$('c'+i),D=day(tdy()),g=gl(c),v=val(D,c),hb=c=='gym'?CARDS[c][0]:el('button',{onclick:e=>menu(e.currentTarget,i),ariaLabel:CARDS[c][0]+'. Change goal'},CARDS[c][0]),hs=el('span'),pad=el('div',{className:'pad'}),ctl=el('div',{className:'ctl'});s.dataset.c=c;s.replaceChildren(el('h2',{},hb,hs),pad);
 if(c==='water'){
 let n=v||0;
 const bottle=makeBottle(pad,n,g,()=>set(n+1));
 const lt=el('button',{className:'less',ariaLabel:'Subtract 0.25 L',onclick:()=>set(n-1)},'−');
 function show(){hs.textContent=`${+(n/4).toFixed(3)} / ${litres(g)}`;lt.disabled=!n}
 function set(m){m=Math.max(0,+m.toFixed(3));if(m===n)return;const reached=m>=g&&n<g;window.visionFX?.(m>n?'water':'click');n=m;show();bottle.update(n);put('water',n);if(reached)burst(bottle.canvas,34)}
 ctl.append(lt,el('button',{onclick:()=>set(n+1)},'+ 0.25 L'));s.append(ctl);show()}
 else gym(s,pad,hs)}
const splits=['Chest Shoulder','Back Abs','Arms','Legs Abs','Push','Pull','Rest'],pressDay=t=>t===splits[0]||t==='Push';
function gym(s,pad,hs){
 const date=el('input',{type:'date',max:tdy(),value:tdy(),ariaLabel:'Workout date'});
 const choices=el('div',{className:'splits'}),summary=el('div',{className:'gymSummary'}),edit=el('button',{className:'big2'});let key=tdy();
 pad.classList.add('gymPad');pad.append(date,choices,summary);s.append(edit);
 function refresh(){
 const d=S.days[key]||{},logged=!!d.v?.gym;
 let n=0;for(let i=0;i<7;i++){const t=now();t.setDate(t.getDate()-i);const z=S.days[iso(t)];if(z?.v?.gym&&z.split!=='Rest')n++}
 hs.textContent=n+' / 7 days';hs.title='Training days in the past week';
 choices.replaceChildren(...splits.map((t,j)=>el('button',{style:'--j:'+j,ariaPressed:String(logged&&d.split===t),onclick:()=>openLog(t)},t)));
 summary.textContent=logged?(d.press?.length===3?d.press.map(([r,w])=>w+' kg × '+r).join(' · '):(d.split||'Session')+' logged'):'Choose a workout';
 summary.title='Weight per dumbbell in kg × reps';
 edit.textContent=logged?'Edit log':'Workout notes';edit.onclick=()=>openLog(d.split||'')
 }
 function openLog(type){
 const k=key,d=S.days[k]||{},dialog=$('session'),form=$('entry');
 const body=$('rows'),sets=pressDay(type);
 $('logTitle').textContent=type||'Workout notes';$('logDate').textContent=k;
 $('lift').hidden=!sets;body.replaceChildren();
 if(sets)for(let i=0;i<3;i++){
 const row=el('div',{className:'setRow'},el('strong',{},'Set '+(i+1)));
 for(let j=0;j<2;j++)row.append(el('input',{type:'number',required:true,min:j?'.01':'1',step:j?'.01':'1',inputMode:j?'decimal':'numeric',ariaLabel:'Set '+(i+1)+(j?' kg per dumbbell':' reps'),value:d.press?.[i]?.[j]??''}));
 body.append(row)}
 $('remarks').value=d.workout||'';$('commit').textContent=type?(type==='Rest'?'Log rest day':'Save workout'):'Save notes';
 $('removeLog').hidden=!d.v?.gym;
 function commit(clear){
 const z=day(k);z.v||={};z.workout=$('remarks').value;z.c=TR().slice();delete z.s;
 if(clear){delete z.v.gym;delete z.press;delete z.split}
 else if(type){z.v.gym=1;z.split=type;if(sets)z.press=Array.from(body.children,row=>Array.from(row.querySelectorAll('input'),i=>i.valueAsNumber));else delete z.press}
 save();dialog.close();refresh();nums();if(!clear&&type)burst(edit,8)
 }
 $('removeLog').onclick=()=>{if(confirm('Remove this workout and its sets? Notes will stay.'))commit(true)};
 form.onsubmit=e=>{e.preventDefault();commit(false)};dialog.showModal()
 }
 date.onchange=()=>{if(!date.value||!date.validity.valid){date.value=key;return}key=date.value;refresh()};refresh()
}
function report(){
 const dates=Object.keys(S.days).sort().filter(k=>{const d=S.days[k];return d.v?.gym&&pressDay(d.split)&&d.press?.length===3});
 const est=$('metric').value==='estimate',chart=$('chart'),note=$('trend');
 const pts=dates.map(k=>{
 const score=([r,w])=>est&&r>1?w*(1+r/30):w;
 const best=S.days[k].press.slice().sort((a,b)=>score(b)-score(a)||b[0]-a[0])[0];
 return {k,v:score(best),best,t:Date.parse(k)}
 });
 chart.replaceChildren();$('formula').textContent=est?'Best estimated 1-rep max per dumbbell. Epley estimate = kg × (1 + reps / 30). Higher reps are less reliable.':'Heaviest dumbbell used per session · kg per hand';
 if(!pts.length){note.textContent='Incline dumbbell press';chart.textContent='Log three sets on Push or Chest Shoulder to start your graph.';return}
 const last=pts.at(-1),first=pts[0],diff=last.v-first.v,fmt=n=>+n.toFixed(2),label=p=>p.k.slice(8)+' '+new Date(p.t).toLocaleString('en',{month:'short',year:'2-digit',timeZone:'UTC'});
 note.textContent=fmt(last.v)+' kg  ·  '+(pts.length===1?'First session':(diff>0?'+':'')+fmt(diff)+' kg since '+label(first))+'  ·  '+last.best[1]+' kg × '+last.best[0]+' reps';
 const vals=pts.map(p=>p.v),lo=Math.max(0,Math.floor(Math.min(...vals)-1)),hi=Math.ceil(Math.max(...vals)+1);
 const x=p=>pts.length===1?240:55+370*(p.t-first.t)/(last.t-first.t),y=p=>104-90*(p.v-lo)/(hi-lo);
 let svg='<svg viewBox="0 0 470 132" role="img" aria-label="Incline dumbbell press progress in kilograms">';
 for(let i=0;i<3;i++){const yy=14+i*45;svg+='<path stroke="white" opacity=".25" d="M48 '+yy+'H440"/><text x="43" y="'+(yy+5)+'" text-anchor="end">'+fmt(hi-(hi-lo)*i/2)+'</text>'}
 svg+='<polyline fill="none" stroke="#efd187" stroke-width="3" points="'+pts.map(p=>x(p)+','+y(p)).join(' ')+'"/>';
 for(const p of pts)svg+='<circle cx="'+x(p)+'" cy="'+y(p)+'" r="4" fill="white"><title>'+p.k+' · '+fmt(p.v)+' kg · '+p.best[1]+' kg × '+p.best[0]+'</title></circle>';
 for(const p of new Set([first,last]))svg+='<text text-anchor="middle" x="'+x(p)+'" y="127">'+label(p)+'</text>';
 chart.innerHTML=svg+'</svg>';
}
$('swap').onclick=()=>{const view=$('progressPanel').hidden;$('progressPanel').hidden=!view;$('top').hidden=view;$('panelTitle').textContent=view?'Incline dumbbell press':'To-do';$('swap').textContent=view?'To-do':'Strength';if(view)report()};
$('metric').onchange=report;
function lists(){const D=padData();
tasks('dt',D);const paper=$('paper');paper.value=D.note;paper.oninput=()=>{D.note=paper.value;save()};
}
let quiet=false;function mir(){quiet=true;draw();quiet=false}
$('any').onkeydown=e=>{if(e.key!=='Enter'||e.isComposing)return;const v=e.target.value.trim();if(!v)return;const D=padData();let i=D.x.length;if(!D.x.at(-1).trim())i--;D.x[i]=v;D.t[i]=0;e.target.value='';save();tasks('dt',D);$('dt').scrollTop=$('dt').scrollHeight;nums()};
/* what your good days have in common. It compares your list, not the score, so a card can't count itself. */
function why(){return ''}
function stoneSummary(){
const d=day(tdy()),open=$('mind').ariaExpanded==='true';
$('why').textContent=open?'Water  ·  '+litres(val(d,'water')||0)+' / '+litres(gl('water'))+'  ·  '+Math.round(50*hitC(d,'water'))+' pts\nGym  ·  '+(d.split||'No log')+'  ·  '+(val(d,'gym')?50:0)+' pts':(score(tdy())===100?'Fully charged. Daily goals complete.':'Track your water intake and gym sessions each day.');
if(S.off?.length||activeMetrics().length){
 const parts=dailyParts();
 $('why').textContent=!parts.length?'Add daily trackers in Settings.':open?parts.map(([name,f])=>name+' · '+Math.round(100*f)+'%').join('\n'):parts.filter(p=>p[1]>=1).length+' of '+parts.length+' daily targets reached';
 }
 $('mind').ariaLabel='Mind Stone, '+score(tdy())+' percent. '+(open?'Hide':'Show')+' score breakdown';
}
$('mind').onclick=()=>{const b=$('mind');b.ariaExpanded=String(b.ariaExpanded!=='true');stoneSummary();if(!document.body.classList.contains('quietV')){burst(b,15);b.animate([{scale:1},{scale:1.15},{scale:1}],{duration:500})}};
function dayNums(){const t=tdy(),D=day(t);D.c=TR().slice();const s=score(t),n=$('dn'),a=+n.dataset.v||0,h=now().getHours(),nm=P().name?', '+P().name:'';const rv=v=>$('app').style.setProperty('--v',v.toFixed(2));n.dataset.v=s;n.parentNode.classList.toggle('big3',s>99);if(a!=s&&!CALM){const t0=performance.now(),f=q=>{if(+n.dataset.v!=s)return;const u=Math.max(0,Math.min(1,(q-t0)/1100)),v=a+(s-a)*(1-Math.pow(1-u,3));n.textContent=Math.round(v);rv(v);u<1&&requestAnimationFrame(f)};requestAnimationFrame(f);setTimeout(()=>{if(+n.dataset.v==s){n.textContent=s;rv(s)}},1250)}else{n.textContent=s;rv(s)}arc(document.querySelector('#dsc .arc'),s/100);$('app').style.setProperty('--sun',s/100);
const left=dailyParts().filter(p=>p[1]<1).length;
 $('say').textContent=s==100?'Everything done'+nm+'.':s?(s>=50?'On track'+nm+'. ':'Moving'+nm+'. ')+left+' left today.':(h<12?'Good morning':h<18?'Good afternoon':'Good evening')+nm+'.';
 let k=now(),r=0;if(score(iso(k))<50)k.setDate(k.getDate()-1);while(score(iso(k))>=50){r++;k.setDate(k.getDate()-1)}
 stoneSummary();
 $('dst').replaceChildren(el('div',{},el('b',{},String(r)),r==1?'day in a row':'days in a row'));fit()}
when=(f=>()=>{f();const t=tdy(),n=(S.week[t]??P().week[(now().getDay()+6)%7]??'').trim();if(n&&!BAD)$('when').append(el('b',{},n))})(when);
function fit(){const n=$('say').textContent.length;$('say').className=n>36?'xs':n>25?'sm':''}
const monthNames='January February March April May June July August September October November December'.split(' ');
function monthKeys(y,m){return Array.from({length:new Date(y,m+1,0).getDate()},(_,i)=>iso(new Date(y,m,i+1,12)))}
function activeStart(h){return h.start||[...h.dates].sort()[0]||tdy()}
function habitStats(h,y){
 const start=activeStart(h),done=new Set(h.dates),today=tdy();let streak=0,best=0,n=0,total=0;
 const months=monthNames.map((name,m)=>{
 let count=0,days=0;
 for(const k of monthKeys(y,m)){
 if(k<start||k>today)continue;
 if(done.has(k)){count++;streak++;best=Math.max(best,streak)}
 else if(k===today)continue;else streak=0;
 days++
 }
 n+=count;total+=days;return {count,days,name}
 });
 return {months,n,total,best,streak:y===now().getFullYear()?streak:0}
}
let habitYear=2027;
function reportHabits(){
 const box=$('habitReport'),habits=S.dailyHabits||[];
 $('habitYear').textContent=habitYear;
 box.replaceChildren();
 if(!habits.length){box.append(el('p',{},'Add a habit on Today to start tracking streaks.'));return}
 for(const [index,h] of habits.entries()){
 const {months,n,total,best,streak}=habitStats(h,habitYear);
 const btn=el('button',{className:'habitCard',title:'View calendar for '+h.label,onclick:()=>{
 filterKey='h'+index;calYear=habitYear;overview=true;S.pg='calendar';save();draw();scrollTo(0,0)
 }},el('div',{className:'habitHead'},el('b',{},h.label),el('strong',{},total?Math.round(n*100/total)+'%':'—')),
 el('div',{className:'habitStats'},n+' / '+total+' days · Current streak '+streak+' · Best '+best),
 el('div',{className:'monthStrip'},...months.map(({count,days,name})=>el('span',{title:name+' · '+count+' of '+days,style:'--ratio:'+(days?100*count/days:0)+'%'},name[0]))));
 box.append(btn)
 }
 box.append(el('small',{},'Select a habit for its calendar. Streaks are measured in days within the selected year. An unfinished today is excluded.'))
}
$('habitPrev').onclick=()=>{habitYear--;reportHabits()};$('habitNext').onclick=()=>{habitYear++;reportHabits()};
$('weekSwitch').onclick=()=>{
 const w=$('wk'),week=w.classList.toggle('showWeek');
 $('weekSwitch').textContent=week?'Habits':'This week';$('wkLabel').textContent=week?'This week':'Habit tracker';$('yearNav').hidden=week;$('habitReport').hidden=week
};
let filterKey='gym',calYear=now().getFullYear(),calMonth=now().getMonth(),overview=false;
function editDate(k){
 if(k>tdy()||!DK.test(k))return;
 const d=S.days[k]||{},modal=$('dayEditor'),form=$('dayForm'),pick=$('pastSplit'),volume=$('pastWater'),rows=$('pastRows');
 $('pastTitle').textContent=new Date(k+'T12:00:00').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'long',year:'numeric'});
 const target=d.waterGoal||gl('water');
 $('pastTarget').textContent='Goal '+litres(target);
 volume.value=+((d.v?.water||0)/4).toFixed(3);
 pick.replaceChildren(el('option',{value:''},'No workout logged'),...splits.map(v=>el('option',{value:v},v)));
 pick.value=d.v?.gym?d.split||'':'';
 $('pastNotes').value=d.workout||'';
 rows.replaceChildren();
 for(let i=0;i<3;i++){
 const r=el('div',{className:'setRow'},el('b',{},'Set '+(i+1)));
 for(let j=0;j<2;j++)r.append(el('input',{type:'number',min:j?'0.01':'1',step:j?'0.01':'1',required:true,inputMode:j?'decimal':'numeric',ariaLabel:'Set '+(i+1)+(j?' kg per dumbbell':' reps'),value:d.press?.[i]?.[j]??''}));
 rows.append(r)
 }
 pick.onchange=()=>{const show=pressDay(pick.value);$('pastLift').hidden=!show;rows.querySelectorAll('input').forEach(field=>field.disabled=!show)};
 pick.onchange();
 const habits=S.dailyHabits||[],fields=habits.map(h=>el('input',{type:'checkbox',checked:h.dates.includes(k)}));
 $('pastHabits').replaceChildren(...habits.map((h,i)=>el('label',{},fields[i],el('span',{},h.label))));
 if(!fields.length)$('pastHabits').textContent='Add your first habit on Today.';
 $('earlyNote').hidden=!habits.some(h=>k<activeStart(h));
 form.querySelectorAll('.pastMetric').forEach(x=>x.remove());
 const extras=metrics().filter(m=>!m.hidden||m.id===filterKey).map(m=>{
 const f=field(m.name+' ('+m.unit+')',m.logs[k]?.value??0);
 f.node.className='pastMetric';$('pastHabits').before(f.node);return [m,f.input]
 });
 $('pastCancel').onclick=()=>modal.close();
 form.onsubmit=e=>{
 e.preventDefault();
 for(const [m,input] of extras){
 if(input.valueAsNumber||m.logs[k]){
 const entry=day(k);entry.tracked||=['water','gym'];if(!entry.tracked.includes(m.id))entry.tracked.push(m.id);
 m.logs[k]={value:input.valueAsNumber,target:m.logs[k]?.target||m.target};if(k<m.start)m.start=k
 }}
 const z=day(k);z.v||={};z.waterGoal=target;z.v.water=+(volume.valueAsNumber*4).toFixed(3);z.workout=$('pastNotes').value;
 z.c=TR().slice();delete z.s;
 if(pick.value){z.split=pick.value;z.v.gym=1}else{delete z.split;delete z.v.gym}
 if(pressDay(pick.value))z.press=Array.from(rows.children,r=>Array.from(r.querySelectorAll('input'),x=>x.valueAsNumber));else delete z.press;
 habits.forEach((h,i)=>{
 h.dates=h.dates.filter(v=>v!==k);
 if(fields[i].checked){h.dates.push(k);if(k<activeStart(h))h.start=k}
 });
 save();modal.close();
 const pos=$('calGrid').scrollTop,scroll=scrollY;
 draw();$('calGrid').scrollTop=pos;window.scrollTo(0,scroll);
 toast(BAD?'Changes are only available in this tab.':'Saved · '+$('pastTitle').textContent)
 };
 modal.showModal();modal.scrollTop=0
}
function calendarView(){
 const habits=S.dailyHabits||[],select=$('filterBy'),today=tdy();
 select.replaceChildren(...[['gym','Workout'],['water','Water'],...metrics().map(m=>[m.id,m.name]),...habits.map((h,i)=>['h'+i,h.label])].map(([value,label])=>el('option',{value},label)));
 select.value=filterKey;if(!select.value)select.value=filterKey='gym';
 const metric=metrics().find(m=>m.id===filterKey);const h=filterKey[0]==='h'?habits[+filterKey.slice(1)]:null,done=new Set(h?.dates),start=metric?metric.start:h?activeStart(h):'';
 $('calLabel').textContent=(overview?'':monthNames[calMonth]+' ')+calYear;
 $('scaleButton').textContent=overview?'Month view':'Year view';
 const grid=$('calGrid');grid.classList.toggle('overview',overview);grid.replaceChildren();
 let good=0,miss=0;
 for(const m of overview?monthNames.keys():[calMonth]){
 const block=el('div',{className:'calMonth',style:'--m:'+m});
 if(overview)block.append(el('button',{className:'monthJump',onclick:()=>{calMonth=m;overview=false;calendarView()}},monthNames[m]));
 const days=el('div',{className:'dateGrid'});
 for(const l of ['Mo','Tu','We','Th','Fr','Sa','Su'])days.append(el('small',{},l));
 for(const [idx,k] of monthKeys(calYear,m).entries()){
 const d=S.days[k],amount=d?.v?.water||0,target=d?.waterGoal||gl('water');
 const log=metric?.logs[k],hit=metric?!!log&&log.value>=log.target:h?done.has(k):filterKey==='water'?amount>=target:!!d?.v?.gym;
 const state=k===today?'current':k>today?'future':k<start?'before':hit?'success':'missed';
 if(state==='success')good++;if(state==='missed')miss++;
 const info=state==='before'?'Before tracking':state==='future'?'Upcoming':metric?(log?.value||0)+' / '+(log?.target||metric.target)+' '+metric.unit:h?(hit?'Completed':'Unchecked'):filterKey==='water'?litres(amount)+' / '+litres(target):hit?d.split||'Workout':'No log';
 const cell=el(k<=today?'button':'div',{className:'dateCell '+state,title:k+' · '+info,ariaLabel:k+' · '+info},String(idx+1));
 if(k<=today){cell.dataset.date=k;cell.onclick=()=>editDate(k);cell.ariaLabel='Edit '+k+' · '+info}
 if(!overview)cell.style.setProperty('--tile',idx);if(!idx)cell.style.gridColumnStart=(new Date(calYear,m,1).getDay()+6)%7+1;
 if(k===today){cell.setAttribute('aria-current','date');if(hit)cell.classList.add('ticked')}
 if(!overview&&k<=today&&k>=start)cell.append(el('span',{},info));
 days.append(cell)
 }
 block.append(days);grid.append(block)
 }
 $('calCount').textContent=good+' completed · '+miss+' missed';
 $('calHelp').textContent=metric?'Green when the logged total reaches the daily goal.':h?'Tracking from '+start:filterKey==='water'?'Green when the daily water goal is met.':'Workout and rest days both count.';
 $('calHelp').textContent+=' Select a date to edit its log.';
}
$('filterBy').onchange=e=>{filterKey=e.target.value;calendarView()};
function changePeriod(by){if(overview)calYear+=by;else{const d=new Date(calYear,calMonth+by,1);calMonth=d.getMonth();calYear=d.getFullYear()}calendarView()}
$('calPrev').onclick=()=>changePeriod(-1);$('calNext').onclick=()=>changePeriod(1);
$('scaleButton').onclick=()=>{overview=!overview;calendarView()};
$('calNow').onclick=()=>{calYear=now().getFullYear();calMonth=now().getMonth();overview=false;calendarView()};
$('cal2027').onclick=()=>{calYear=2027;overview=true;calendarView()};
const TI={settings:'<path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2"/><circle cx="15" cy="17" r="2"/>',calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4M7 14h3M14 14h3M7 17h3"/>',day:'<path d="M3 18.500h18M6.500 18.500a5.500 5.500 0 0 1 11 0M12 5v3.200M4.800 9.300l2 2M19.200 9.300l-2 2"/>',life:'<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="2.600"/><path d="M12 3.500v5.900M12 14.600v5.900M3.500 12h5.900M14.600 12h5.900"/>',year:'<path d="M2.500 19.500L9.300 8l4 6.300 2.200-3.300 6 8.500zM9.300 8V3.500l4 1.500-4 1.600"/>'};
function later(){const e=now();e.setDate(e.getDate()+(7-e.getDay())%7);const L=Object.keys(S.week).filter(k=>k>iso(e)&&S.week[k].trim()).sort(),b=$('ltr'),M=innerWidth>900?3:12;b.hidden=!L.length;b.replaceChildren(el('b',{},'Coming up'),...L.slice(0,M).map(k=>{const d=new Date(k+'T12:00').toLocaleDateString('en-US',{...(M>3?{weekday:'short'}:{}),month:'short',day:'numeric'});const a=P().week[(new Date(k+'T12:00').getDay()+6)%7],p=a&&S.week[k].startsWith(a+', ')?a+', ':'';return el('label',{},el('i',{},d),el('input',{type:'text',value:S.week[k].slice(p.length),ariaLabel:'Coming up on '+d,oninput:e=>{const v=e.target.value;if(v.trim())S.week[k]=p+v;else delete S.week[k];save()}}))}),L.length>M?el('small',{},'and '+(L.length-M)+' more'):'')}
function pages(){const g=['year','calendar','settings'].includes(S.pg)?S.pg:'day';prefs.hidden=g!=='settings';$('app').dataset.pg=g;$('vDay').hidden=g!='day';document.querySelector('main').hidden=g!='year';$('calendar').hidden=g!=='calendar';$('tabs').replaceChildren(...[['day','Today'],['year','My 2027'],['calendar','Calendar'],['settings','Settings']].map(([k,l])=>{const b=el('button',{ariaPressed:String(g==k),onclick:()=>{if(S.pg==k)return;if(draft){toast('Tap Done or Cancel first.');return}if(ED)$('ed').click();S.pg=k;draw();scrollTo(0,0);if(!CALM){const a=$('app');a.classList.remove('in','sw');a.getBoundingClientRect();a.classList.add('in','sw');clearTimeout(pages.t);pages.t=setTimeout(()=>a.classList.remove('in','sw'),900)}}},l);b.insertAdjacentHTML('afterbegin',`<svg viewBox="0 0 24 24" aria-hidden="true">${TI[k]}</svg>`);return b}))}
$('more').onclick=e=>{const m=$('mo'),b=e.currentTarget;m.hidden=!m.hidden;b.ariaExpanded=String(!m.hidden);if(m.hidden)return;const off=q=>{if(q.type=='keydown'?q.key!='Escape':m.contains(q.target)&&!q.target.closest('.end')||b.contains(q.target))return;m.hidden=true;b.ariaExpanded='false';removeEventListener('click',off,true);removeEventListener('keydown',off)};setTimeout(()=>{addEventListener('click',off,true);addEventListener('keydown',off)})};
$('ed2').onclick=()=>{if(S.pg!='year'){S.pg='year';save()}if(!ED)$('ed').click();if(innerWidth<901){const i=document.querySelector('.annual input[type=text]');if(i)i.scrollIntoView({block:'center'})}};
draw=(f=>()=>{day(tdy()).c=TR().slice();pages();f();bars();if(S.pg==="year"){report();reportHabits()}if(S.pg==="calendar")calendarView();if(quiet)return;[0,1].forEach(card);lists();later();dayNums();renderWidgets()})(draw);
// a line too long for its box shows whole, on 2 lines, until you tap it. The box under it stays the real one
function fit2(){for(const r of document.querySelectorAll('#dt .t,#top .t')){const i=r.querySelector('input[type=text]');if(!i||!i.clientWidth)continue;let v=r.querySelector('.tv');const long=!!i.value.trim()&&i.scrollWidth>i.clientWidth+1;r.classList.toggle('lg',long);if(!long){if(v)v.remove();continue}
  if(!v){r.append(v=el('span',{className:'tv'}));v.setAttribute('aria-hidden','true')}const c=getComputedStyle(i);v.textContent=i.value;v.style.cssText=`font-family:${c.fontFamily};font-size:${c.fontSize};font-weight:${c.fontWeight};letter-spacing:${c.letterSpacing};left:${i.offsetLeft}px;width:${i.clientWidth}px`}
 if(innerWidth>900)for(const i of document.querySelectorAll('.nm2')){if(i==document.activeElement||!i.clientWidth)continue;i.style.removeProperty('font-size');const k=i.clientWidth/i.scrollWidth;if(k<.995)i.style.setProperty('font-size',`calc(1.18rem*${Math.max(.68,k-.05).toFixed(3)})`,'important')}}
draw=(f=>()=>{f();fit2()})(draw);lists=(f=>()=>{f();fit2()})(lists);
{const o=new ResizeObserver(()=>fit2());o.observe($('dt'));o.observe($('top'))}
// the year is 1 line: a bar for each day, lit as high as its score
function bars(){let c=0;for(const e of $('yr').children)if(e.tagName=='EM')e.style.gridArea='1/'+(c+1);else{c++;e.style.gridArea='2/'+c;const k=e.dataset.k;e.className=(k==tdy()?'now ':k<tdy()?'was ':'')+(k.slice(8)=='01'?'m1':'')}}
nums=(f=>()=>{f();dayNums();for(const e of $('yr').children)if(e.tagName!='EM'){e.style.background=e.style.boxShadow='';e.style.setProperty('--h',score(e.dataset.k))}})(nums);
$('ed').onclick=()=>{ED=!ED;$('ed').textContent=ED?'Done':'Edit';$('ed').ariaPressed=String(ED);draw()};
$('bk').onclick=()=>el('a',{href:URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'})),download:'my-2027-backup.json'}).click();
addEventListener('pointermove',e=>{const c=e.target.closest&&e.target.closest('.g');if(c){const r=c.getBoundingClientRect();c.style.setProperty('--x',e.clientX-r.left+'px');c.style.setProperty('--y',e.clientY-r.top+'px')}});
let last=iso(now());const roll0=()=>{if(iso(now())==last)return false;last=iso(now());draw();return true};setInterval(roll0,2e4);
addEventListener('pointerdown',roll0,true);addEventListener('click',e=>{if(roll0()){e.preventDefault();e.stopImmediatePropagation()}},true);
$('pulse').onclick=()=>{
 const cv=$('weekImage'),ctx=cv.getContext('2d'),end=now(),keys=[];
 for(let i=6;i>=0;i--){const d=new Date(end);d.setDate(d.getDate()-i);keys.push(iso(d))}
 const w=cv.width,h=cv.height;
 const bg=ctx.createLinearGradient(0,0,w,h);bg.addColorStop(0,'#52203a');bg.addColorStop(.5,'#13172f');bg.addColorStop(1,'#10424c');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
 function txt(text,x,y,size,colour='#f6eee0',face='DM Mono'){ctx.font=size+'px "'+face+'"';ctx.fillStyle=colour;ctx.fillText(text,x,y)}
 const gold='#ffdb91',aqua='#94f7e8';
 txt('VISION BOARD  /  2027',64,86,26,aqua);txt('Weekly pulse',60,195,86,gold,'Space Grotesk');
 txt(keys[0]+'   —   '+keys[6],64,258,26);
 const rows=[['Workout or rest',k=>!!S.days[k]?.v?.gym],['Water goal',k=>hitC(S.days[k]||{},'water')===1],['All active habits',k=>{const items=S.dailyHabits.filter(h=>activeStart(h)<=k);return !!items.length&&items.every(h=>h.dates.includes(k))}]];
 keys.forEach((k,i)=>txt(['S','M','T','W','T','F','S'][new Date(k+'T12:00').getDay()],466+i*79,362,26,aqua));
 rows.forEach(([name,test],j)=>{
 const y=440+j*120;txt(name,64,y+9,31,'#ffffff','Space Grotesk');
 keys.forEach((k,i)=>{const x=474+i*79;ctx.beginPath();ctx.arc(x,y,24,0,2*Math.PI);ctx.fillStyle=test(k)?[gold,aqua,'#ffa9c4'][j]:'#ffffff20';ctx.fill()})
 });
 const count=S.annual.flat().filter(x=>x.done).length;
 txt(count+' of '+S.annual.flat().length+' yearly milestones complete',64,818,29,gold);
 txt('7 DAYS   /   ONE STEP AT A TIME',64,910,24,aqua);
 $('sharePulse').showModal()
};
$('exportPulse').onclick=()=>{const link=el('a',{href:$('weekImage').toDataURL('image/png'),download:'weekly-pulse-'+tdy()+'.png'});link.click()};

const builtins={c0:'Water',c1:'Gym',dlist:'To-do',dailyHabits:'Habits',notes:'Notes',dsc:'Mind Stone'};
const prefs=el('section',{id:'preferences',hidden:true});
$('vDay').after(prefs);
const widgetDialog=el('dialog',{className:'cloudDialog',id:'widgetDialog'});
document.body.append(widgetDialog);
function readWidgets(j,o){
 o.layout=cleanLayout(j.layout);
 o.off=Object.keys(builtins).filter(id=>ar(j.off).includes(id));
 o.metrics=[];
 for(const m of ar(j.metrics)){
  if(!ob(m)||!/^m[0-9a-f-]{36}$/.test(m.id)||typeof m.id!=='string'||o.metrics.some(x=>x.id===m.id)||!st(m.name).trim())continue;
  const x={id:m.id,name:st(m.name).slice(0,36),unit:st(m.unit).slice(0,16),target:nz(m.target,.001,1e9)||1,step:nz(m.step,.001,1e9)||1,start:DK.test(m.start)?m.start:tdy(),hidden:!!m.hidden,logs:{}};
  if(ob(m.logs))for(const [k,v] of Object.entries(m.logs))if(DK.test(k)&&ob(v)&&Number.isFinite(v.value))x.logs[k]={value:nz(v.value,0,1e9),target:nz(v.target,.001,1e9)||x.target};
  o.metrics.push(x)
 }
}
const enabled=id=>!S.off?.includes(id),metrics=()=>S.metrics||[],activeMetrics=()=>metrics().filter(x=>!x.hidden);
const action=(title,onclick,cls='')=>el('button',{type:'button',className:'wa '+cls,onclick},title);
function changed(){draw();save()}
function line(title,detail,...buttons){
 return el('div',{className:'wline'},el('div',{},el('strong',{},title),el('small',{},detail)),...buttons)
}
function toggle(title,on,fn){
 const b=action('',fn,'wswitch');b.setAttribute('role','switch');b.ariaLabel=title;b.ariaChecked=String(on);return b
}
function field(label,value,maxLength=0,min=0){
 const input=el('input',maxLength?{type:'text',value,maxLength,required:true,pattern:'.*\\S.*'}:{type:'number',value,min,max:1e9,step:.001,required:true,inputMode:'decimal'});
 return {input,node:el('label',{},label,input)}
}
function widgetForm(title,fields,submit,accept){
 const form=el('form',{onsubmit:e=>{e.preventDefault();accept();widgetDialog.close()}},el('h2',{},title),...fields.map(x=>x.node),el('footer',{},action('Cancel',()=>widgetDialog.close()),el('button',{type:'submit'},submit)));
 widgetDialog.replaceChildren(form);widgetDialog.showModal()
}
function waterSettings(){
 const f=field('Daily goal in litres',gl('water')/4,0,.25);f.input.step=.25;f.input.max=25000;
 widgetForm('Water goal',[f],'Save goal',()=>{
  keepS();const t=tdy(),old=gl('water');
  for(const [k,d] of Object.entries(S.days))if(k<t&&!d.waterGoal)d.waterGoal=old;
  day(t).waterGoal=S.goal.water=f.input.valueAsNumber*4;changed()
 })
}
function editMetric(m,seed={}){
 const x=m||seed,n=field('Widget name',x.name||'',36),u=field('Unit',x.unit||'',16),g=field('Daily goal',x.target||1,0,.001),s=field('Quick add amount',x.step||1,0,.001);
 widgetForm(m?'Edit widget':'New widget',[n,u,g,s],m?'Save changes':'Add widget',()=>{
  const data={name:n.input.value.trim(),unit:u.input.value.trim(),target:g.input.valueAsNumber,step:s.input.valueAsNumber};
  if(m){Object.assign(m,data);if(m.logs[tdy()])m.logs[tdy()].target=m.target}
  else (S.metrics||=[]).push({...data,id:'m'+crypto.randomUUID(),start:tdy(),logs:{}});
  changed()
 })
}
const presets=[{name:'Steps',unit:'steps',target:8000,step:500},{name:'Calories',unit:'kcal',target:2000,step:100}];
function soundPanel(){
 const slider=el('input',{id:'effectLevel',type:'range',min:1,max:100,ariaLabel:'Effects volume',style:'width:100%;accent-color:#ffdc93;min-height:40px'}),
 status=el('small',{id:'soundResult',role:'status'}),
 preview=action('Test sound',()=>window.previewSound(),'gold');
 preview.id='testSound';
 slider.value=String(window.effectVolume?.()||80);
 slider.oninput=()=>window.effectVolume(+slider.value);
 slider.onchange=()=>window.previewSound();
 const panel=el('article',{className:'wpanel'},el('h2',{},'Sound effects'),line('Volume on this device','',preview),slider,status);
 status.textContent=$('audioV').ariaPressed==='false'?'Muted · Test sound to enable':slider.value+'%';
 return panel
}
function preferences(){
 const profile=el('article',{className:'wpanel'},el('h2',{},'Profile'),line(P().name||account.name,account.email,action('Edit profile',configure)),line('2027 goals',S.titles.join('  ·  '),action('Edit goals',configure)));
 const library=el('article',{className:'wpanel'},el('h2',{},'Today widgets'),el('p',{},'Switch a widget off to hide it. Your history stays saved.'));
 for(const [id,label] of Object.entries(builtins)){
  const on=enabled(id);
  library.append(line(label,id==='c0'?litres(gl('water'))+' daily':on?'Visible':'Hidden',...(id==='c0'?[action('Edit goal',waterSettings)]:[]),toggle(label,on,()=>{
   S.off=on?[...(S.off||[]),id]:S.off.filter(v=>v!==id);changed()
  })))
 }
 const custom=el('article',{className:'wpanel'},el('h2',{},'Daily trackers'),el('p',{},'Log totals manually. Pick a template or choose your own unit and daily target.'),
 el('div',{className:'wbuttons'},...presets.map(p=>action('+ '+p.name,()=>editMetric(null,p))),action('+ Custom',()=>editMetric(),'gold')));
 for(const m of metrics())custom.append(line(m.name,m.target+' '+m.unit+' daily',action('Edit',()=>editMetric(m)),action('Delete',()=>{
  if(confirm('Permanently delete '+m.name+' and its daily logs? Switch it off instead to keep history.')){keepS();S.metrics=S.metrics.filter(x=>x!==m);changed()}
 }),toggle(m.name,!m.hidden,()=>{m.hidden=!m.hidden;changed()})));
 library.insertBefore(action('Edit layout',editLayout,'gold'),library.querySelector('.wline'));
 prefs.replaceChildren(el('div',{className:'wcolumn'},profile,soundPanel(),custom),library)
}
function metricCard(m){
 const card=el('section',{className:'g metric'}),total=el('strong'),progress=el('progress',{max:m.target,ariaLabel:m.name}),summary=el('small');
 const value=()=>m.logs[tdy()]?.value||0;
 function update(){
  const v=value();progress.value=Math.min(v,m.target);total.textContent=v.toLocaleString();
  summary.textContent='of '+m.target.toLocaleString()+' '+m.unit+'  ·  '+Math.floor(100*v/m.target)+'%';
  minus.disabled=!v
 }
 function set(v){
  const before=value();v=Math.min(1e9,Math.max(0,+v.toFixed(3)));
  m.logs[tdy()]={value:v,target:m.target};update();save();nums();
  if(before<m.target&&v>=m.target)burst(progress,18)
 }
 const minus=action('−',()=>set(value()-m.step));minus.ariaLabel='Subtract '+m.step+' '+m.unit;
 card.append(el('h2',{},m.name),total,summary,progress,el('div',{className:'wbuttons'},minus,action('+ '+m.step,()=>set(value()+m.step),'gold'),action('Set total',()=>{
 const v=field('Today’s total ('+m.unit+')',value());widgetForm(m.name,[v],'Save total',()=>set(v.input.valueAsNumber))
 })));update();return card
}
function renderWidgets(){
 const grid=$('vDay');
 if(S.pg==='settings')preferences();
 for(const id of Object.keys(builtins)){$(id).hidden=!enabled(id);$(id).dataset.tile=id}
 grid.querySelectorAll('.metric').forEach(n=>n.remove());
 const cards=activeMetrics().map(m=>{const card=metricCard(m);card.dataset.tile=m.id;return card});
 grid.classList.toggle('customGrid',!!S.off?.length||!!cards.length);
 if(!cards.length&&Object.keys(builtins).every(k=>!enabled(k)))cards.push(el('section',{className:'g metric'},el('h2',{},'Your dashboard is empty'),action('Choose widgets',()=>{S.pg='settings';draw()})));
 $('c1').after(...cards);organize()
}
const boardGrid=$('vDay');
let draft=null;
const compact=matchMedia('(max-width: 600px)');
const layoutKey=()=>compact.matches?'phone':'wide';
const layoutCards=()=>Array.from(boardGrid.children).filter(c=>c.dataset.tile&&!c.hidden);
const titleOf=id=>builtins[id]||metrics().find(m=>m.id===id)?.name||'Widget';
const clamp=(v,min,max)=>Math.max(min,Math.min(max,Math.round(v)));
function cleanLayout(j){
 if(!ob(j))return null;
 const valid=k=>typeof k==='string'&&(Object.hasOwn(builtins,k)||/^m[0-9a-f-]{36}$/.test(k));
 const out={order:[...new Set(ar(j.order).filter(valid))],phone:{},wide:{}};
 for(const key of ['phone','wide'])if(ob(j[key]))for(const [id,s] of Object.entries(j[key]))
 if(valid(id)&&Array.isArray(s)&&s.length===2&&s.every(Number.isFinite))out[key][id]=[clamp(s[0],1,6),clamp(s[1],1,5)];
 return out
}
function minRows(id){return ['dsc','c1'].includes(id)?3:id==='c0'?2:1}
function minWidth(id){return compact.matches?(['dsc','c1','c0','dailyHabits'].includes(id)?2:1):2}
function dimensions(id){
 const pair=(draft||S.layout)?.[layoutKey()]?.[id]||[2,3];
 return [clamp(pair[0],minWidth(id),compact.matches?2:6),clamp(pair[1],minRows(id),5)]
}
const tileHeight=h=>14+4*h;
function editLayout(){
 if(draft)return;if(!layoutCards().length){toast('Enable a widget in Settings first.');return}
 draft=cleanLayout(S.layout||{});S.pg='day';draw();boardGrid.scrollTop=0;scrollTo(0,0)
}
$('custom').after(action('Edit layout',editLayout,'end'));
function finishLayout(apply,reset=false){
 if(apply)S.layout=reset?null:cleanLayout(draft);
 draft=null;draw();if(apply)save()
}
function organize(){
 const model=draft||S.layout;
 boardGrid.classList.toggle('arranged',!!model);
 boardGrid.classList.toggle('arranging',!!draft);
 boardGrid.querySelectorAll('.layoutBar,.editCover').forEach(b=>b.remove());
 const cards=layoutCards();
 for(const c of cards){
  c.style.removeProperty('order');
  for(const child of c.children)if(child.hasAttribute('data-locked')){child.inert=false;child.removeAttribute('data-locked')}
 }
 if(!model)return;
 const ids=cards.map(c=>c.dataset.tile);
 const order=[...model.order,...ids.filter(id=>!model.order.includes(id))];
 if(draft){
  draft.order=order;
  boardGrid.prepend(el('div',{className:'layoutBar'},el('strong',{},'Edit layout'),el('small',{},'Drag to move · Pull ↘ to resize'),action('Reset',()=>{draft=cleanLayout({});organize();draft.reset=true}),action('Cancel',()=>finishLayout(false)),action('Done',()=>finishLayout(true,!!draft.reset),'gold')))
 }
 for(const c of cards){
  const id=c.dataset.tile;
  c.style.order=order.indexOf(id)+1;
  paintSize(c);
  if(!draft)continue;
  for(const child of c.children)if(!child.inert){child.inert=true;child.dataset.locked=''}
  const handle=action('⠿  '+titleOf(id),()=>{},'moveTile'),grip=action('↘',()=>{},'sizeTile');
  handle.ariaLabel='Move '+titleOf(id);grip.ariaLabel='Resize '+titleOf(id);
  const cover=el('div',{className:'editCover'},handle,el('div',{className:'tileActions'}),grip);
  c.append(cover);
  const bar=cover.querySelector('.tileActions');
  for(const [label,icon,fn] of [
   ['Earlier','↑',()=>shiftTile(id,-1)],['Later','↓',()=>shiftTile(id,1)],
   ['Narrower','−W',()=>grow(c,-1,0)],['Wider','+W',()=>grow(c,1,0)],
   ['Shorter','−H',()=>grow(c,0,-1)],['Taller','+H',()=>grow(c,0,1)]
  ]){
   const b=action(icon,fn);b.ariaLabel=label+' '+titleOf(id);b.title=label;bar.append(b)
  }
  bindGrip(handle,c,false);bindGrip(grip,c,true);paintSize(c)
 }
}
function paintSize(c){
 const id=c.dataset.tile,[w,h]=dimensions(id);
 c.style.setProperty('--cols',w);c.style.setProperty('--height',tileHeight(h)+'rem');
 const buttons=c.querySelectorAll('.tileActions button');
 const visible=draft?.order.filter(i=>layoutCards().some(x=>x.dataset.tile===i))||[];
 buttons.forEach((b,i)=>b.disabled=[visible[0]===id,visible.at(-1)===id,w===minWidth(id),w===(compact.matches?2:6),h===minRows(id),h===5][i]);
}
function grow(c,dw,dh){
 const id=c.dataset.tile,[w,h]=dimensions(id);
 setSize(c,w+dw,h+dh)
}
function setSize(c,w,h){
 const id=c.dataset.tile;
 draft[layoutKey()][id]=[clamp(w,minWidth(id),compact.matches?2:6),clamp(h,minRows(id),5)];
 delete draft.reset;paintSize(c)
}
function shiftTile(id,delta){
 const visible=draft.order.filter(i=>layoutCards().some(c=>c.dataset.tile===i));
 const to=visible[visible.indexOf(id)+delta];if(to)moveTile(id,to)
}
function moveTile(id,to){
 const list=draft.order,pos=list.indexOf(to);
 list.splice(list.indexOf(id),1);list.splice(pos,0,id);delete draft.reset;
 for(const c of layoutCards()){c.style.order=list.indexOf(c.dataset.tile)+1;paintSize(c)}
}
function bindGrip(grip,c,resize){
 grip.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  e.preventDefault();grip.setPointerCapture(e.pointerId);
  const id=c.dataset.tile,[w,h]=dimensions(id),root=parseFloat(getComputedStyle(document.documentElement).fontSize);
  const step=boardGrid.clientWidth/(compact.matches?2:6);
  let x=e.clientX,y=e.clientY,target=null,raf,ghost;
  if(!resize){
   ghost=el('div',{className:'dragBadge'},titleOf(id));document.body.append(ghost);c.classList.add('lifting')
  }
  function follow(){
   if(!grip.isConnected||!draft){end();return}
   const r=boardGrid.getBoundingClientRect(),top=Math.max(0,r.top)+82,bottom=Math.min(innerHeight,r.bottom)-60;
   const speed=y<top?-12:y>bottom?12:0;
   if(speed)(innerWidth<=900?window:boardGrid).scrollBy(0,speed);
   ghost.style.transform='translate('+x+'px,'+y+'px) translate(-50%,-120%)';
   const next=document.elementFromPoint(x,y)?.closest('#vDay > [data-tile]');
   if(target!==next){target?.classList.remove('dropHere');target=next;if(target&&target!==c)target.classList.add('dropHere')}
   raf=requestAnimationFrame(follow)
  }
  if(ghost)follow();
  grip.onpointermove=p=>{
   if(p.pointerId!==e.pointerId||!draft)return;
   x=p.clientX;y=p.clientY;
   if(resize)setSize(c,w+Math.round((x-e.clientX)/step),h+Math.round((y-e.clientY)/(4*root)))
  };
  function end(p){
   cancelAnimationFrame(raf);ghost?.remove();target?.classList.remove('dropHere');c.classList.remove('lifting');
   if(draft&&p?.type==='pointerup'&&!resize){
    const to=document.elementFromPoint(p.clientX,p.clientY)?.closest('#vDay > [data-tile]');
    if(to&&to!==c){moveTile(id,to.dataset.tile);window.visionFX?.('swipe')}
   }else if(draft&&resize&&p?.type==='pointerup')window.visionFX?.('click');else if(draft&&resize&&p?.type==='pointercancel')setSize(c,w,h);
   grip.onpointermove=grip.onpointerup=grip.onpointercancel=grip.onlostpointercapture=null
  }
  grip.onpointerup=grip.onpointercancel=grip.onlostpointercapture=end
 }
}
compact.addEventListener('change',()=>{if(S.layout||draft)organize()});
document.head.append(el('style',{},`
#app #vDay.arranged.arranged:not([hidden]){display:grid;grid-template: none / repeat(6,minmax(0,1fr));grid-auto-rows:auto;gap:.85rem;align-content:start;align-items:start;overflow:auto;padding:.25rem .3rem 1rem;scroll-behavior:auto}
#app #vDay.arranged.arranged>section[data-tile]{position:relative;grid-area:auto / auto / auto / span var(--cols)!important;height:var(--height)!important;min-height:0;min-width:0;max-height:none;margin:0;overflow:auto;overflow-wrap:anywhere}
#app #vDay.arranged>section[hidden]{display:none!important}
.layoutBar{position:sticky;top:0;z-index:10;grid-column:1/-1;display:flex;align-items:center;gap:.6rem;padding:.5rem .85rem;background:#11182ffa;border:1px solid #ffe0a34d;border-radius:1.3rem;color:#ffe0a3}
.layoutBar small{color:#c8e5ed}.layoutBar strong{margin-right:auto}
#app #vDay.arranging>section[data-tile]{overflow:hidden;transform:none!important;animation:none!important;opacity:1!important}
.editCover{position:absolute;inset:0;z-index:6;background:linear-gradient(#0c102bbd,transparent 36%,#080f27da);display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:.5rem;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
#app .editCover .wa{min-height:40px;min-width:38px;font-size:14px;padding:.4em;background:#14223d;color:#e0f6ff}
#app .editCover .moveTile,#app .editCover .sizeTile{touch-action:none;background:#ffdf98;color:#221934;font-weight:700;cursor:grab;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:.5em .9em}
#app .editCover .sizeTile{position:absolute;bottom:6px;right:6px;cursor:nwse-resize;font-size:19px}
.tileActions{display:flex;gap:3px;flex-wrap:wrap;justify-content:center;margin-bottom:46px}
#app .tileActions button:disabled{opacity:.5}
#app #vDay .dropHere{outline:3px solid #79ffdb;outline-offset:-4px}
#app #vDay .lifting .editCover{background:#0d122aca}
.dragBadge{position:fixed;top:0;left:0;z-index:9999;background:#ffdf98;color:#101625;padding:12px 22px;border-radius:22px;box-shadow:0 6px 25px #0009;pointer-events:none;font-weight:700}
@media(max-width:900px){#app #vDay.arranged.arranged:not([hidden]){overflow:visible;padding-bottom:8rem}.layoutBar{top:env(safe-area-inset-top);gap:4px;padding:.4rem}.layoutBar small{display:none}.layoutBar .wa{font-size:13px!important;min-height:42px}.layoutBar strong{font-size:13px}}
@media(max-width:600px){#app #vDay.arranged.arranged:not([hidden]){grid-template-columns:repeat(2,minmax(0,1fr))}#app #vDay.arranged .metric{padding:.9rem;gap:.4rem}#app #vDay.arranged .metric h2{font-size:1rem}.metric .wbuttons{margin:.2rem 0}.tileActions{gap:2px}#app .editCover .wa{min-width:34px}}
`))

function rememberWidgets(){
 const d=day(tdy());
 d.tracked=[...(enabled('c0')?['water']:[]),...(enabled('c1')?['gym']:[]),...activeMetrics().map(m=>m.id)]
}
function dailyParts(){
 return [...(enabled('c0')?[['Water',hitC(day(tdy()),'water')]]:[]),...(enabled('c1')?[['Gym',hitC(day(tdy()),'gym')]]:[]),...activeMetrics().map(m=>[m.name,Math.min(1,(m.logs[tdy()]?.value||0)/m.target)])]
}
document.head.append(el('style',{},`
#preferences:not([hidden]){display:grid;grid-template-columns:1.25fr 1fr;align-items:start;gap:1rem;overflow:auto;min-height:0;padding:.15rem .4rem 1rem;font-size: max(14px,1rem)}
.wcolumn{display:grid;gap:1rem;min-width:0}
.wpanel{min-width:0;background:linear-gradient(130deg,#292440ed,#0b1c31f5);border:1px solid #b9dafa33;border-radius:1.5rem;padding:1.4rem;color:#fff6ef}
#preferences h2{color:#ffda91;font-size:1.25em;margin-bottom:.65rem}
.wpanel p,.wline small,.metric small{display:block;color:#bad2e4;line-height:1.5;font-size:.92em;overflow-wrap:anywhere}
.wline,.wbuttons{display:flex;align-items:center;gap:.55rem}
.wline{border-top:1px solid #aed7fd24;padding:1rem 0;margin-top:.5rem;overflow-wrap:anywhere}
.wline>div{flex:1;min-width:0}
.wbuttons{flex-wrap:wrap;margin:.9rem 0}
#app .wa{border-radius:1rem;font:inherit;font-size:.92em;padding:.7em .95em;background:#92e4ff12;border:1px solid #b9f4ff42;color:#c6faff;transition:transform .18s,background .18s}
#app .wa:hover{transform:translateY(-2px);background:#92e4ff27}
#app .wa:active{transform:scale(.94)}
#app .wa.gold{color:#221937;background:#ffdf97;font-weight:bold}
#app .wa.wswitch{width:3.2em;padding:.24em;border-radius:2em;background:#11182b;flex:none}
#app .wswitch:after{content:'';display:block;width:1.35em;height:1.35em;background:#93a4bf;border-radius:50%;transition:transform .22s}
#app .wswitch[aria-checked=true]{background:#76eada}
#app .wswitch[aria-checked=true]:after{background:#11283a;transform:translateX(1.15em)}
#app #vDay.customGrid:not([hidden]){display:grid;grid-template: none / repeat(auto-fit,minmax(min(100%,23rem),1fr));grid-auto-rows:minmax(24rem,auto);overflow:auto;align-content:start;padding:.2rem .25rem 1rem}
#app #vDay.customGrid>section{grid-area:auto!important;min-width:0;height:26rem!important;margin:0}
#app #vDay.customGrid>section[hidden]{display:none!important}
#app #vDay.customGrid #why{max-height:5em;overflow:auto} #app #vDay .metric{display:flex;flex-direction:column;justify-content:center;gap:1rem;padding:1.5rem;overflow-wrap:anywhere}
.metric strong{font-size:clamp(24px,3vw,44px);color:#ffdd92;line-height:1}
.metric progress{width:100%;accent-color:#86efe0;height:.85rem}
#dayForm .pastMetric{display:grid;gap:.4rem;margin:.8rem 0}
@media(max-width:900px){#preferences:not([hidden]){display:flex;flex-direction:column;align-items:stretch;margin-top:1rem;padding-bottom:8rem}
#app #vDay.customGrid:not([hidden]){overflow:visible;grid-auto-rows:auto}
#app #vDay.customGrid>.metric{height:auto!important;min-height:18rem}
#app #tabs button{min-width:0;font-size:clamp(10px,2.7vw,13px);letter-spacing:0}
.wpanel{padding:1rem}.wline{gap:.4rem}#app .wa{padding:.75em .65em}}
`))

initBoard();$('connect').remove();
(()=>{
const cv=$('sky'),ctx=cv.getContext('2d'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
let w,h,last=0,frame=0,px=0,py=0,mx=0,my=0,paused=false;
try{paused=localStorage.getItem('visionQuiet')==='1'}catch{}
const lightField=prism(ctx);
const dots=Array.from({length:innerWidth<650?125:240},()=>[Math.random(),Math.random(),Math.random()*6.28,Math.random()**3]);
function resize(){w=innerWidth;h=innerHeight;const d=Math.min(1.45,devicePixelRatio);cv.width=w*d;cv.height=h*d;ctx.setTransform(d,0,0,d,0,0);render(0)}
function render(t){
 px+=(mx-px)*.05;py+=(my-py)*.05;
 ctx.clearRect(0,0,w,h);ctx.globalCompositeOperation='lighter';
 for(let n=0;n<3;n++){
 const x=w*(.13+n*.4+.12*Math.sin(t*.19+n))+px*40,y=h*(.47+.42*Math.sin(t*.23+n*2))+py*34;
 const radius=Math.max(w,h)*.44,g=ctx.createRadialGradient(x,y,0,x,y,radius);
 g.addColorStop(0,['#dd18483e','#ffb26018','#12d7ca3b'][n]);g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(x-radius,y-radius,radius*2,radius*2)
 }
 for(let j=0;j<2;j++){
 ctx.strokeStyle=j?'#64f8f534':'#ffd9a436';
 for(let i=0;i<13;i++){
 ctx.lineWidth=i===5?1.6:.48;ctx.beginPath();
 for(let p=0;p<=60;p++){
 const f=p/60,x=f*w,y=h*(.5+.26*Math.sin(f*5.9+t*.3+j*3.7+i*.041)+.13*Math.cos(f*8.2-t*.27+i*.06))+py*32+i*2;
 ctx.lineTo(x,y)
 }ctx.stroke()
 }}
 for(const [u,v,a,r] of dots){
 const x=u*w+Math.sin(t*.3+a)*22+px*r*50,y=(v*h+h-(t*(3+12*r))%h)%h+py*r*26;
 ctx.globalAlpha=.34+.3*Math.sin(t*1.45+a);ctx.fillStyle=a>4?'#8affed':'#ffe6ae';ctx.beginPath();ctx.arc(x,y,.5+1.45*r,0,Math.PI*2);ctx.fill()
 }ctx.globalAlpha=1;lightField(t,w,h,px,py)
}
function loop(t){if(t-last>32){render(t/1000);last=t}frame=requestAnimationFrame(loop)}
function state(){
 const off=paused||reduce.matches;
 document.body.classList.toggle('quietV',off);document.querySelector('.flask')?.syncMotion?.();$('motionV').textContent=reduce.matches?'Motion reduced by system':paused?'Motion · Reduced':'Motion · Full';$('motionV').disabled=reduce.matches;
 cancelAnimationFrame(frame);render(0);if(!off&&!document.hidden)frame=requestAnimationFrame(loop)
}
$('motionV').onclick=()=>{paused=!paused;try{localStorage.setItem('visionQuiet',paused?'1':'0')}catch{}state()};
addEventListener('resize',resize);reduce.addEventListener('change',state);document.addEventListener('visibilitychange',state);
addEventListener('pointermove',e=>{mx=e.clientX/w-.5;my=e.clientY/h-.5},{passive:true});
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||document.body.classList.contains('quietV')||!b.isConnected)return;
 const r=b.getBoundingClientRect(),ring=el('i',{style:'position:fixed;pointer-events:none;z-index:55;border:1px solid #ffdaa4;border-radius:50%;width:10px;height:10px;left:'+(r.left+r.width/2-5)+'px;top:'+(r.top+r.height/2-5)+'px'});
 document.body.append(ring);ring.animate([{opacity:.8,transform:'scale(.3)'},{opacity:0,transform:'scale(7)'}],{duration:510,easing:'ease-out'}).onfinish=()=>ring.remove()
},true);
let pressed=null;
 const action=e=>e.target.closest?.('.splits button,.ctl button,.newRow button,.calendarNav button,#tabs button,button.big2');
 document.addEventListener('pointermove',e=>{
 const b=action(e);if(!b||b.disabled||paused||reduce.matches||e.pointerType==='touch')return;
 const r=b.getBoundingClientRect(),x=e.clientX-r.x,y=e.clientY-r.y;
 b.style.setProperty('--bx',x+'px');b.style.setProperty('--by',y+'px');
 b.style.translate=(x/r.width-.5)*6+'px '+(y/r.height-.5)*4+'px'
 });
 document.addEventListener('pointerout',e=>{const b=action(e);if(b&&!b.contains(e.relatedTarget))b.style.translate=''});
 document.addEventListener('pointerdown',e=>{const b=action(e);if(!b||b.disabled||paused||reduce.matches)return;pressed=b;b.classList.add('pressedV')});
 function spring(){if(!pressed)return;const b=pressed;pressed=null;b.classList.remove('pressedV');if(!paused&&!reduce.matches)b.animate([{scale:'.93'},{scale:'1.055',offset:.4},{scale:'.986',offset:.72},{scale:'1'}],{duration:365,easing:'ease-out'})}
 addEventListener('pointerup',spring,true);addEventListener('pointercancel',spring,true);
 resize();state();$('app').classList.add('in');setTimeout(()=>$('app').classList.remove('in'),1700)
})();


(()=>{
const low=()=>document.body.classList.contains('quietV')||matchMedia('(prefers-reduced-motion: reduce)').matches;
let ctx,bus,sound=true,volume=80;
try{volume=Math.max(1,Math.min(100,Number(localStorage.getItem('visionVolume'))||80))}catch{}
const level=()=>sound?volume/65:0;
function feedback(note){if($('soundResult'))$('soundResult').textContent=note}
function adjust(){
 if(bus&&ctx.state!=='closed'){bus.gain.cancelScheduledValues(ctx.currentTime);bus.gain.setTargetAtTime(level(),ctx.currentTime,.008)}
 label();feedback(sound?volume+'%':'Muted · Test sound to enable');
 try{localStorage.setItem('visionAudio',sound?'on':'off');localStorage.setItem('visionVolume',String(volume))}catch{}
}
window.effectVolume=v=>{if(v!==undefined){sound=true;volume=v;adjust()}return volume};
window.previewSound=()=>{
 sound=true;unlock();adjust();fx('test');
 setTimeout(()=>feedback(ctx?.state==='running'?'Test played at '+volume+'% · If silent, check the tab and device volume.':'Audio paused · Allow sound for this site and tap Test sound again.'),320)
};
try{sound=localStorage.getItem('visionAudio')!=='off'}catch{}
const button=$('audioV');
function label(){button.ariaPressed=String(sound);button.setAttribute('aria-label',sound?'Mute sound effects':'Enable sound effects');button.title=button.ariaLabel;button.querySelector('path:last-child').setAttribute('d',sound?'M15 8q4 4 0 8M18 5q7 7 0 14':'M15 9l6 6m0-6-6 6')}
function unlock(){
 if(!sound)return;
 try{if(!ctx||ctx.state==='closed'){ctx=new (window.AudioContext||window.webkitAudioContext)();bus=ctx.createGain();bus.gain.value=level();bus.connect(ctx.destination)}
 if(ctx.state==='suspended'||ctx.state==='interrupted')ctx.resume().catch(()=>{})}catch{}
}
function fx(type){
 if(!sound||document.hidden)return;unlock();if(!bus||!ctx)return;
 if(ctx.state!=='running'){
  const current=ctx;
  current.resume().then(()=>{if(sound&&current===ctx&&current.state==='running'&&!document.hidden)play(type)}).catch(()=>feedback('Audio paused · Tap Test sound to retry.'));
  return
 }
 play(type)
}
function play(type){
 function pulse(start,end,duration,level,lag=0,shape='sine'){
 const at=ctx.currentTime+lag,osc=ctx.createOscillator(),env=ctx.createGain();
 osc.type=shape;osc.frequency.setValueAtTime(start,at);osc.frequency.exponentialRampToValueAtTime(end,at+duration);
 env.gain.setValueAtTime(.0001,at);env.gain.exponentialRampToValueAtTime(level,at+.006);env.gain.linearRampToValueAtTime(level*.65,at+duration*.32);env.gain.exponentialRampToValueAtTime(.0001,at+duration);
 osc.connect(env);env.connect(bus);osc.start(at);osc.stop(at+duration+.01);osc.onended=()=>{osc.disconnect();env.disconnect()}
 }
 if(type==='test'){pulse(440,660,.34,.25);pulse(880,990,.48,.17,.21)}
 else if(type==='water'){pulse(470,1240,.15,.24);pulse(760,1740,.12,.12,.085)}
 else if(type==='stone'){pulse(125,290,.64,.17);pulse(520,1070,.55,.09,.025);pulse(1060,1080,.8,.05,.1)}
 else if(type==='done'){pulse(720,1230,.17,.15);pulse(1420,1470,.29,.08,.055)}
 else if(type==='swipe'){pulse(245,550,.145,.14,0,'triangle')}
 else if(type==='shake'){pulse(380,715,.09,.09);pulse(570,850,.1,.07,.036)}
 else pulse(760,320,.115,.15,0,'triangle')
}
window.visionFX=fx;label();
button.onclick=()=>{sound=!sound;unlock();adjust();if(sound)fx('done')};
document.addEventListener('pointerdown',unlock,{capture:true,passive:true});
document.addEventListener('keydown',unlock,true);
document.addEventListener('touchend',unlock,{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>{if(ctx&&!document.hidden)unlock()});
window.addEventListener('pageshow',()=>{if(ctx)unlock()});
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b===button||b.id==='testSound'||b.disabled||b.closest('#c0 .ctl')||b.id==='commit'||b.id==='pastSave')return;
 fx(b.id==='mind'?'stone':b.closest('#tabs')?'swipe':'click')
},true);
document.addEventListener('submit',e=>{if(e.target.matches('#entry,#dayForm,.newRow'))fx('done')},true);
document.addEventListener('change',e=>{
 const cb=e.target;if(cb.type!=='checkbox')return;fx(cb.checked?'done':'click');
 if(low()||!cb.checked)return;
 const row=cb.closest('.goalLine,.t');if(!row)return;
 row.animate([{backgroundColor:'#7df4e02e',translate:'0 0'},{translate:'6px 0',offset:.21},{backgroundColor:'transparent',translate:'0 0'}],{duration:640,easing:'ease-out'});
 const line=el('i',{className:'checkBeam'});row.append(line);
 line.animate([{scale:'0 1',opacity:1},{scale:'1 1',opacity:.9,offset:.6},{scale:'1 1',opacity:0}],{duration:510,easing:'ease-out'}).onfinish=()=>line.remove()
},true);
const seen=new WeakSet(),observer=new IntersectionObserver(entries=>{
 for(const e of entries){
 if(!e.isIntersecting)continue;
 const box=e.target;observer.unobserve(box);
 if(!low()&&!seen.has(box)&&e.boundingClientRect.top>innerHeight*.35){
 box.animate([{opacity:.15,translate:'0 22px',scale:'.976'},{opacity:1,translate:'0 0',scale:'1'}],{duration:560,easing:'cubic-bezier(.18,.82,.23,1)'})}
 seen.add(box)
 }
},{threshold:.04});
function watch(){document.querySelectorAll('#vDay>section,main>section,.calMonth,.habitCard,#year').forEach(b=>{if(!seen.has(b))observer.observe(b)})}
watch();
const scan=new MutationObserver(ms=>{for(const m of ms)for(const b of m.removedNodes)if(b.nodeType===1)observer.unobserve(b);watch()});
for(const key of ['calGrid','habitReport'])scan.observe($(key),{childList:true});
const bar=el('div',{id:'scrollV',ariaHidden:'true'});document.body.append(bar);
let barTimer,scrollFrame=0;
document.addEventListener('scroll',e=>{
 const b=e.target===document?document.scrollingElement:e.target;
 if(low()||!b||b.scrollHeight<=b.clientHeight||scrollFrame)return;
 scrollFrame=requestAnimationFrame(()=>{scrollFrame=0;bar.style.transform='scaleX('+Math.min(1,Math.max(.01,b.scrollTop/(b.scrollHeight-b.clientHeight)))+')';bar.style.opacity='1';clearTimeout(barTimer);barTimer=setTimeout(()=>bar.style.opacity='0',830)})
},{capture:true,passive:true});
})();

}
