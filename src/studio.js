/* The homepage is a directory. Its motion only illustrates each question,
   independently of the datasets and calculations in the lab. */
function setupStudio(){
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const pause=$('motionToggle'),area=$('particleField'),note=$('sceneNote');
 const header=document.querySelector('.bar');
 let top=false,visible=true,frozen=reduce.matches;
 const motion=particleScene(area);
 // Confine the moving reflection to the handled surface.
 document.addEventListener('pointermove',e=>{
  if(frozen||e.pointerType!=='mouse')return;
  const target=e.target.closest?.('.modes,.vxDrag,.vxPicks');
  if(!target)return;
  const b=target.getBoundingClientRect();
  const x=Math.min(1,Math.max(0,(e.clientX-b.left)/b.width));
  target.style.setProperty('--shine',Math.round(100*x)+'%');
 },{passive:true});
 const labels=['细胞示意　·　拖动旋转','初筛示意　·　从 25 种里选 3 种','反应示意　·　50 个基因','分支示意　·　两条发育路径','实验示意　·　9 组搭配'];
 const buttons=[...document.querySelectorAll('.moreLinks button')];
 buttons.forEach(b=>b.onclick=()=>{
  const show=b.getAttribute('aria-expanded')!=='true';
  for(const trigger of buttons){
   const open=trigger===b&&show;
   trigger.setAttribute('aria-expanded',String(open));
   $(trigger.getAttribute('aria-controls')).hidden=!open;
  }
  document.body.classList.toggle('expandedHome',show);
  if(show)requestAnimationFrame(()=>{
   const target=$(b.getAttribute('aria-controls'));
   if(target.getBoundingClientRect().bottom>innerHeight-15){
    b.closest('.lower').scrollIntoView({behavior:frozen?'instant':'smooth',block:'start'});
   }
  });
 });
 function sync(){
  document.body.toggleAttribute('data-frozen',frozen);
  pause.setAttribute('aria-label',frozen?'开启动效':'暂停动效');
  pause.title=pause.getAttribute('aria-label');
  pause.querySelector('use').setAttribute('href',frozen?'#u-start':'#u-pause');
  motion.activity(top&&visible&&!document.hidden,frozen);
 }
 if(!motion.ready)area.parentElement.hidden=true;
 pause.onclick=()=>{frozen=!frozen;sync()};
 reduce.addEventListener('change',()=>{frozen=reduce.matches;sync()});
 document.addEventListener('visibilitychange',sync);
 window.addEventListener('scroll',()=>header.classList.toggle('scrolled',scrollY>8),{passive:true});
 if('IntersectionObserver' in window){
  const io=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync()});
  io.observe(area);
 }
 let cue=0,shown=0;
 const select=(value,immediate=false)=>{
  clearTimeout(cue);
  const update=()=>{
   shown=value;
   motion.shape(value);
   note.textContent=labels[value];
   $('cycleScene').setAttribute('aria-label',labels[value]+'，点击切换示意');
  };
  if(immediate||frozen)update();else cue=setTimeout(update,value?94:160);
 };
 const cycle=()=>select((shown+1)%labels.length,true);
 $('cycleScene').onclick=cycle;
 let touch=null;
 area.addEventListener('pointerdown',e=>{if(e.isPrimary&&e.button===0)touch=[e.clientX,e.clientY]});
 area.addEventListener('pointermove',e=>{
  if(touch&&e.isPrimary&&Math.hypot(e.clientX-touch[0],e.clientY-touch[1])>=7)touch=null;
 });
 area.addEventListener('pointerup',e=>{
  if(touch&&e.isPrimary&&Math.hypot(e.clientX-touch[0],e.clientY-touch[1])<7)cycle();
  touch=null;
 });
 area.addEventListener('pointercancel',()=>{touch=null});
 area.addEventListener('lostpointercapture',()=>{touch=null});
 for(const link of $('useGrid').querySelectorAll('a')){
  const n=Number(link.dataset.idx)+1;
  link.onpointerenter=e=>{if(e.pointerType==='mouse'&&!frozen)select(n)};
  link.onfocus=()=>{if(link.matches(':focus-visible'))select(n,true)};
 }
 $('useGrid').onpointerleave=()=>select(0);
 $('useGrid').addEventListener('focusout',()=>select(0));
 area.addEventListener('keydown',e=>{
  if(e.key===' '){e.preventDefault();pause.click()}
  if(e.key==='Enter'){e.preventDefault();cycle()}
 });
 return {route(view,hash){
  top=view==='home';
  if(!top)select(0,true);
  if(top)setStudyPath(hash==='uses/lab'?'lab':'case');
  sync();
 }};
}

