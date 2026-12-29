/* The sites are stable graphical addresses, never measured intracellular
   coordinates. Each panel uses the same projection, scale and clock. */
const restingSize=start=>2.25+2.65*Math.sqrt(start/8.1);
function geneSite(j){
 const a=j*2.399963229728653-.56,r=.905*Math.sqrt((j+.58)/50);
 return [Math.cos(a)*r,Math.sin(a)*r];
}
function comparisonPlot(board,m,choose,step,keepPrediction=false){
 const {effect,ko,gem}=visualConfig(m,2);
 const {PI,sin,cos,min,max,abs,sqrt}=Math,turn=2*PI;
 const blue='#2347d5',rust='#a24528',ink='#1a2130',quiet='#707a90';
 const ease=n=>{n=min(1,max(0,n));return n*n*(3-2*n)};
 const cells=Array.from(board.querySelectorAll('[data-channel]'),el=>({el,ctx:el.getContext('2d'),hits:[],labels:[]}));
 const rows=new Map((m.rows||[]).map(row=>[row.j,row]));
 const offscreen=document.createElement('canvas'),texture=offscreen.getContext('2d');
 let focus=m.key,hovered=null,group='all',info,mask,previous,fade=1,labels=[],marquee=1;
 let width=0,height=0,cx=0,cy=0,r=0,ratio=1,textureAge=-1;
 let paused=false,visible=true,ended=false,raf=0,clock=0,age=0,prev=0;
 let ctx;
 function dot(x,y,r,fill,stroke='',border=1){
  ctx.beginPath();ctx.arc(x,y,r,0,turn);
  if(fill){ctx.fillStyle=fill;ctx.fill()}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=border;ctx.stroke()}
 }
 function path(vertices,color,weight=1){
  ctx.beginPath();
  vertices.forEach(([x,y],j)=>j?ctx.lineTo(x,y):ctx.moveTo(x,y));
  ctx.strokeStyle=color;ctx.lineWidth=weight;ctx.stroke();
 }
 function word(name,x,y,size,fill,heavy=550,align='center'){
  ctx.font=heavy+' '+size+'px "Segoe UI","Microsoft YaHei UI","Microsoft YaHei",sans-serif';
  ctx.textBaseline='middle';ctx.textAlign=align;ctx.fillStyle=fill;ctx.fillText(name,x,y);
 }
 function arrow(x,y,sz,dir,color,outline){
  ctx.beginPath();ctx.moveTo(x,y-dir*sz*1.14);
  ctx.lineTo(x+.97*sz,y+dir*sz*.78);
  ctx.lineTo(x-.97*sz,y+dir*sz*.78);
  ctx.closePath();
  ctx.strokeStyle='#fff';ctx.lineWidth=outline;ctx.stroke();
  ctx.fillStyle=color;ctx.fill();
 }
 function point(x,y,a,d){return [x+d*cos(a),y+d*sin(a)]}
 // One reusable texture prevents three slow, independently rotating camera views.
 function membrane(){
  if(!texture||!r)return;
  const tick=Math.floor(clock*18);
  if(textureAge===tick)return;
  textureAge=tick;
  texture.clearRect(0,0,width,height);
  const small=r<60;
  paintSurface(texture,cx,cy,r,{sub:small,time:clock,shade:effect?(small?.59:.68):.98,blue:effect?'#5369b1':blue});
 }
 function geneLabels(cell){
  const unit=width>=362?13:11.5;
  const layer=labels.slice(0,width>=316&&height>=188?6:3).map(j=>cell.hits[j]).filter(Boolean);
  if(width<246){
   word(rows.get(focus).label,cx,height-9.5,min(13,width*.117),ink,640);
   return;
  }
  for(const sign of [-1,1]){
   const subset=layer.filter(t=>sign===(t.x>=cx?1:-1)).sort((a,b)=>a.y-b.y);
   const space=min(25,(height-24)/max(1,subset.length-1));
   let prevY=12-space;
   for(const [j,p] of subset.entries()){
    const active=p.j===focus,selected=rows.get(p.j);
    const size=active?unit+1:unit;
    const y=max(prevY+space,min(height-12-space*(subset.length-j-1),p.y));
    prevY=y;
    const c=active?ink:'#485164';
    const tag=selected.label;
    const x=cx+sign*(r+min(17,width*.042));
    const joint=x-sign*7,dir=Math.atan2(y-p.y,joint-p.x);
    const start=point(p.x,p.y,dir,p.outer+1.3);
    const trail=[start,[joint-sign*7,y],[joint,y]];
    path(trail,'#ffffffe0',active?3.15:2.4);
    path(trail,active?'#232d45bd':'#606a80a6',active?1.15:.84);
    const maxLen=width/2-abs(x-cx)-4;
    const textSize=min(size,maxLen/(tag.length*.7));
    word(tag,x,y,textSize,c,active?700:560,sign===1?'left':'right');
    const half=ctx.measureText(tag).width/2;
    cell.labels.push({x:x+sign*half,y,half:half+6,j:p.j});
   }
  }
 }
 function drawGenes(cell,i,t){
  const small=r<66,scale=min(1.16,max(.38,r/100)),border=small?.8:1.5;
  const saved=[];
  cell.hits.length=cell.labels.length=0;
  for(let j=0;j<50;j++){
   const row=rows.get(j),match=info.marks.get(j),selected=j===focus,highlight=mask.has(j);
   const [gx,gy]=geneSite(j);
   const v=i===1?row.p:i===2?row.v:0;
   const reached=i===1?match.p:i===2?match.v:false;
   const direction=Math.sign(v);
   const progress=i?ease(t*1.29-(gx+1)*.128):0;
   const x=cx+gx*r,y=cy+gy*r;
   const from=restingSize(row.start)*scale;
   const to=(reached?3.85+2.45*sqrt(abs(v)/specimenRange.expression):2.65)*scale;
   const dotSize=from+(to-from)*progress;
   const flagged=match.miss&&i===2&&progress>.4;
   const opposite=match.flip&&i===2&&progress>.4;
   const isUp=direction===1;
   const color=progress>.28&&reached?(isUp?blue:rust):i&&progress>.28?'#8b93a4':'#5b6885';
   const offset=-direction*scale*(reached?4.6:1.6)*sin(PI*progress);
   const outer=dotSize+(flagged?2.6*scale:0)+(selected?3.3*scale:0);
   const hit={x,y,j,outer};cell.hits.push(hit);
   function draw(){
    const dy=y+offset;
    const end=highlight?1:.12;
    const begin=previous?.has(j)?1:.12;
    const intensity=selected?1:begin+(end-begin)*ease(fade);
    ctx.globalAlpha=intensity;
    if(selected||flagged)dot(x,dy,outer+1.05*scale,'#ffffffde');
    if(flagged)dot(x,dy,dotSize+2.4*scale,'',ink,max(.95,scale*1.22));

    if(reached&&progress>.34)arrow(x,dy,dotSize,direction,color,border);
    else dot(x,dy,dotSize,color,'#fff',border*.88);
    if(opposite){
     const a=3.55*scale;
     path([[x-a,dy-a],[x+a,dy+a]],ink,max(.8,1.23*scale));
     path([[x-a,dy+a],[x+a,dy-a]],ink,max(.8,1.23*scale));
    }
    if(selected){
     // A four-corner reticle is distinct from the ring for missed changes.
     const d=outer+(1-ease(marquee))*6*scale;
     for(const a of [-1,1])for(const b of [-1,1]){
      const corners=[[x+a*d*.51,dy+b*d],[x+a*d,dy+b*d],[x+a*d,dy+b*d*.51]];
      path(corners,'#fff',max(2.1,scale*3.3));
      path(corners,ink,max(1.1,scale*1.6));
     }
    }else if(j===hovered){
     // Keep hover distinct from the selected corners and the missed-change ring.
     const d=outer+max(2,2.35*scale);
     ctx.beginPath();
     if(ctx.roundRect)ctx.roundRect(x-d,dy-d,2*d,2*d,d*.38);
     else ctx.rect(x-d,dy-d,2*d,2*d);
     ctx.strokeStyle='#ffffffeb';ctx.lineWidth=2.7;ctx.stroke();
     ctx.strokeStyle=quiet;ctx.lineWidth=1.15;ctx.stroke();
    }
    ctx.globalAlpha=1;
   }
   if(selected)saved.push(draw);else draw();
  }
  saved.forEach(fn=>fn());
  geneLabels(cell);
 }
 function drawGrowth(i,p){
  const base=r*1.19,top=specimenRange.growth,angle=v=>-PI/2+(v/top)*PI*.77;
  const row=rows.get(focus);
  const value=100+((i===1?row.p:i?row.v:100)-100)*p;
  const c=i===0?quiet:i===1?blue:ink,compact=width<226;
  ctx.beginPath();ctx.arc(cx,cy,base,angle(-top),angle(top));ctx.strokeStyle='#d4d9e2';ctx.lineWidth=2.8;ctx.stroke();
  ctx.beginPath();ctx.arc(cx,cy,base,angle(0),angle(value),value<0);ctx.strokeStyle=c;ctx.lineWidth=3.1;ctx.stroke();
  for(let v=-top;v<=top;v+=compact?50:10){
   const a=angle(v);
   path([point(cx,cy,a,base+4),point(cx,cy,a,base+(v%50===0?8:5.7))],v%50===0?'#616d80':'#bdc1cb');
   if(!compact&&v%100===0)word(v,...point(cx,cy,a,base+(v?20:15)),11,'#556176');
  }
  dot(...point(cx,cy,angle(value),base),compact?3.2:4.6,'white',c,1.8);
 }
 function drawGem(i,t){
  if(!i)return;
  const surface=i===2,up=m.obs!=='未见明显升高';
  if(surface){
   dot(cx,cy,1.09*r,'',up?blue:'#8892a6',(up?3:1.25)*max(.1,t));
   if(up)dot(cx,cy,1.145*r,'','#4867cc66',1);
  }else{
   ctx.globalAlpha=t;
   dot(cx+.068*r,cy-.047*r,.448*r,'',blue,1.7);ctx.globalAlpha=1;
  }
 }
 function drawFates(i,t){
  const compact=width<236;
  const index=m.lh?0:2;
  const rad=min(width*(compact?.086:.087),height*.103);
  m.data.forEach(({label,base,v},j)=>{
   const x=compact?width*.16:width*.22,y=height*(.175+.318*j);
   const color=j===index?blue:'#566075';
   const prediction=fateLabels(m);
   const sub=i===1?prediction[j]:labNum(i?v:base,3)+'%';
   const size=compact?min(width*.103,12):min(width*.058,14);
   paintSurface(ctx,x,y,rad,{sub:true,time:clock,blue:color,shade:j===index?1:.67});
   if(i&&((i===1&&prediction[j]!=='未定')||i===2)){
    ctx.globalAlpha=t;
    const strong=i===2?(v>base):(j===index&&!m.lh);
    if(i===2||prediction[j].startsWith('可能')){
     const d=strong?1:-1,px=x+rad*.91,py=y+rad*.8;
     dot(px,py,rad*.54,'#fff');
     arrow(px,py,max(2.6,rad*.31),d,strong?blue:rust,.8);
    }
    ctx.globalAlpha=1;
   }
   const bx=compact?width*.64:width*.59;
   word(label,bx,y-size*.65,size,'#536071',520);
   word(sub,bx,y+size*.69,size*1.09,color,660);
  });
 }
 function paint(){
  if(ended||!r||!width||!height||(effect&&!info))return;
  if(!ko)membrane();
  for(const [i,cell] of cells.entries()){
   ctx=cell.ctx;if(!ctx)continue;
   ctx.clearRect(0,0,width,height);
   ctx.lineCap='round';ctx.lineJoin='round';
   const progress=paused||!i||(i===1&&keepPrediction)?1:ease((age-(i===1?.055:.37))/.85);
   if(!ko&&texture)ctx.drawImage(offscreen,0,0,width,height);
   if(effect)drawGenes(cell,i,progress);
   else if(ko)drawFates(i,progress);
   else if(gem)drawGem(i,progress);
   else drawGrowth(i,progress);
  }
 }
 function resize(){
  if(ended)return;
  hovered=null;
  const b=cells[0].el.getBoundingClientRect();
  width=b.width;height=b.height;
  if(!width||!height)return;
  ratio=min(2,window.devicePixelRatio||1);
  cx=width/2;cy=height/2;
  if(effect){
   if(width<246)cy-=9;
   r=width<246?min(width*.42,(height-25)*.448):min(height*.423,width/2-(width>=362?83:69));
  }else if(gem)r=min(width*.36,height*.38);
  else r=(min(width,height)/2-(width<226?12:25))/1.19;
  r=max(2,r);
  for(const {el,ctx} of [...cells,{el:offscreen,ctx:texture}]){
   el.width=Math.round(width*ratio);el.height=Math.round(height*ratio);
   ctx?.setTransform(el.width/width,0,0,el.height/height,0,0);
  }
  textureAge=-1;paint();
 }
 function frame(ts){
  if(ended||paused||!visible||document.hidden){raf=0;return}
  const elapsed=(ts-prev)/1000;
  if(elapsed>=((age<1.38||marquee<1||fade<1)?.014:.049)){
   const dt=min(.085,elapsed);clock+=dt;age+=dt;marquee=min(1,marquee+dt*2.9);
   fade=min(1,fade+dt*3.9);prev=ts;paint();
  }
  raf=requestAnimationFrame(frame);
 }
 function start(){
  cancelAnimationFrame(raf);raf=0;
  if(!ended&&visible&&!document.hidden&&!paused){prev=performance.now();raf=requestAnimationFrame(frame)}
 }
 function hit(cell,e){
  const box=cell.el.getBoundingClientRect();
  const x=(e.clientX-box.left)*width/box.width,y=(e.clientY-box.top)*height/box.height;
  const match=cell.labels.find(a=>abs(a.x-x)<=a.half&&abs(a.y-y)<10);
  if(match)return match.j;
  let dist=max(8,r*.135),id=null;
  for(const o of cell.hits){
   if(!mask.has(o.j))continue;
   const d=Math.hypot(o.x-x,o.y-y);
   if(d<dist){id=o.j;dist=d}
  }
  return id;
 }
 function hover(id){
  if(id===hovered)return;
  hovered=id;
  paint(); // Redraw all visible channels even when motion is paused.
 }
 if(effect)for(const cell of cells){
  const el=cell.el;
  el.onpointermove=e=>{
   if(e.pointerType!=='mouse')return;
   const id=hit(cell,e);
   el.style.cursor=id===null?'default':'pointer';
   hover(id);
  };
  el.onpointerleave=el.onpointercancel=()=>hover(null);
  el.onclick=e=>{const j=hit(cell,e);if(j!==null)choose(j)};
  el.onkeydown=e=>{
   if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    e.preventDefault();step(e.key==='ArrowRight'?1:-1);
   }
  };
 }
 const size=typeof ResizeObserver!=='undefined'?new ResizeObserver(resize):null;
 if(size)size.observe(cells[0].el);else window.addEventListener('resize',resize);
 const observer=typeof IntersectionObserver!=='undefined'?new IntersectionObserver(items=>{
  visible=items[0].isIntersecting;start();
 }):null;
 observer?.observe(board.querySelector('.cpStage'));
 document.addEventListener('visibilitychange',start);
 resize();
 return {
  inspect(id,state,filter,animate){
   focus=id;
   if(effect){
    hovered=null;
    const changed=info!==state||filter!==group;
    info=state;group=filter;
    const items=info.groups[group];
    if(changed){
     previous=mask;fade=!paused&&previous?0:1;
     mask=new Set(items.map(r=>r.j));
    }
    const byType=group==='all'?[info.groups.up[0],info.groups.down[0],info.groups.miss[0],info.groups.miss[1]]:[];
    const candidates=byType.concat(items).filter(Boolean);
    labels=[...new Set([focus,...candidates.map(r=>r.j)])].slice(0,group==='all'?3:6);
   }
   if(animate&&!paused)marquee=0;
   paint();
  },
  stopMotion(off){paused=off;if(paused){age=2;marquee=1;fade=1}paint();start()},
  replay(){keepPrediction=false;age=0;marquee=0;paint();start()},
  destroy(){
   ended=true;cancelAnimationFrame(raf);
   observer?.disconnect();size?.disconnect();
   if(!size)window.removeEventListener('resize',resize);
   document.removeEventListener('visibilitychange',start);
  }
 };
}
