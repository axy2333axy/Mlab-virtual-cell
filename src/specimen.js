/* A depth-projected point model for the teaching interface. No images,
   inferred morphology, or hidden measurements go into the geometry. */
const specimenRange={growth:200,expression:8};
let cellSurface;
function specimenLayers(){
 if(cellSurface)return cellSurface;
 const {sin,cos,PI}=Math,TAU=PI*2;
 function clouds(columns,rings,nucleus){
  const points=new Float32Array(columns*rings*4);
  let id=0;
  for(let row=0;row<rings;row++){
   const lat=PI*(row+.5)/rings;
   for(let col=0;col<columns;col++){
    const u=TAU*(col+.35*sin(3.1*lat))/columns;
    const v=lat+(.113*sin(3*u+lat*2.8)+.165*sin(u*2-lat*2.73))*sin(lat);
    const x=cos(u)*sin(v),y=cos(v),z=sin(u)*sin(v);
    const r=nucleus ? .97+.11*cos(2.86*x+3*z)*sin(y*3.5)+.05*sin(5*y+z*4):
      .988+.065*sin(3.1*x+z*2.66+.28)*cos(3.2*y+2.1*z)+.042*cos(y*4.8+z*3.1)*sin(3.6*x+z);
    points[id++]=r*x*1.026;
    points[id++]=r*y*.963;
    points[id++]=r*z;
    points[id++]=.69+.25*sin(u*2-v*4);
   }
  }
  return points;
 }
 return cellSurface={shell:clouds(110,51,false),core:clouds(58,29,true),bud:clouds(44,23,false),kernel:clouds(24,15,true)};
}
// All three panels use identical surface geometry and camera angles.
function paintSurface(ctx,x,y,r,options={}){
 const {sub=false,nuc=true,shade=1,offsetX=0,offsetY=0,time=0,age=2,
  ko=false,paused=false,stage=0,dose,impact,blue='#2145de'}=options;
 const {sin,cos,sqrt,abs,min,max}=Math,A=specimenLayers(),clip=v=>min(1,max(0,v));
 const a=-.56+.08*offsetX,ts=sin(a),tc=cos(a);
 const active=stage===1&&!ko&&!paused&&age<1.6&&!sub;
 const wave=active?clip((age-.14)/1.11)*2.6:0;
 const ux=impact?.x??0,uy=impact?.y??1;
 ctx.fillStyle=ko&&sub&&!stage?'#334787':blue;
 function project(pts,inner,scale,az,el){
  const co=cos(az),so=sin(az),cp=cos(el),sp=sin(el);
  const side=(inner ? .068:0)*r,depth=inner?1:.79;
  const stroke=inner?max(.78,min(1.65,r*.0089)):sub?max(.65,min(1,r*.024)):max(.79,min(1.57,r*.0085));
  for(let i=0;i<pts.length;i+=4){
   const X=pts[i]*co+pts[i+2]*so,Z=pts[i+2]*co-pts[i]*so;
   const Y=pts[i+1]*cp+Z*sp,D=Z*cp-pts[i+1]*sp;
   const p=scale*(1+.074*D);
   let px=(tc*X-ts*Y)*p+side,py=(ts*X+tc*Y)*p-side*.7;
   let alpha=(inner ? .99:pts[i+3]*depth)*(.94+D*.46);
   let b=stroke*(1+.23*D);
   if(active){
    const dx=px/r-ux,dy=py/r-uy,spread=sqrt(dx*dx+dy*dy)-wave;
    if(abs(spread)<.38){
     const weight=1-abs(spread)/.38;
     b*=1+.57*weight;
     alpha+=.34*weight;
    }
   }
   // Refract the same 3-D points through the small lens being dragged.
   if(dose&&!sub&&!paused){
    const dx=x+px-dose.x,dy=y+py-dose.y,dsq=(dx*dx+dy*dy)/1156;
    if(dsq<1){
     const bend=.69*(1-dsq)**2;
     px+=dx*bend;py+=dy*bend;
     b*=1+bend*.6;
    }
   }
   ctx.globalAlpha=clip(shade*alpha);
   ctx.fillRect(x+px-b*.5,y+py-b*.5,b,b);
  }
 }
 project(sub?A.bud:A.shell,false,r,.48+time*.115+.28*offsetX,.13+.2*offsetY);
 if(nuc&&(!ko||sub))project(sub?A.kernel:A.core,true,r*.38,.92-time*.17+offsetX*.46,.42+.23*offsetY);
 ctx.globalAlpha=1;
}
const fateLabels=m=>m.lh?['分化受阻','可能减少','未定']:['未定','发育受阻','可能增加'];
function drawSpecimen(canvas,m,stage,impact){
 const ctx=canvas.getContext('2d');
 if(!ctx)return {destroy(){},stopMotion(){},inspect(){},drag(){return false},replay(){},control(){}};
 const {ko,effect,gem,combo}=visualConfig(m,stage);
 const {sin,cos,sqrt,abs,PI,round,min,max}=Math,TAU=PI*2;
 const annotation=$('vxAnnotation'),original=stage;
 const blue='#2145de',ink='#15181e',light='#656a74';
 const clip=v=>min(1,max(0,v)),ease=t=>{const k=clip(t);return k*k*(3-2*k)};
 let width=0,height=0,frame=0,limiter=0,visible=true,paused=false,destroyed=false;
 let time=0,age=0,aim=null,dose=null,key=m.key;
 let geometry;
 let noteBox=null;
 let offsetX=0,offsetY=0,fixed='';
 const rowsById=m.rows?new Map(m.rows.map(r=>[r.j,r])):null;
 function circle(x,y,r,fill,stroke='',weight=1){
  if(r<=0)return;
  ctx.beginPath();ctx.arc(x,y,r,0,TAU);
  if(fill){ctx.fillStyle=fill;ctx.fill()}
  if(stroke){ctx.lineWidth=weight;ctx.strokeStyle=stroke;ctx.stroke()}
 }
 function line(x,y,x1,y1,color,size=1){
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x1,y1);
  ctx.lineWidth=size;ctx.strokeStyle=color;ctx.stroke();
 }
 function txt(x,y,text,color,size,weight=600,align='center'){
  ctx.font=weight+' '+size+'px "Segoe UI","PingFang SC","Microsoft YaHei UI","Microsoft YaHei",sans-serif';
  ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(text,x,y);
 }
 function pulseColor(a){return 'rgba(35,66,216,'+clip(a)+')'}
 function point(a,r,x=0,y=0){return [x+cos(a)*r,y+sin(a)*r]}
 function projection(x,y,r,sub=false,nuc=true,shade=1){
  paintSurface(ctx,x,y,r,{sub,nuc,shade,offsetX,offsetY,time,age,ko,paused,stage,dose,impact,blue});
 }
 // Dock the readout in the free margin, keeping the model visible.
 function note(keyName,content,anchor){
  if(fixed!==keyName||!noteBox){
   fixed=keyName;annotation.innerHTML=content;
   const pin=annotation.firstElementChild;
   const compact=width<570||width<1.63*height;
   const side=anchor&&anchor[0]<width*.5?-1:1;
   const margin=compact?5:13;
   const boxWidth=compact?Math.min(91,width*.23):Math.min(180,width*.221);
   const center=side===1?width-margin-boxWidth/2:margin+boxWidth/2;
   const high=!anchor||anchor[1]<height*.5;
   let ypos=compact?(high?height*.151:height*.846):anchor?max(46,min(height-46,anchor[1])):height*.21;
   pin.classList.toggle('smallPin',compact);
   pin.style.left=center+'px';pin.style.top=ypos+'px';pin.style.width=boxWidth+'px';
   noteBox={side,ypos,x:side===1?center-boxWidth/2:center+boxWidth/2,compact};
  }
  if(!anchor||noteBox.compact)return;
  const [px,py]=anchor,{x,side,ypos}=noteBox;
  const end=x-side*2,tip=px+side*10;
  if(side*(end-tip)>0){
   ctx.beginPath();ctx.moveTo(px+side*7,py);ctx.lineTo(tip,py);
   ctx.lineTo(end-side*12,ypos);ctx.lineTo(end,ypos);
   ctx.strokeStyle='#9096a9a9';ctx.lineWidth=.86;ctx.stroke();
  }
 }
 function dna(x,y,r,f){
  ctx.save();ctx.translate(x,y);ctx.rotate(-.68);
  circle(0,0,r*.55,'#fcfdffdb');
  const w=r*.43;
  for(let i=-10;i<=10;i++){
   const a=i*.41+time*.57,k=Math.sign(i);
   const xx=sin(a)*w*.45,yy=i*w*.087+k*f*w*.22;
   if(f&&Math.abs(i)<1)continue;
   if(!(i%2))line(-xx,yy,xx,yy,'rgba(43,60,114,'+(.55-f*.33)+')',.85);
   for(const h of [-1,1])circle(xx*h,yy,max(.9,r*.022)*(1+.22*h*cos(a)),f?ink:blue);
  }
  if(f)line(-w*.6,0,w*.6,0,'rgba(22,28,46,'+f+')',1.7);
  ctx.restore();
 }
 function lineages(t){
  const tiny=width<480;
  const rootX=width*(tiny ? .17:.205),rootY=height*.46;
  const r=min(width*.134,height*.249);
  const early=[width*.51,height*.213],late=[width*.84,height*.213],plate=[width*.704,height*(tiny ? .64:.663)];
  const shift=stage?t:0;
  const nodes=[early,late,plate];
  const ready=stage===1?t:1;
  function stream(a,b,degree,id){
   const x=a[0],y=a[1],ex=b[0],ey=b[1];
   const pointAt=u=>[x+(ex-x)*u,y+(ey-y)*u*u*(3-2*u)];
   const strength=1+degree*shift;
   ctx.save();
   const shade=!stage?'#334788':degree<0?'#636d86':blue;
   ctx.beginPath();ctx.rect(0,0,width,height);
   const margin0=(id===1?r*.43:r)*1.055+1;
   ctx.moveTo(x+margin0,y);ctx.arc(x,y,margin0,0,TAU);
   ctx.moveTo(ex+r*.45+3,ey);ctx.arc(ex,ey,r*.45+3,0,TAU);
   ctx.clip('evenodd');
   for(let k=0;k<5;k++){
    ctx.beginPath();
    for(let j=0;j<=42;j++){
     const u=j/42,pt=pointAt(u);
     const wobble=(k-2)*r*.047*sin(u*PI)*cos(time*.59+u*4+k*.3);
     ctx.lineTo(pt[0],pt[1]+wobble);
    }
    ctx.lineWidth=.81;
    ctx.globalAlpha=.132+.094*strength;ctx.strokeStyle=shade;ctx.stroke();
   }
   for(let k=0;k<30;k++){
    const u=(time*.185*strength+.51+k*.0333)%1;
    const pt=pointAt(u);
    const wave=cos(k*2.37+time*.71)*sin(u*PI)*max(2,r*.086);
    ctx.globalAlpha=min(.93,.29+.43*strength);
    circle(pt[0],pt[1]+wave,(1.1+.46*sin(k*1.3))*min(1.3,max(.78,strength)),shade);
   }
   ctx.globalAlpha=.9*min(1,strength+.45);
   const [ax,ay]=pointAt(.58),[bx,by]=pointAt(.61);
   ctx.translate(bx,by);ctx.rotate(Math.atan2(by-ay,bx-ax));
   line(-5,-4,0,0,shade,1.6);line(-5,4,0,0,shade,1.6);
   ctx.restore();
  }
  const root=[rootX,rootY];
  stream(root,early,m.lh?-.33:-.59,0);stream(early,late,-.72,1);stream(root,plate,m.lh?-.5:.68,2);
  projection(rootX,rootY,r,false,true);
  dna(rootX,rootY,r,shift);
  txt(rootX,rootY+r+16,m.label+(stage?' 已关闭':' 正常'),ink,tiny?12:14,630);
  const fs=tiny?11.7:width<565?12.3:14;
  const nr=r*.43;
  nodes.forEach(([x,y],i)=>{
   const d=m.data[i],direction=fateLabels(m)[i];
   const boosted=m.lh?i===0:i===2;
   if(stage===1&&boosted)circle(x,y,nr+5,'',pulseColor(.15+.25*ready),1);
   projection(x,y,nr,true,true,stage===1&&!boosted?1-.41*t:1);
   const ty=y+nr+15;
   txt(x,ty,d.label,ink,fs,640);
   if(stage)txt(x,ty+fs+4,direction,boosted?blue:light,fs-1,540);
   else txt(x,ty+fs+4,labNum(d.base,3)+'%',light,fs-.25,560);
  });
 }
 function echoes(x,y,r){
  if(!stage||age>1.45||ko||paused)return;
  // A short wave links the drop gesture to the changed readout.
  // The interval is a visual transition and has no biological time unit.
  if(stage===1){
   const f=ease(age/.47);
   const a=impact?Math.atan2(impact.y,impact.x):PI*.5;
   for(let i=0;i<44;i++){
    const offset=.12*cos(2.4*i);
    const angle=a+offset+(combo?(i%2?1:-1)*(.31-.15*f):0);
    const distance=impact?r*(1+.08*sin(i*.9)):r+.085*r*sin(i*.9)+(height-y-r)*(1-f);
    ctx.globalAlpha=(1-ease((age-.45)*2))*.94;
    circle(...point(angle,distance,x,y),1.04,i%3?blue:ink);
   }
   ctx.globalAlpha=1;
  }
 }
 function restingGenes(x,y,r){
  const scale=min(1.36,max(.48,r/100));
  for(let j=0;j<m.genes.length;j++){
   const [a,b]=geneSite(j);
   circle(x+a*r,y+b*r,restingSize(m.start[j])*scale,'#5b6885','#fff',1.28*scale);
  }
 }
 function growth(x,y,r,t){
  const base=r*1.19;
  const bound=specimenRange.growth;
  const angle=v=>-PI/2+(v/bound)*PI*.77;
  const current=rowsById?.get(key);
  const pval=stage?current.p:100;
  const expected=stage===1?100+(pval-100)*t:pval;
  function scaleArc(rad,val,col,alpha){
   ctx.save();ctx.globalAlpha=alpha;
   ctx.beginPath();ctx.arc(x,y,rad,angle(-bound),angle(bound));
   ctx.lineWidth=3.5;ctx.strokeStyle='#dbdfe5';ctx.stroke();
   ctx.beginPath();ctx.arc(x,y,rad,angle(0),angle(val),val<0);
   ctx.lineWidth=3.5;ctx.strokeStyle=col;ctx.stroke();
   const [px,py]=point(angle(val),rad,x,y);
   circle(px,py,4.4,'white',col,2);
   ctx.restore();
  }
  for(let v=-bound;v<=bound;v+=10){
   const a=angle(v),major=v%50===0,dist=base+6;
   line(...point(a,dist,x,y),...point(a,dist+(major?7:3),x,y),major?'#575e69a1':'#8f98a966',major?1.35:.9);
   if(v%100===0)txt(...point(a,dist+(v?(width<400?23:26):16),x,y),String(v),light,width<400?10.5:12,550);
  }
  scaleArc(base,expected,stage?blue:'#717781',1);
  const name=stage?combo?labSlot(key)+' · 生长':width<570?'生长读数':labDrug(current.label):'对照生长读数';
  note('r'+key,`<div class="vxPin ${!stage?'idle':''}"><b>${name}</b><div><span>${labNum(pval,stage?1:0)}</span></div></div>`);
 }
 function marker(x,y,r,t){
  if(!stage)return;
   for(let j=0;j<36;j++){
    const a=j*TAU/36+time*.09;
    const [px,py]=point(a,r*(.56+.19*(1+sin(2*a+time*1.3))),x,y);
    circle(px,py,1.7*t,'white',blue,1);
   }
   note('rna',`<div class="vxPin"><b>GPNMB RNA</b><div><span>${labSigned(m.p)}</span></div></div>`);
 }
 function measure(){
  const cx=width*.5,cy=height*(effect||ko||gem ? .495:.519);
  const maxRad=min(width,height);
  const radius=effect?maxRad*.409:gem?maxRad*.377:max(23,(maxRad-66)/2.5);
  return {cx,cy,radius};
 }
 function paint(){
  if(!width||!height||destroyed)return;
  ctx.clearRect(0,0,width,height);
  ctx.lineCap='round';ctx.lineJoin='round';
  const t=paused?1:ease((age-(stage===1&&!ko ? .29:0))/.96);
  const {cx,cy,radius:r}=geometry;
  offsetX+=( (aim?aim.x:0)-offsetX)*.15;
  offsetY+=( (aim?aim.y:0)-offsetY)*.15;
  if(ko)lineages(t);
  else{
   const radius=r;
   if(dose)circle(cx,cy,radius*1.075,'#f6f8ff22',dose.ok?'#284de3':'#97a4c788',dose.ok?1.5:.95);
   if(effect)paintSurface(ctx,cx,cy,radius,{time,dose,offsetX,offsetY,paused,blue:'#5369b1',shade:.68});
   else projection(cx,cy,radius);
   echoes(cx,cy,radius,t);
   if(effect)restingGenes(cx,cy,radius);
   else if(gem)marker(cx,cy,radius,t);
   else growth(cx,cy,radius,t);
  }
 }
 function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(destroyed||!w||!h)return;
  const ratio=Math.min(2,devicePixelRatio||1);
  width=w;height=h;fixed=null;noteBox=null;
  canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
  ctx.setTransform(ratio,0,0,ratio,0,0);geometry=measure();
  paint();
 }
 function draw(t){
  if(destroyed||paused||!visible||document.hidden){frame=0;return}
  const step=(t-limiter)/1000;
  if(step>=((stage&&age<1.84||dose?.ok) ? .014:.032)){
   const elapsed=min(.084,step);
   time+=elapsed;age+=elapsed;limiter=t;paint();
  }
  frame=requestAnimationFrame(draw);
 }
 function schedule(){
  if(frame)cancelAnimationFrame(frame);
  frame=0;
  if(!destroyed&&visible&&!document.hidden&&!paused){limiter=performance.now();frame=requestAnimationFrame(draw)}
 }
 function onVisibility(){schedule()}
 const observer=typeof IntersectionObserver!=='undefined'?new IntersectionObserver(records=>{
  visible=records[0].isIntersecting;
  schedule();
 }):null;
 observer?.observe(canvas);
 const sizeObs=typeof ResizeObserver!=='undefined'?new ResizeObserver(resize):null;
 if(sizeObs)sizeObs.observe(canvas);else window.addEventListener('resize',resize);
 document.addEventListener('visibilitychange',onVisibility);
 canvas.onpointermove=e=>{
  if(e.pointerType!=='mouse'||!width)return;
  const r=canvas.getBoundingClientRect();
  if(!paused)aim={x:(e.clientX-r.left)*2/width-1,y:(e.clientY-r.top)*2/height-1};
 };
 canvas.onpointerleave=()=>{aim=null;if(paused)paint()};
 resize();
 if(!width)requestAnimationFrame(resize);
 return {
  stopMotion(off){paused=off;if(paused){aim=null;offsetX=offsetY=0;age=2;paint()}schedule()},
  replay(){age=0;impact=null;paint();schedule()},
  control(on){stage=on?0:original;fixed=null;age=2;annotation.innerHTML="";paint()},
  inspect(id){key=id;paint()},
  drag(pt){
   if(!geometry)return false;
   dose=pt;
   if(dose)dose.ok=Math.hypot(pt.x-geometry.cx,pt.y-geometry.cy)<=geometry.radius*1.16;
   paint();return Boolean(dose?.ok);
  },
  destroy(){
   destroyed=true;cancelAnimationFrame(frame);
   observer?.disconnect();sizeObs?.disconnect();
   if(!sizeObs)window.removeEventListener('resize',resize);
   document.removeEventListener('visibilitychange',onVisibility);
  }
 };
}
