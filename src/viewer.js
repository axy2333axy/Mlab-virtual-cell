/* These views are projections of the same rows as the charts. The
   renderer sees only fields already released by the current exercise. */
let disposeScene=null;
function releaseViewer(){
 if(disposeScene)disposeScene();
 disposeScene=null;
}
const viewIcon=key=>'<svg class="ic" aria-hidden="true" viewBox="0 0 24 24">'+({
 drop:'<path d="M12 2C9 7 5 10 5 14.6a7 7 0 0 0 14 0C19 10 15 7 12 2Z"/><path d="M8.5 14a3 3 0 0 0 2.9 3.5"/>',
 dna:'<path d="M4 2c0 11 16 9 16 20M20 2C20 13 4 11 4 22M5 5h14M5 19h14M8 9h8M8 15h8"/>',
 eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
 down:'<path d="M12 3v13M7 11l5 5 5-5M4 17v4h16v-4"/>',
 replay:'<path d="M4 9V3m0 6h6M4.5 8a8.5 8.5 0 1 1-.1 7"/><path d="m10 9 5 3-5 3Z"/>',
 adjust:'<path d="M2 7h5m4 0h11M2 17h11m4 0h5"/><circle cx="9" cy="7" r="2"/><circle cx="15" cy="17" r="2"/>'
 }[key]||'')+'</svg>';
