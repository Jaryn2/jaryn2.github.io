// Render at a fixed pixel density, scaling with nearest-neighbor sampling.
(() => {
'use strict';
const canvas=document.querySelector('#drive');
if(!canvas)return;
const g=canvas.getContext('2d',{alpha:false});
if(!g)return;
const pause=document.querySelector('#pause'),motion=matchMedia('(prefers-reduced-motion: reduce)');
const {min,max,sin,cos,abs,pow,sqrt,PI,exp}=Math;
let W,H,x,y,tx,ty,force=0,target=0,clock=0,last=0,raf=0,visible=true,paused=motion.matches;
function seed(n){return ()=>{n=Math.imul(1664525,n)+1013904223|0;return (n>>>0)/4294967296}}
function grad(ctx,h,stops){let gr=ctx.createLinearGradient(0,0,0,h);for(let [p,col] of stops)gr.addColorStop(p,col);return gr}
function layer(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')}
function pixelScene(t){
 const w=Math.round(W/max(W/520,min(2.65,W/188))),h=Math.round(H*w/W);
 const z=min(w,h),M=w/2,round=Math.round,floor=Math.floor;
 if(pixelScene.w!==w||pixelScene.h!==h){pixelScene.w=w;pixelScene.h=h;pixelScene.q=layer(w,h)}
 let q=pixelScene.q;
 const ux=(x/W-.5)*force,uy=(y/H-.5)*force;
 const box=(a,b,d,e,col)=>{q.fillStyle=col;q.fillRect(round(a),round(b),round(d),round(e))};
 const sky=stops=>box(0,0,w,h,grad(q,h,stops));
 const glow=(a,b,r,col)=>{let f=q.createRadialGradient(a,b,0,a,b,r);f.addColorStop(0,col);f.addColorStop(1,col.slice(0,7)+'00');box(a-r,b-r,r*2,r*2,f)};
 function line(a,b,d,e,sz=1){
  let len=max(1,Math.ceil(max(abs(d-a),abs(e-b))));
  for(let i=0;i<=len;i++)q.rect(round(a+(d-a)*i/len),round(b+(e-b)*i/len),sz,sz)
 }
 function disc(a,b,r,col,aspect=1){
  let l=floor(r*aspect);
  for(let j=-l;j<=l;j++){let len=round(sqrt(max(0,r*r-j*j/(aspect*aspect))));box(a-len,b+j,len*2+1,1,col)}
 }
 function stars(count,lim){
  let r=seed(123);
  for(let i=0;i<count;i++){
   let a=r()*w-ux*9,b=r()*h*lim-uy*6;
   q.globalAlpha=.56+.42*sin(t*(.9+r())+i*3);
   box(a,b,1,1,i%3?'#ffebd3':'#6dcaff');
   if(i%13===0){box(a-1,b,3,1,'#d8f6ff');box(a,b-2,1,5,'#d8f6ff')}
  }
  q.globalAlpha=1
 }
 function drift(){
  const horizon=round(.62*h),vanish=M+ux*w*.24,r=floor(.141*z);
  sky([[0,'#150834'],[.26,'#521270'],[.45,'#d42b89'],[.65,'#ff984a'],[1,'#320e5a']]);stars(92,.41);
  let sun=M-ux*.11*w,level=h*.564-uy*6;
  glow(sun,level,r*1.7,'#ff6a297f');
  for(let j=-r;j<=r;j++){
   let width=round(sqrt(r*r-j*j)),n=(j+r)/(2*r);
   if(n>.33&&(j+r)%6<round(3*n))continue;
   box(sun-width,level+j,2*width,1,n<.2?'#ffed88':n<.4?'#ffb659':n<.53?'#ff8253':n<.68?'#ff5573':'#ff2b9a')
  }
  function landscape(){
   for(let n=0;n<3;n++){
    const color=['#ca348d','#6d1e82','#230e52'][n];
    let start=0,top;
    for(let i=0;i<=w;i++){
     const u=(i+ux*(3+n*9))/w,b=abs(u-.5);
     const ridge=round(horizon-h*(.048+.22*b+.055*sin(17*u+n)+.018*cos(u*64)+.008*sin(u*143)-.029*n));
     const next=max(ridge,round(h*(.62-b*.52)));
     if(i===0){top=next;continue}
     if(i!==w&&next===top)continue;
     box(start,top,i-start,h,color);
     if(n===2)box(start,top,i-start,1,'#fc4fa1');
     start=i;top=next;
    }
   }
   box(0,horizon,w,h,grad(q,h,[[.6,'#76197b'],[.81,'#2a0c59'],[1,'#0e0a30']]));
   // Grid rays are opaque. Combine adjacent pixels on each scanline,
   // keeping the same sampling and rounding as line() at every slope.
   q.fillStyle='#f152cc';
   for(let j=-19;j<20;j++){
    const dx=M+j*w*.126-vanish,dy=h-horizon,steps=max(1,Math.ceil(max(abs(dx),dy)));
    let left=round(vanish),right=left,row=horizon;
    for(let i=1;i<=steps;i++){
     const px=round(vanish+dx*i/steps),py=round(horizon+dy*i/steps);
     if(py!==row||px<0||px>=w){
      q.fillRect(left,row,right-left+1,1);
      if((px<0&&dx<0)||(px>=w&&dx>0))break;
      row=py;left=right=px;
     }else{left=min(left,px);right=max(right,px)}
    }
   }
  }
  // Only the horizontal pointer offset changes the landscape and palm layers.
  function drawLayer(key,draw){
   if(ux!==0){draw();return}
   let cached=pixelScene[key];
   if(!cached||cached.width!==w||cached.height!==h){
    q=layer(w,h);
    draw();
    cached=pixelScene[key]=q.canvas;
    q=pixelScene.q;
   }
   q.drawImage(cached,0,0);
  }
  drawLayer('land',landscape);
  let road=round(w*.34);
  for(let j=0;j<16;j++){
   let u=((j+t*2.9)%16)/16;box(0,horizon+u*u*(h-horizon),w,1,'#de2eae')
  }
  function pavement(){
   for(let j=horizon;j<h;j++){
    const u=(j-horizon)/(h-horizon),a=vanish*(1-u)+M*u,d=road*u+2;
    box(a-d,j,2*d,1,'#160b35');
    for(const s of [-1,1]){
     box(a+s*d,j,1+u*3,1,'#ff57a7');
     box(a+s*d*.92,j,1,1,'#87369d');
    }
   }
  }
  drawLayer('road',pavement);
  for(let j=horizon;j<h;j++){
   const u=(j-horizon)/(h-horizon);
   if((1/(u+.028)+t*5)%2<=1)continue;
   const a=vanish*(1-u)+M*u,d=road*u+2;
   for(const s of [-1,1])box(a+s*d*.44,j,1+u*4,1,'#ffd1b7')
  }
  function palm(a,b,l,s){
   let cx=a+s*l*.14;
   for(let i=0;i<l;i++)q.rect(round(a+s*.14*l*pow(i/l,2)),round(b-i),round(l*.07-i*.038+1),1);
   for(let j=0;j<10;j++){
    let d=(j%2?1:-1)*(.17+.35*abs(cos(j*2)))*l,bend=(.24+.36*cos(j*2.7))*l;
    for(let i=0;i<30;i++){
     let u=i/30,v=(i+1)/30,x0=cx+u*d,y0=b-l-u*bend+.36*l*u*u;
     line(x0,y0,cx+v*d,b-l-v*bend+.36*l*v*v,2);
     if(i%2===0)line(x0,y0,x0+d*.096,y0+(1-u)*l*.165+1,max(1,round(l*.02)))
    }
   }
  }
  function trees(){
   q.beginPath();
   for(let s of [-1,1])for(let i=0;i<4;i++){
    let u=.45-i*.074; palm(M+s*w*u-ux*17,h*(.73-i*.027),z*.295*pow(.67,i),-s)
   }
   q.fillStyle='#190b36';
   q.fill();
  }
  drawLayer('trees',trees);
  let a=round(M+ux*w*.265),b=round(h*(.783+.043*uy)),s=min(z*.32,w*.265)/84;
  const car=(x0,y0,l,d,color)=>box(a+x0*s,b+y0*s,max(1,l*s),max(1,d*s),color);
  disc(a,b+6*s,42*s,'#fe198a',.1);disc(a,b+4*s,43*s,'#070626',.104);
  for(let j=-23;j<=3;j++){
   let half=j<-12?22+(j+23)*1.18:j>0?37:41;
   car(-half,j,half*2,1.6,j<-20?'#ff93b2':j<-12?'#220c43':j<-8?'#c71d6e':j<-2?'#350f46':'#0b0827')
  }
  for(let dir of [-1,1]){
   car(dir*33-5,1,10,5,'#090619');car(dir*35-5,-15,10,3,'#ff316d');
   for(let j=0;j<3;j++){
    let l=dir*(19+j*8);
    car(l-3.5,-9,7,5,'#ff0d4b');car(l-3,-8,6,2,'#fff2ae')
   }
   glow(a+dir*26*s,b-7*s,10*s,'#ff366e80')
  }
  for(let j=0;j<4;j++){car(-21-j*1.6,-20+j*2,42+j*3.2,1,'#7b2772')}
  car(-38,-15,76,1.5,'#200c3a');car(-39,-16,78,1,'#ff9aa1');
  car(-35,-1,70,1,'#76245f');car(-30,-13,60,1,'#fb5caa');car(-41,-11,82,1,'#fda5bd');car(-7,-6,14,5,'#fee9be');car(-4,-5,8,2,'#50133c');
  car(-37,0,74,1,'#f01c77')
 }
 drift();
 g.imageSmoothingEnabled=false;
 g.drawImage(q.canvas,0,0,W,H);
}
function run(){
 if(raf||paused||!visible||document.hidden)return;
 raf=requestAnimationFrame(frame);
}
function frame(time){
 raf=0;
 if(paused||!visible||document.hidden)return;
 const dt=min(60,time-last);
 if(dt>=30){
   last=time;clock+=dt/1000;
   const ease=1-exp(-dt*.012);
   x+=(tx-x)*ease;y+=(ty-y)*ease;force+=(target-force)*ease;
   pixelScene(clock);
 }
 run();
}
function size(){
 W=canvas.width=canvas.offsetWidth;H=canvas.height=canvas.offsetHeight;
 x=tx=W/2;y=ty=H/2;target=force=0;
 if(W&&H)pixelScene(clock);
}
function setPause(value){
 paused=value;
 pause.hidden=false;
 pause.setAttribute('aria-label',paused?'Play highway animation':'Pause highway animation');
 pause.setAttribute('title',pause.getAttribute('aria-label'));
 pause.classList.toggle('paused',paused);
 run();
}
function steer(e){
 const box=canvas.getBoundingClientRect();
 tx=e.clientX-box.left;ty=e.clientY-box.top;target=1;
}
const hero=canvas.parentElement;
hero.addEventListener('pointermove',steer,{passive:true});
hero.addEventListener('pointerdown',steer,{passive:true});
hero.addEventListener('pointerleave',()=>target=0);
hero.addEventListener('pointercancel',()=>target=0);
hero.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')target=0});
motion.addEventListener('change',e=>setPause(e.matches));
pause.addEventListener('click',()=>setPause(!paused));
document.addEventListener('visibilitychange',run);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;run()}).observe(canvas);
new ResizeObserver(size).observe(canvas);
size();setPause(paused);
})();