/* Five point distributions share one camera. Coordinates are precomputed;
   only the visible, active scene requests frames. */
function particleScene(canvas){
 const ctx=canvas.getContext('2d');
 if(!ctx)return {ready:false,activity(){},shape(){}};
 const TAU=Math.PI*2,PI=Math.PI;
 const N=10400,params=5,total=N*params;
 let seed=4517;
 const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const sin=Math.sin,cos=Math.cos,sqrt=Math.sqrt;
 const sheets=[],lerp=(a,b,t)=>a+(b-a)*t;
 function build(kind){
  const data=new Float32Array(total);
  for(let i=0,j=0;i<N;i++,j+=params){
   let x,y,z,a,r,part;
   // Dotted cell envelope, denser nucleus, and suspended specks.
   if(kind===0){
    const layer=i<7980?0:i<9840?1:2;
    const id=layer===0?i:i-7980;
    const columns=layer===0?140:62;
    const t=(Math.floor(id/columns)+.5)/(layer===0?57:30);
    const u=(id%columns+.36*cos(t*14))/columns*TAU;
    const v=t*PI+.092*cos(3*u+t*5)*sin(t*PI)+.19*sin(u*2-t*8)*sin(t*PI);
    const ax=cos(u)*sin(v),ay=cos(v),az=sin(u)*sin(v);
    let rr=.988+.073*sin(3.7*ax+1.7*az-.38)*cos(3*ay+2.3*az)+.033*cos(ay*6+az*2.7)*sin(3.5*ax+az);
    if(layer===1)rr*=.395;
    if(layer===2)rr=rnd()<.82 ? .43+rnd()*.63:1+rnd()*.18;
    x=rr*ax*1.045+(layer===1 ? .11:0);
    y=rr*ay*.95+(layer===1?-.07:0);
    z=rr*az;
    a=layer===1 ? .95:layer===2 ? .3+rnd()*.36:.64+.24*cos(u*2+v*4);
    r=layer===1 ? .84:layer===2 ? .3+rnd()*.96:.72;
   }else if(kind===1){
    // 25 groups. The three highlighted groups are illustrative only.
    part=i%25;
    const col=part%5,row=Math.floor(part/5);
    const t=i*.7728+part*7.14,v=Math.acos(1-2*rnd());
    const picked=part===3||part===11||part===19;
    const size=picked ? .168:.153;
    x=(col-2)*.373+cos(t)*sin(v)*size;
    y=(row-2)*.373+cos(v)*size;
    z=sin(t)*sin(v)*size+(picked ? .22:0);
    a=picked ? .98:.24;r=picked?1.08:.7;
   }else if(kind===2){
    // One folded line per gene. This is not an expression plot.
    part=i%50;
    const u=(Math.floor(i/50)/207-.5)*2,t=(part/49-.5)*2;
    x=u*1.06;
    y=.18*sin(5.1*u+2*t)+.2*cos(3.4*u-2*t)-.18*u+.34*t;
    z=.53*t+.27*sin(u*2.1+t)*cos(5*u);
    a=.48+.25*cos(5*t+u*3);r=.7+.13*sin(t*4+2);
   }else if(kind===3){
    const band=Math.floor(i/200),side=band%2?1:-1,t=(i%200)/199;
    const v=band*PI/26+3.3*t-.31*cos(t*TAU+side);
    const radius=.174+.057*cos(t*TAU*1.9);
    x=t*1.91-.956;
    y=side*.55*(.5+.5*Math.tanh((t-.55)*6))+cos(v)*radius+.079*sin(t*TAU);
    z=sin(v)*radius+.13*cos(t*TAU);
    a=side===1 ? .3:.77;r=.76;
   }else{
    const tank=i%9,idx=Math.floor(i/9),t=idx*2.399963,v=sqrt(idx/1156),u=cos(t)*v,l=sin(t)*v;
    x=(tank%3-1)*.63+.268*u;
    y=(Math.floor(tank/3)-1)*.63+.268*l;
    z=.16*(1-v*v)+.02*sin(v*24);
    a=(.3+.65*(.5+.5*sin(tank*5+2)))*(.74+.26*cos(v*26));r=.72;
   }
   data[j]=x;data[j+1]=y;data[j+2]=z;data[j+3]=a;data[j+4]=r;
  }
  return data;
 }
 sheets[0]=build(0);
 let target=0,now=0,mixing=1,previous=0,phase=.46,angle=-.57,zoom=1,originAngle=angle,originZoom=1;
 const start=new Float32Array(total),live=sheets[0].slice();
 let active=false,paused=false,frame=0,width=0,height=0,scale=1,drag=null,rotation=0,velocity=0,tilt=.1;
 let aim=null,press=null;
 let yaw=phase,pitch=tilt,startYaw=yaw,startPitch=pitch;
 let diagramYaw=0,diagramPitch=0;
 function rotate(dx,dy){
  if(target===0){rotation+=dx;tilt+=dy}
  else{diagramYaw+=dx;diagramPitch+=dy}
 }
 const yawGoal=()=>target===0?phase+rotation:diagramYaw+.065*sin(now*.8);
 const pitchGoal=()=>target===0?tilt:diagramPitch+.05*cos(now*.59);
 // Preserve the current view when an in-flight transition changes direction.
 // Never unwind all the turns accumulated while the browser was left open.
 const align=(current,goal)=>goal+Math.atan2(sin(current-goal),cos(current-goal));
 const angles=[-.57,0,-.12,-.09,0],zooms=[1,.96,.98,1.01,.98];
 function shape(type){
  if(type===target)return;
  if(!sheets[type])sheets[type]=build(type);
  target=type;start.set(live);mixing=0;
  diagramYaw=diagramPitch=0;
  startYaw=align(yaw,yawGoal());startPitch=align(pitch,pitchGoal());
  velocity=0;
  originAngle=angle;originZoom=zoom;
  if(paused||!active){mixing=1;live.set(sheets[type]);angle=angles[type];zoom=zooms[type];paint()}
 }
 function resize(){
  if(!active)return;
  width=canvas.clientWidth;height=canvas.clientHeight;
  if(!width||!height)return;
  scale=Math.min(window.devicePixelRatio||1,2);
  canvas.width=Math.round(width*scale);canvas.height=Math.round(height*scale);
  ctx.setTransform(scale,0,0,scale,0,0);paint();
 }
 function paint(){
  if(!width||!height)return;
  const max=Math.min(width,height);
  const R=max*(width<500&&height<320 ? .409:.381)*zoom;
  ctx.clearRect(0,0,width,height);ctx.fillStyle='#1e42ef';
  const cx=width*.5,cy=height*.493;
  const s=sin(angle),c=cos(angle);
  const progress=mixing<1?1-(1-mixing)**3:1;
  yaw=lerp(startYaw,yawGoal(),progress);pitch=lerp(startPitch,pitchGoal(),progress);
  const st=sin(yaw),ct=cos(yaw),sp=sin(pitch),cp=cos(pitch);
  const small=max<360,step=small?2:1;
  for(let i=0;i<N;i+=step){
   // Alternate even/odd samples so all groups remain present on phones.
   const j=(small&&i%4?i+1:i)*params;
   let x=live[j],y=live[j+1],z=live[j+2];
   const X=x*ct+z*st,Z=z*ct-x*st;
   const Y=y*cp+Z*sp,D=Z*cp-y*sp;
   const k=R*(1+D*.094);
   let px=cx+(c*X-s*Y)*k,py=cy+(s*X+c*Y)*k;
   if(aim){
    const dx=px-aim.x,dy=py-aim.y;
    const impact=1-(dx*dx+dy*dy)/(.082*R*R);
    if(impact>0){px+=dx*.42*impact*impact;py+=dy*.42*impact*impact}
   }
   if(press){
    const dx=px-press.x,dy=py-press.y,dist=sqrt(dx*dx+dy*dy);
    const t=(now-press.t),radius=dist/R;
    const d=(radius-t*2.75)*9;
    if(Math.abs(d)<3){
     const wave=(1-t)*Math.exp(-d*d*.67)*.12/(.28+radius);
     px+=dx*wave;py+=dy*wave;
    }
   }
   const strength=(1+.5*D)*(small?1.4:1);
   const b=live[j+4]*(small?1.21:1.2+.0037*R)*(1+.23*D);
   ctx.globalAlpha=Math.max(.05,Math.min(1,live[j+3]*strength));
   ctx.fillRect(px-b*.5,py-b*.5,b,b);
  }
 }
 function draw(t){
  const dt=Math.min(.08,(t-previous)*.001);
  if(dt>=(mixing<1||drag||press ? .014:.032)){
   now+=dt;previous=t;
   if(!drag){
    phase+=dt*.108;rotate(velocity*dt,0);velocity*=Math.exp(-dt*3.4);
   }
   if(press&&now-press.t>1)press=null;
   if(mixing<1){
    mixing=Math.min(1,mixing+dt*1.62);
    const response=1-(1-mixing)**3;
    angle=lerp(originAngle,angles[target],response);zoom=lerp(originZoom,zooms[target],response);
    const dest=sheets[target];
    for(let i=0,j=0;i<N;i++,j+=params){
     const m=Math.max(0,Math.min(1,(mixing-(i%29)*.006)*1.21));
     const ease=m*m*(3-2*m);
     for(let d=0;d<params;d++)live[j+d]=lerp(start[j+d],dest[j+d],ease);
    }
   }
   paint();
  }
  frame=requestAnimationFrame(draw);
 }
 function activity(show,frozen){
  active=show;paused=frozen;
  if(frame)cancelAnimationFrame(frame);
  frame=0;
  if(paused||!active){
   press=null;aim=null;velocity=0;drag=null;
   if(mixing<1){mixing=1;live.set(sheets[target]);angle=angles[target];zoom=zooms[target]}
  }
  if(!active)return;
  resize();
  if(!paused){previous=performance.now();frame=requestAnimationFrame(draw)}
 }
 if('ResizeObserver' in window)new ResizeObserver(resize).observe(canvas);
 else window.addEventListener('resize',resize);
 function locate(e){
  const r=canvas.getBoundingClientRect();
  return {x:e.clientX-r.left,y:e.clientY-r.top};
 }
 canvas.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  drag={x:e.clientX,y:e.clientY,time:e.timeStamp};aim=null;velocity=0;
  if(!paused)press={...locate(e),t:now};
  canvas.setPointerCapture(e.pointerId);
 });
 canvas.addEventListener('pointermove',e=>{
  if(!e.isPrimary)return;
  if(drag){
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y,dt=Math.max(12,e.timeStamp-drag.time);
   rotate(dx*.01,-dy*.008);
   velocity=Math.max(-3,Math.min(3,dx*9/dt));
   drag={x:e.clientX,y:e.clientY,time:e.timeStamp};
   if(paused)paint();
  }else if(!paused&&e.pointerType==='mouse')aim=locate(e);
 });
 canvas.addEventListener('pointerleave',()=>{aim=null});
 canvas.addEventListener('lostpointercapture',()=>{drag=null});
 canvas.addEventListener('keydown',e=>{
  const dx=Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft');
  const dy=Number(e.key==='ArrowDown')-Number(e.key==='ArrowUp');
  if(dx||dy){e.preventDefault();rotate(.22*dx,-.22*dy);paint()}
 });
 return {ready:true,activity,shape};
}
