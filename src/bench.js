// Interactive viewer for insulinTrace. The schematic visualizes quantities,
// not the coordinates of real protein molecules.
function setupInsulinLab(){
 const names={add:'加入胰岛素，细胞会怎么变？',split:'总时长相同，分两次加会有区别吗？',ko:'拿掉 IRS-1，信号还能传下去吗？'};
 let mode='',dose=100,minutes=15,tick=150,frame=0,playState='idle',design=[],series=[],axes;
 const $lab=id=>document.getElementById(id);
 const cards=['beforeCell','afterCell'].map((name,i)=>{
  const el=$lab(name);
  const tag='disk'+i,clr=i?'#5ff0d7':'#bac6ff';
  el.innerHTML=`<svg class="liveCell" viewBox="0 0 180 180" aria-hidden="true">
  <defs>
   <radialGradient id="${tag}body" cx="42%" cy="39%" r="63%"><stop stop-color="#3a5791"/><stop offset=".65" stop-color="#153559"/><stop offset=".9" stop-color="#1d4872"/><stop offset="1" stop-color="${clr}" stop-opacity=".63"/></radialGradient>
   <radialGradient id="${tag}core" cx="32%" cy="27%" r="75%"><stop stop-color="#9980ec"/><stop offset=".62" stop-color="#534189"/><stop offset=".92" stop-color="#422565"/><stop offset="1" stop-color="#a78df4"/></radialGradient>
   <radialGradient id="${tag}lamp"><stop stop-color="#fbffff"/><stop offset=".35" stop-color="#a9fff6"/><stop offset="1" stop-color="#20ebff" stop-opacity="0"/></radialGradient>
  </defs>
  <circle cx="90" cy="90" r="81" stroke="${clr}" stroke-opacity=".5" fill="none" stroke-dasharray="1 5"/>
  <circle cx="90" cy="90" r="74" stroke="${clr}" stroke-width="2" fill="url(#${tag}body)"/>
  <circle cx="90" cy="90" r="70" stroke="${clr}" stroke-opacity=".5" fill="none"/>
  <g transform="rotate(-26 90 90)"><ellipse cx="90" cy="90" rx="28" ry="22" fill="url(#${tag}core)" stroke="#9386ee" stroke-width="1.2"/>
  <ellipse cx="90" cy="90" rx="22" ry="17.5" fill="none" stroke="#d4c5ff" stroke-opacity=".36" stroke-dasharray="1 3"/>
  <circle cx="96" cy="88" r="7" fill="#33204f" opacity=".65"/><circle cx="85" cy="83" r="3.5" fill="#d8adff" opacity=".48"/></g>
  <g class="labDots"></g></svg>
  <div class="liveNumbers"><b></b><strong></strong><span></span></div>`;
  const group=el.querySelector('.labDots');
  const points=[];
  for(let j=0;j<100;j++){
   const dot=document.createElementNS('http://www.w3.org/2000/svg','circle');
   dot.setAttribute('fill','url(#'+tag+'lamp)');
   group.appendChild(dot);
   const a=j*2.3999632-.87;
   points.push({dot,cos:Math.cos(a),sin:Math.sin(a),start:Math.sqrt(1060+2930*((j+.5)*.63927%1)),last:-1});
  }
  function draw(point){
   el.querySelector('strong').textContent=point.surface.toFixed(1);
   const p=design[i].pulses;
   el.querySelector('span').textContent=point.dose>0?'正在加胰岛素':!p.length?'全程未加':point.t<p[p.length-1][1]?'等待第二次':'已撤掉胰岛素';
   for(const [j,p] of points.entries()){
    const part=Math.min(1,Math.max(0,(point.surface-j)*.5+.25));
    if(part===p.last)continue;
    p.last=part;
    const rad=p.start+(74-p.start)*part;
    p.dot.setAttribute('cx',90+p.cos*rad);
    p.dot.setAttribute('cy',90+p.sin*rad);
    p.dot.setAttribute('r',2.65+2.95*part);
    p.dot.setAttribute('opacity',.6+.4*part);
   }
  }
  return {draw,el};
 });
 const plot=$lab('labPlot'),clock=$lab('labClock'),jumps=[...document.querySelectorAll('[data-tick]')];
 for(const el of jumps)el.onclick=()=>scrub(Number(el.dataset.tick));
 function chart(){
  const w=Math.max(240,Math.round(plot.clientWidth)),h=w>450?156:132;
  const x=n=>26+(w-42)*n/600,y=v=>h-25-(h-38)*v/40;
  axes={w,x,y};
  let svg=`<svg width="100%" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">`;
  for(const n of [0,10,20,30,40])svg+=`<path d="M26,${y(n)}H${w-16}" stroke="#dfe8f3" stroke-dasharray="${n?'3 4':'none'}"/><text x="18" y="${y(n)+4}" text-anchor="end">${n}</text>`;
  for(const n of [0,100,200,300,400,500,600])svg+=`<text x="${x(n)}" y="${h-6}" text-anchor="middle">${n/10}</text>`;
  for(const i of [1,0]){
   const pts=series[i].map((p,n)=>x(n).toFixed(2)+','+y(p.surface).toFixed(2)).join(' ');
   svg+=`<polyline points="${pts}" fill="none" stroke="${i?'#068978':'#7565cb'}" stroke-width="${i?3:2.4}" stroke-dasharray="${i?'none':'6 4'}" stroke-linecap="round"/>`;
  }
  svg+=`<line id="labCursor" y1="5" y2="${y(0)}" stroke="#5c6e88" stroke-width="1.2"/><circle id="dotA" r="5" fill="#7565cb" stroke="white" stroke-width="2"/><circle id="dotB" r="5" fill="#068978" stroke="white" stroke-width="2"/></svg>`;
  plot.innerHTML=svg;
 }
 function update(){
  const t=tick/10;
  $lab('labTime').textContent='第 '+t+' 分钟';
  $lab('labWhen').textContent=t.toFixed(1)+' 分';
  clock.value=tick;
  for(const el of jumps)el.setAttribute("aria-pressed",String(tick===+el.dataset.tick));
  clock.setAttribute('aria-valuetext',t+' 分钟');
  const cx=axes.x(tick);
  for(const suffix of ['1','2'])$lab('labCursor').setAttribute('x'+suffix,cx);
  for(const [i,card] of cards.entries()){
   const value=series[i][tick];card.draw(value);
   const dot=$lab(i?'dotB':'dotA');dot.setAttribute('cx',cx);dot.setAttribute('cy',axes.y(value.surface));
  }
  const d=Number(series[1][tick].surface.toFixed(1))-Number(series[0][tick].surface.toFixed(1));
  const last=Math.abs(d)<.05?'两组几乎一样。':design[1].name+'这一组比另一组'+(d>0?'多':'少')+'了 '+Math.abs(d).toFixed(1)+' 个单位。';
  const hint=mode==='split'?'试着切换 15 和 30 分钟，看看哪一组更多。':mode==='ko'?'这条通路里只有 IRS-1 能接力。':'撤掉胰岛素后，膜上的量不会马上回到起点。';
  $lab('labInsight').textContent='第 '+t+' 分钟，'+last+hint;
 }
 function stop(state='idle'){
  cancelAnimationFrame(frame);playState=state;
  $lab('labPlay').textContent=state==='paused'?'▶ 继续播放':tick===600?'▶ 重新播放':'▶ 从头播放';
 }
 function run(){
  if(playState==='playing'){stop('paused');return}
  const start=performance.now(),offset=playState==='paused'&&tick<600?tick:0;
  playState='playing';$lab('labPlay').textContent='Ⅱ 暂停';
  function advance(now){
   tick=Math.min(600,offset+Math.max(0,Math.round((now-start)/20)));
   update();if(tick===600){stop();return}
   frame=requestAnimationFrame(advance);
  }
  frame=requestAnimationFrame(advance);
 }
 function scrub(value){
  tick=Math.max(0,Math.min(600,Math.round(value)));
  stop(tick<600?'paused':'idle');update();
 }
 function locate(e){
  const left=plot.getBoundingClientRect().left;
  scrub((e.clientX-left-26)/(axes.w-42)*600);
 }
 plot.onpointerdown=e=>{if(e.button===0){plot.setPointerCapture(e.pointerId);locate(e)}};
 plot.onpointermove=e=>{if(plot.hasPointerCapture(e.pointerId))locate(e)};
 clock.oninput=()=>scrub(Number(clock.value));
 $lab('labPlay').onclick=run;
 function solve(){
  stop();
  const ko=mode==='ko',split=mode==='split',half=minutes/2;
  $lab('modeNote').textContent=split?'都加 '+minutes+' 分钟。一组连续加，另一组每次加 '+half+' 分钟，中间停 10 分钟。':ko?'两组加相同的胰岛素。右边用“从开始就没有 IRS-1 蛋白”来近似敲除 IRS1。':'左边不加。右边从第 0 分钟开始加，到第 '+minutes+' 分钟撤掉。';
  $lab('benchTitle').textContent=names[mode];
  $lab('irsState').textContent=ko?'右侧缺少 IRS-1':'IRS-1 传递信号';
  $lab('irsState').classList.toggle('breakPoint',ko);
  $lab('readingNote').textContent=split?'一组在第 '+minutes+' 分钟撤掉，另一组在第 '+(minutes+10)+' 分钟撤掉。观察同一时刻的差异，也要留意两组距离最后一次处理的时间不同。不能据此断言分次更好。':ko?'在两组里，受体都可以接到信号。模型只写了一条向下传的路，所以去掉 IRS-1 后，GLUT4 留在原有水平。真实细胞可能还有别的路。':'加入胰岛素后，受体把信号传给细胞内部，促使更多 GLUT4 移到表面。撤掉后，已经传进细胞的信号会逐渐减弱，蛋白也会回到内部。';
  design=insulinDesign(mode,dose,minutes);
  series=design.map(d=>insulinTrace(d.pulses,d.irs));
  for(const [i,card] of cards.entries()){
   card.el.querySelector('b').textContent=design[i].name;
   $lab(i?'bLab':'aLab').textContent=design[i].name;
  }
  for(const b of document.querySelectorAll('[data-dose]'))b.setAttribute('aria-pressed',String(+b.dataset.dose===dose));
  for(const b of document.querySelectorAll('[data-duration]'))b.setAttribute('aria-pressed',String(+b.dataset.duration===minutes));
  for(const a of document.querySelectorAll('[data-case]')){
   if(a.dataset.case===mode)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');
  }
  chart();update();
 }
 function open(next,reset=false){
  const change=mode!==next||reset;
  if(reset)dose=100;
  if(change){
   mode=next;minutes=mode==='split'?10:15;
   tick=mode==='split'?300:150;
  }
  solve();
 }
 for(const b of document.querySelectorAll('[data-dose]'))b.onclick=()=>{dose=Number(b.dataset.dose);solve()};
 for(const b of document.querySelectorAll('[data-duration]'))b.onclick=()=>{minutes=Number(b.dataset.duration);solve()};
 $lab('labReset').onclick=()=>open(mode,true);
 $lab('labCSV').onclick=()=>{
  const rows=[['source','case','group','IRS1_initial_fraction','time_min','insulin_nM','GLUT4_surface_initial_total_100','GLUT4_inside_initial_total_100','active_surface_receptors_pM','IRS1_pY_free_pM','IRS1_PI3K_pM']];
  for(const [i,points] of series.entries())for(const p of points)rows.push(['simulation_Sedaghat2002_no_feedback',mode,design[i].name,design[i].irs,p.t,p.dose,p.surface,p.inside,p.receptor,p.irs,p.bound]);
  const blob=new Blob(['\uFEFF'+rows.map(r=>r.join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Mlab_simulation_'+mode+'_'+dose+'nM_'+minutes+'min.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6000);
 };
 new ResizeObserver(()=>{
  if(plot.clientWidth&&axes&&Math.abs(plot.clientWidth-axes.w)>1){chart();update()}
 }).observe(plot);
 return {open,stop};
}
const cellLab=setupInsulinLab();
