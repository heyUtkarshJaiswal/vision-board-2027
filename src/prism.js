// Animated light field behind the glass, plus a bounded, transparent interaction layer.
export function prism(ctx){
 const style=document.createElement('style');
 style.textContent=`
#app .g,#app .wpanel,body #tabs,body dialog.cloudDialog,#app #dsc,#app .layoutBar{
 background:
 radial-gradient(ellipse at 9% -10%,#ffffff1d,transparent 51%),
 radial-gradient(ellipse at 96% 109%,#43e6ef18,transparent 49%),
 linear-gradient(142deg,#43284bad,#101b36a8 48%,#0b1a30af)!important;
 -webkit-backdrop-filter:blur(17px) saturate(168%);backdrop-filter:blur(17px) saturate(168%);
 box-shadow:inset 1px 2px 2px #fff8e945,inset -1px -2px 3px #79e9ff45,inset 0 0 22px #cff3ff09,0 10px 27px #01051842!important;
}
#app #dsc{border-radius:1.5rem}
#app .g:before{padding:1.5px;background:radial-gradient(12rem circle at var(--x,20%) var(--y,0%),#fffceb,transparent),linear-gradient(135deg,#fff7e8a3,#ff8fc945 25%,#85dbff20 49%,#87fff392 76%,#ffcc8975)}
#app .g:after{opacity:.44;background:linear-gradient(116deg,transparent 29%,#fffffa0b 39%,#dcfbff21 42%,transparent 49%),radial-gradient(15rem circle at var(--x,15%) var(--y,0%),#f9ffff24,transparent 74%);background-size:280% 100%,100% 100%;background-position:100% 0,0 0}
body:not(.quietV) #app .g:hover:after{opacity:.94;background-position:0 0,0 0;transition:background-position 1.25s cubic-bezier(.2,.65,.2,1),opacity .3s}
body:not(.quietV) #app .g:hover:before{filter:brightness(1.4)}
#app .g :is(.splits button,.wa,.newRow button),#app .wpanel .wa,#app #tabs button[aria-pressed=true]{box-shadow:inset 0 1px 1px #ffffff52,inset 0 -2px 4px #05204340,0 4px 12px #040c201c}
#app .g .tileActions .wa{box-shadow:none}
#app .g .editCover{background:linear-gradient(#101429e8,transparent 42%,#050920fa)}
body dialog.cloudDialog,#app .layoutBar{background-color:#081121d9!important}
body.quietV #app .g:after{opacity:.12;transition:none}
#app #vDay .dropHere{outline:3px solid #7affea}
@media(max-width:900px){#app .g,#app #dsc,#app .wpanel{-webkit-backdrop-filter:blur(10px) saturate(145%);backdrop-filter:blur(10px) saturate(145%)}}
@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){#app .g,#app #dsc,#app .wpanel,body #tabs{background-color:#101a34ed!important}}
`;
 document.head.append(style);
 const overlay=document.createElement('canvas');
 overlay.setAttribute('aria-hidden','true');
 overlay.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:49';
 document.body.append(overlay);
 const fx=overlay.getContext('2d'),colors=['#ffdc8c','#8ffff0','#fff5e0','#ffb1db'];
 const particles=[],stars=Array.from({length:64},()=>[Math.random(),Math.random(),Math.random()*6.28]);
 let last=0,prev=0,dirty=false;
 const still=()=>document.hidden||document.body.classList.contains('quietV');
 function clear(){fx.clearRect(0,0,innerWidth,innerHeight);particles.length=0;dirty=false}
 function resize(){
  const d=Math.min(devicePixelRatio,1.35);overlay.width=innerWidth*d;overlay.height=innerHeight*d;fx.setTransform(d,0,0,d,0,0);clear()
 }
 resize();addEventListener('resize',resize);document.addEventListener('visibilitychange',clear);
 function emit(x,y,n){
  if(still())return;
  const time=performance.now();
  for(let i=0;i<n;i++){
   const a=Math.random()*Math.PI*2,r=(n>3?110:27)*(.3+Math.random());
   particles.push({x,y,dx:Math.cos(a)*r,dy:Math.sin(a)*r-15,born:time,life:380+Math.random()*480,c:colors[i%4],size:1+Math.random()*2.5})
  }
  if(particles.length>135)particles.splice(0,particles.length-135)
 }
 document.addEventListener('pointermove',e=>{
  if(performance.now()-last<28||still()||e.target.closest('input,textarea'))return;
  last=performance.now();emit(e.clientX,e.clientY,2)
 },{passive:true});
 document.addEventListener('pointerdown',e=>{
  const tile=e.target.closest('.g,.wpanel');if(!tile||still())return;
  const r=tile.getBoundingClientRect();tile.style.setProperty('--x',e.clientX-r.left+'px');tile.style.setProperty('--y',e.clientY-r.top+'px');
  if(!e.target.closest('input,textarea'))emit(e.clientX,e.clientY,18)
 },{passive:true});
 document.addEventListener('change',e=>{
  if(e.target.type==='checkbox'&&e.target.checked){const r=e.target.getBoundingClientRect();emit(r.left+10,r.top+10,40)}
 },true);
 function spark(c,x,y,r,color){
  c.fillStyle=color;c.beginPath();c.moveTo(x-r,y);c.lineTo(x-r*.2,y-r*.2);c.lineTo(x,y-r*1.55);c.lineTo(x+r*.2,y-r*.2);c.lineTo(x+r,y);c.lineTo(x+r*.2,y+r*.2);c.lineTo(x,y+r*1.55);c.lineTo(x-r*.2,y+r*.2);c.closePath();c.fill()
 }
 return (t,w,h,mx,my)=>{
  if(still()){clear();return}
  ctx.save();
  const count=w<660?30:stars.length,points=[];
  for(let i=0;i<count;i++){
   const [u,v,a]=stars[i],x=u*w+40*Math.cos(t*.19+a)+mx*65,y=v*h+34*Math.sin(t*.27+a)+my*65;
   points.push([x,y]);ctx.globalAlpha=.42+.37*Math.sin(t*1.55+a);spark(ctx,x,y,1.4+1.8*Math.sin(a)**2,colors[i%4]);
   for(let j=0;j<i;j++){
    const [p,q]=points[j],dist=(x-p)**2+(y-q)**2;
    if(dist>16000)continue;
    ctx.globalAlpha=.22*(1-dist/16000);ctx.strokeStyle='#9fffe8';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(p,q);ctx.stroke()
   }
  }
  for(let i=0;i<3;i++){
   const f=(t*.105+i/3)%1,x=f*(w+400)-150,y=h*(.12+i*.26)+f*115;
   const g=ctx.createLinearGradient(x-160,y-28,x,y);g.addColorStop(0,'transparent');g.addColorStop(1,colors[i]);ctx.globalAlpha=.53;
   ctx.strokeStyle=g;ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(x-160,y-28);ctx.lineTo(x,y);ctx.stroke();spark(ctx,x,y,3,colors[i])
  }
  ctx.restore();
  if(!particles.length&&!dirty)return;
  const time=performance.now();if(time-prev<15)return;prev=time;
  fx.clearRect(0,0,w,h);dirty=particles.length>0;fx.globalCompositeOperation='lighter';
  for(let i=particles.length-1;i>=0;i--){
   const p=particles[i],age=(time-p.born)/p.life;if(age>=1){particles.splice(i,1);continue}
   const f=1-(1-age)**3;fx.globalAlpha=(1-age)**1.7;
   spark(fx,p.x+f*p.dx,p.y+f*p.dy+age*age*32,p.size*(1-age*.6),p.c)
  }
 }
}