function visualConfig(m,n){
 const ko=m.kind==='why',effect=m.kind==='effect',combo=m.kind==='compare',gem=m.kind==='gem';
 const action=ko?'关闭 '+m.label:combo?'同时加入两种物质':effect?'加入干扰素 β':'加入所选物质';
 const legend=ko?'发育方向示意，不能追踪单个细胞。':effect?'每个点代表一个基因，点越大，干预前的表达读数越高。':gem?'RNA 预测与表面蛋白实测是两种指标。':'外圈表示生长读数。100 与对照相当，0 表示无净增长。';
 const tip=ko?'点击开关，查看预测方向':'拖到细胞上，或点按加入';
 const label=n===0?(ko?'基因正常':'处理前'):n===1?(ko?'预测方向':'模型预测'):'实测对照';
 return {ko,effect,combo,gem,action,legend,tip,label};
}
function displayMetric(m,n,key){
 if(m.kind==='why'||m.kind==='gem'||!n)return null;
 const r=m.rows.find(x=>x.j===key)||m.rows[0];
 const high=m.kind==='effect';
 return {...r,rank:labOrder(m.rows,'p',high).findIndex(x=>x.j===r.j)+1,
  ...(n===2?{actualRank:labOrder(m.rows,'v',high).findIndex(x=>x.j===r.j)+1}:{})};
}
const briefValue=(name,note,value,mode='')=>`<div class="vxMetric ${mode}"><span>${name}</span><b>${value}</b>${note?`<small>${note}</small>`:''}</div>`;
function pairChooser(m){
 return `<fieldset class="vxPairs rxInput"><legend>选择搭配 <small>单位 nM</small></legend>${m.pair.map((x,i)=>`<div class="vxDose"><span>${x}</span>${m.doses[i].map((v,j)=>`<button data-axis="${i}" data-dose-id="${j}" aria-pressed="${(i?m.key%3:Math.floor(m.key/3))===j}"><b>${i?j+1:'ABC'[j]}</b>${v}</button>`).join('')}</div>`).join('')}</fieldset>`;
}
const axisLabel=(m,key)=>m.kind==='effect'?m.genes[key]:m.kind==='compare'?labSlot(key)+' · '+m.doses[0][Math.floor(key/3)]+' ＋ '+m.doses[1][key%3]+' nM':labDrug(m.rows.find(x=>x.j===key).label);
// Standalone prediction still used for drug, combination, and lineage exercises.
function dataLens(m,key){
 const {ko,combo,gem}=visualConfig(m,1);
 if(ko)return `<div class="vxAnswer"><span class="vxLabel">${m.label} 失去作用 · CellOracle</span>
   <h3>${m.lh?'细胞能顺利成熟吗？':'另一条分支会增多吗？'}</h3>
   <p class="vxExpected"><b>论文预测</b>　${m.fate}。</p>
   <p>模型只给出方向。揭晓后，比较正常和失去作用时各类细胞的占比。</p>
   </div>`;
 if(gem)return `<div class="vxAnswer"><span class="vxLabel">CellGemma · 综合第 ${m.rank} 名</span><h3>${m.label}</h3>
  <div class="vxScores">${briefValue('预测 · RNA','GPNMB 对数变化',labSigned(m.p))}${briefValue('实测 · 表面蛋白','','待揭晓','prior words')}</div>
  <p>如果 RNA 读数升高，细胞表面的同名蛋白也一定会增加吗？</p></div>`;
 const r=displayMetric(m,1,key);
 const noun=combo?'搭配':'物质';
 const label=combo?'联合生长读数 · '+m.label:'生长读数 · '+labDose(r.dose)+' nM';
 const opts=labOrder(m.rows,'j').map(o=>`<option value="${o.j}" ${o.j===key?'selected':''}>${axisLabel(m,o.j)}</option>`).join('');
 const lead=labOrder(m.rows,'p')[0];
 return `<div class="vxAnswer">
   <label class="vxChoose rxInput">查看${noun}<select id="vxInspect" aria-label="选择查看的${noun}">${opts}</select></label>
   <div class="vxLabel">${label}</div>
   <div class="vxScores">${briefValue('模型预测','第 '+r.rank+' / '+m.rows.length+' 名',labNum(r.p))}${briefValue('实验实测','','待揭晓','prior words')}</div>
   <p>模型把 <b>${combo?labSlot(lead.j):labDrug(lead.label)}</b> 排在第一。实测生长最慢的也是它吗？</p>
   </div>`;
}
function inspectShortcuts(m,n,key){
 if(!m.rows||!n)return '';
 const high=m.kind==='effect',lead=labOrder(m.rows,'p',high)[0];
 const options=[[lead,'预测第一']];
 if(n===2){
  const best=labOrder(m.rows,'v',high)[0];
  const err=[...m.rows].sort((a,b)=>Math.abs(b.p-b.v)-Math.abs(a.p-a.v))[0];
  options.push([best,'实测第一'],[err,'误差最大']);
 }else{
  options.push(...labOrder(m.rows,'p',high).slice(1,3).map((x,i)=>[x,'预测第'+['二','三'][i]]));
 }
 const distinct=new Map();
 for(const [row,tag] of options){
  if(distinct.has(row.j)){
   const item=distinct.get(row.j);
   item[1]=tag==='实测第一'?'两榜第一':item[1]+' · '+tag;
  }
  else distinct.set(row.j,[row,tag]);
 }
 if(distinct.size===1)distinct.set(labOrder(m.rows,'p',high)[1].j,[labOrder(m.rows,'p',high)[1],'预测第二']);
 return `<div class="vxPicks" role="group" aria-label="快速切换观察对象">${[...distinct.values()].map(([r,text],i)=>`<button data-view-key="${r.j}" aria-label="${text}，${axisLabel(m,r.j)}" aria-pressed="${key===r.j}" class="${i===1&&n===2?'match':''}">${text}</button>`).join('')}</div>`;
}
function signalControls(m,n,key){
 const {ko,gem,combo}=visualConfig(m,n);
 if(!n)return `<button id="vxDose" class="vxDrag ${ko?'vxToggle':''}" aria-label="${ko?'关闭基因 '+m.label:'加入 '+m.label+'，可点击或拖到细胞上'}">
   ${ko?'<i class="geneSwitch"></i>':'<i class="reagent'+(combo?' mixed':'')+'"></i>'}
   <b>${ko?'关闭 '+m.label:m.label}</b>${ko?'':sym('up')}</button>`;
 if(ko)return `<button class="vxDrag vxToggle" id="vxRestore" aria-label="切换正常组和失去作用组" aria-pressed="false"><i class="geneSwitch disabled"></i><b>${m.label} 已关闭 · 看正常组</b></button>`;
 if(gem)return '<div class="vxLegend">预测 GPNMB 基因表达</div>';
 return inspectShortcuts(m,n,key);
}
const usesComparison=(m,n)=>n===2||(n===1&&m.kind==='effect');
function specimenLabel(m,n,key,control=false){
 const {ko,effect,combo,tip,legend}=visualConfig(m,n);
 if(control)return ko?m.line+'，正常组，各类细胞的占比':m.line+'，未处理对照，生长读数 100';
 if(n&&(m.kind==='screen'||combo)){
  const r=displayMetric(m,1,key);
  const name=combo?m.label+'，'+axisLabel(m,key):labDrug(r.label)+'，'+labDose(r.dose)+' nM';
  return m.line+'，'+name+'，预测生长读数 '+labNum(r.p)+'。'+legend;
 }
 const measure=ko?'分支方向来自论文预测':effect?'基因表达读数':m.kind==='gem'?'原研究记录':'生长读数';
 return m.line+'，'+m.label+'，'+measure+'。'+(n?legend:tip);
}
function createViewer(r,s){
 if(usesComparison(r.scene,s.stage))return comparisonBoard(r.scene,s);
 const m=r.scene,n=s.stage,key=m.key;
 const {ko,effect,combo,action,legend,tip,label}=visualConfig(m,n);
 const readout=ko?'分支方向来自论文预测':effect?'基因表达读数':m.kind==='gem'?'原研究记录':'生长读数';
 return `<div class="vxBoard" id="rxPanel" role="region" aria-label="细胞互动模拟" data-phase="${n}" data-kind="${m.kind}" tabindex="-1">
   <div class="vxScope" id="vxScope">
    <div class="vxHead"><span class="vxState">${m.line}<em>${label}</em></span><div class="vxTools">
     ${n&&!ko&&m.kind!=='gem'?'<button type="button" id="vxPeek" aria-pressed="false">看对照</button>':''}
     ${n?`<button type="button" id="vxReplay" aria-label="重播本步示意" title="重播本步示意">${viewIcon('replay')}</button>`:''}
     <button type="button" id="vxPause" aria-label="暂停动效" title="暂停动效">${sym('pause')}</button>
    </div></div>
    <div class="vxStage">
     <canvas id="vxCanvas" width="720" height="400" role="img" aria-label="${specimenLabel(m,n,key)}"></canvas>
     <div id="vxAnnotation" class="vxAnnotation" aria-hidden="true"></div>
     <div id="vxGhost" aria-hidden="true" hidden></div>
    </div>
    <div class="vxFoot" id="vxFoot">${signalControls(m,n,key)}</div>
    <div class="vxTip">${n?readout:tip}</div>
   </div>
   <div class="vxPanel">
    <div class="rxProgress" aria-label="实验进度"><span class="phaseLine" aria-hidden="true"></span>${['设置','预测','实测'].map((txt,j)=>`<button data-stage="${j}" ${n===j?'aria-current="step"':''} ${j>n+1?'disabled':''} ${j<n?'class="past"':''}><i>${j<n?sym('done'):j+1}</i> ${txt}</button>`).join('')}</div>
    <div class="vxInputs">
     <div class="rxCap"><h2>${n?'观察预测':'实验条件'}</h2>
      <button id="rxReset">${sym('reset')} 恢复默认</button></div>
     ${n?`<div id="vxData" aria-live="polite">${dataLens(m,key)}</div>`:`<div class="rxOptions">${r.controls}${combo?pairChooser(m):''}</div>`}
    </div>
    <div class="rxActions" role="group" aria-label="实验操作">${n?`<button class="rxBack" id="rxBack">${sym('left')} 调整条件</button>`:''}
    <button id="rxNext" class="btn">${n?viewIcon('eye'):viewIcon(ko?'dna':'drop')} ${n?'揭晓实测':action} ${sym('right')}</button></div>
   </div>
  </div>
  <div class="vxCaption"><span>${legend}</span>${!n&&effect?`<button type="button" id="vxDirect">直接看三组对比 ${sym('right')}</button>`:''}<a href="#rxEvidence" id="vxDetails">${n?'查看预测依据':'查看输入数据'} ${sym('chevron')}</a></div>`;
}
function bindMotion(graphics){
 const still=()=>document.body.hasAttribute('data-frozen');
 const pause=$('vxPause'),replay=$('vxReplay');
 function sync(){
  const off=still();
  pause.title=off?'开启动效':'暂停动效';
  pause.setAttribute('aria-label',pause.title);
  pause.querySelector('use').setAttribute('href',off?'#u-start':'#u-pause');
  if(replay)replay.hidden=off;
  graphics.stopMotion(off);
 }
 sync();
 const watch=new MutationObserver(sync);watch.observe(document.body,{attributes:true,attributeFilter:['data-frozen']});
 pause.onclick=()=>{$('motionToggle').click();sync()};
 $('vxDetails').onclick=e=>{
  e.preventDefault();
  const a=$('rxEvidence');
  a.focus({preventScroll:true});a.scrollIntoView({block:'start',behavior:still()?'instant':'smooth'});
 };
 if(replay)replay.onclick=()=>graphics.replay();
 return ()=>watch.disconnect();
}
// Keep the chart and table on the same selection as the canvas, even after sorting.
function syncReadoutSelection(id){
 for(const button of $('rxEvidence').querySelectorAll('[data-locate]')){
  if(Number(button.dataset.locate)===id)button.setAttribute('aria-current','true');
  else button.removeAttribute('aria-current');
 }
}
function connectReadoutRows(choose){
 const results=$('rxEvidence').querySelector('.rxResult');
 if(!results.querySelector('[data-locate]'))return;
 results.addEventListener('click',e=>{
  const row=e.target.closest('.rxRow, .rxDelta>div, tbody tr');
  const link=row?.querySelector('[data-locate]');
  if(!link)return;
  choose(Number(link.dataset.locate),'readout');
  ($('vxInspect')||$('rxPanel')).focus({preventScroll:true});
  $('rxPanel').scrollIntoView({block:'start',behavior:document.body.hasAttribute('data-frozen')?'instant':'smooth'});
 });
}
function connectViewer(r,s,advance,change,impact){
 if(usesComparison(r.scene,s.stage))return bindComparison(r.scene,s,change,impact);
 const m=r.scene,n=s.stage,{effect,ko,combo}=visualConfig(m,n);
 let key=m.key;
 const board=$('rxPanel'),canvas=$('vxCanvas'),foot=$('vxFoot');
 const graphics=drawSpecimen(canvas,m,n,impact);
 const motion=bindMotion(graphics);
 const replay=$('vxReplay'),still=()=>document.body.hasAttribute('data-frozen');
 const tip=board.querySelector('.vxTip'),caption=tip.innerHTML,tag=board.querySelector('.vxState em'),message=tag.textContent;
 const toggle=$('vxPeek')||$('vxRestore');
 let peek=false;
 function showControl(on){
  if(!toggle||peek===on)return;
  peek=on;
  board.classList.toggle('viewControl',on);
  toggle.setAttribute('aria-pressed',String(on));
  tag.textContent=on?(ko?'基因正常':'对照组'):message;
  if(ko){
   toggle.querySelector('.geneSwitch').classList.toggle('disabled',!on);
   toggle.querySelector('b').textContent=m.label+(on?' 正常 · 返回结果':' 已关闭 · 看正常组');
  }else toggle.textContent=on?'返回结果':'看对照';
  if(on)tip.textContent=ko?'各类细胞在正常胚胎中的占比':'未处理对照的生长读数为 100';
  else tip.innerHTML=caption;
  toggle.setAttribute('aria-pressed',String(on));
  canvas.setAttribute('aria-label',specimenLabel(m,n,key,on));
  graphics.control(on);
 }
 if(toggle)toggle.onclick=()=>showControl(!peek);
 if(replay)replay.onclick=()=>{showControl(false);graphics.replay()};
 function choose(id,source){
  if(!m.rows||!m.rows.some(o=>o.j===id))return;
  showControl(false);if(key===id)return;
  key=id;
  if(combo){
   change(id,source==='select'?'#vxInspect':'[data-view-key="'+key+'"]');
   return;
  }
  s.drug=key;
  syncReadoutSelection(key);
  m.key=key;
  const answer=$('vxData');
  answer.innerHTML=dataLens(m,key);
  canvas.setAttribute('aria-label',specimenLabel(m,n,key));
  if(source==='select')$('vxInspect').focus({preventScroll:true});
  foot.querySelectorAll('[data-view-key]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.viewKey===id)));
  graphics.inspect(key);
 }
 board.addEventListener('change',e=>{
  if(e.target.id==='vxInspect')choose(Number(e.target.value),'select');
 });
 foot.addEventListener('click',e=>{
  const b=e.target.closest('[data-view-key]');
  if(b)choose(Number(b.dataset.viewKey),'quick');
 });
 if(!n){
  const pill=$('vxDose');
  pill.onclick=()=>advance(1);
  if(!ko){
   let drag=null,blocked=false;
   const ghost=$('vxGhost');
   const clear=()=>{
    ghost.hidden=true;
    board.classList.remove('dragging','inRange');
    drag=null;tip.innerHTML=caption;graphics.drag(null);
   };
   function move(e){
    const b=canvas.getBoundingClientRect();
    const x=e.clientX-b.left,y=e.clientY-b.top;
    ghost.style.transform='translate3d('+x+'px,'+y+'px,0)';
    const ok=graphics.drag({x,y});
    board.classList.toggle('inRange',ok);
    tip.textContent=ok?'松开后查看预测':'移到细胞上再松开';
    return ok;
   }
   pill.onpointerdown=e=>{
    if(e.button!==0||!e.isPrimary)return;
    blocked=false;
    drag={x:e.clientX,y:e.clientY,id:e.pointerId,moved:false};
    pill.setPointerCapture(e.pointerId);
   };
   pill.onpointermove=e=>{
    if(!drag||e.pointerId!==drag.id)return;
    if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return;
    drag.moved=true;
    board.classList.add('dragging');
    ghost.hidden=false;move(e);
   };
   pill.onpointerup=e=>{
    if(!drag||e.pointerId!==drag.id)return;
    const moved=drag.moved,ok=moved&&move(e);
    const rect=canvas.getBoundingClientRect();
    const angle=Math.atan2(e.clientY-rect.top-rect.height*(effect||m.kind==='gem' ? .495:.519),e.clientX-rect.left-rect.width*.5);
    clear();
    if(moved){
     blocked=true;
     if(ok)advance(1,{x:Math.cos(angle),y:Math.sin(angle)});
     else if(!still())pill.animate?.([{transform:'translateY(-6px)'},{transform:'none'}],{duration:240,easing:'cubic-bezier(.22,1,.36,1)'});
    }
   };
   pill.onlostpointercapture=pill.onpointercancel=clear;
   pill.onclick=e=>{if(!blocked||e.detail===0)advance(1);blocked=false};
   pill.ondragstart=()=>false;
  }
 }
 disposeScene=()=>{motion();graphics.destroy()};
 return choose;
}
