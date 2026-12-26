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
 const legend=ko?'发育方向示意，不能追踪单个细胞。':effect?'外圈每一点代表一个基因。向外表示升高，向内表示降低。':gem?'RNA 预测与表面蛋白实测是两种指标。':'外圈表示生长读数。100 与对照相当，0 表示无净增长。';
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
function dataLens(m,n,key){
 const {ko,effect,combo,gem}=visualConfig(m,n),final=n===2;
 if(!n)return '';
 if(ko){
  const j=m.lh?0:2,datum=m.data[j];
  return `<div class="vxAnswer"><span class="vxLabel">${m.label} 失去作用 · CellOracle</span>
   <h3>${m.lh?'细胞能顺利成熟吗？':'另一条分支会增多吗？'}</h3>
   <p class="vxExpected"><b>论文预测</b>　${m.fate}。</p>
   ${final?`<div class="vxScores">${briefValue('对照组',datum.label+'占比',labNum(datum.base,3)+'%','prior')}${briefValue('失去作用后',datum.label+'占比',labNum(datum.v,3)+'%','actual')}</div>
    <p>${datum.label}占比增加 ${labNum(datum.v-datum.base,3)} 个百分点。成熟脊索占比${m.data[1].v<m.data[1].base?'下降':'升高'}。</p>`:
    `<p>模型只给出方向。揭晓后，比较正常和失去作用时各类细胞的占比。</p>`}
   </div>`;
 }
 if(gem)return `<div class="vxAnswer"><span class="vxLabel">CellGemma · 综合第 ${m.rank} 名</span><h3>${m.label}</h3>
  <div class="vxScores">${briefValue('预测 · RNA','GPNMB 对数变化',labSigned(m.p))}${final?briefValue('实测 · 表面蛋白','',m.obs,'actual words'):briefValue('实测 · 表面蛋白','','待揭晓','prior words')}</div>
  <p>${final?'预测的是基因表达。实验另外检查了细胞表面有没有更多标记。':'如果 RNA 读数升高，细胞表面的同名蛋白也一定会增加吗？'}</p></div>`;
 const r=displayMetric(m,n,key),fmt=v=>effect?labSigned(v):labNum(v);
 const noun=effect?'基因':combo?'搭配':'物质',label=effect?'基因读数变化':combo?'联合生长读数':'生长读数';
 const opts=labOrder(m.rows,'j').map(o=>`<option value="${o.j}" ${o.j===key?'selected':''}>${axisLabel(m,o.j)}</option>`).join('');
 const diff=final?r.v-r.p:0;
 const strong=labOrder(m.rows,'p',effect)[0];
 const best=final&&labOrder(m.rows,'v',effect)[0];
 const topLabel=o=>effect?o.label:combo?labSlot(o.j):labDrug(o.label);
 const takeaway=final?(best.j===strong.j?`<b>${topLabel(best)}</b> 在预测和实测中都排第一。`:`实测${effect?'升幅最大':'读数最低'}的是 <b>${topLabel(best)}</b>，预测排第 ${labOrder(m.rows,'p',effect).indexOf(best)+1}。`):
  `模型把 <b>${topLabel(strong)}</b> 排在第一。${effect?'实测升幅最大的也是它吗？':'实测生长最慢的也是它吗？'}`;
 return `<div class="vxAnswer">
   <label class="vxChoose rxInput">查看${noun}<select id="vxInspect" aria-label="选择查看的${noun}">${opts}</select></label>
   <div class="vxLabel">${label}${effect?' · 相对刺激前的对数差':combo?' · '+m.label:' · '+labDose(r.dose)+' nM'}</div>
   <div class="vxScores">${briefValue('模型预测','第 '+r.rank+' / '+m.rows.length+' 名',fmt(r.p))}${final?briefValue('实验实测','第 '+r.actualRank+' / '+m.rows.length+' 名',fmt(r.v),'actual'):briefValue('实验实测','','待揭晓','prior words')}</div>
   <p>${final?'实测'+(Math.abs(diff)<.005?'与预测接近':'比预测'+(diff<0?'低约 ':'高约 ')+labNum(Math.abs(diff),effect?2:1))+'。':''}${takeaway}</p>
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
 if(gem)return `<div class="vxLegend">${n===1?'预测 GPNMB 基因表达':'表面蛋白实验结果'}</div>`;
 return inspectShortcuts(m,n,key);
}
function createViewer(r,s){
 const m=r.scene,n=s.stage,key=m.key,finish=n===2;
 const {ko,effect,combo,action,legend,tip,label}=visualConfig(m,n);
 const readout=ko?n===2?'占全部细胞的比例':'分支方向来自论文预测':m.kind==='gem'?'原研究记录':'生长读数';
 return `<div class="vxBoard" id="rxPanel" role="region" aria-label="细胞互动模拟" data-phase="${n}" data-kind="${m.kind}" tabindex="-1">
   <div class="vxScope" id="vxScope">
    <div class="vxHead"><span class="vxState"><i></i>${m.line}<em>${label}</em></span><div class="vxTools">
     ${n&&!ko&&m.kind!=='gem'?'<button type="button" id="vxPeek" aria-pressed="false">看对照</button>':''}
     ${n?`<button type="button" id="vxReplay" aria-label="重播本步示意" title="重播本步示意">${viewIcon('replay')}</button>`:''}
     <button type="button" id="vxPause" aria-label="暂停动效" title="暂停动效">${sym('pause')}</button>
    </div></div>
    <div class="vxStage">
     <canvas id="vxCanvas" width="720" height="400" role="img" aria-label="${m.line}，${m.label}，${readout}。${n?legend:tip}"></canvas>
     <div id="vxAnnotation" class="vxAnnotation" aria-hidden="true"></div>
     <div id="vxGhost" aria-hidden="true" hidden></div>
    </div>
    <div class="vxFoot" id="vxFoot">${signalControls(m,n,key)}</div>
    <div class="vxTip">${!n?tip:n===1&&effect?'点选外圈，查看对应基因':n===2&&!ko&&m.kind!=='gem'?'<span class="vxBlue">预测</span><span class="vxActual">实测</span>':readout}</div>
   </div>
   <div class="vxPanel">
    <div class="rxProgress" aria-label="实验进度"><span class="phaseLine" aria-hidden="true"></span>${['设置','预测','实测'].map((txt,j)=>`<button data-stage="${j}" ${n===j?'aria-current="step"':''} ${j>n+1?'disabled':''} ${j<n?'class="past"':''}><i>${j<n?sym('done'):j+1}</i> ${txt}</button>`).join('')}</div>
    <div class="vxInputs">
     <div class="rxCap"><h2>${n?finish?'核对实验结果':'观察预测':'实验条件'}</h2>
      <button id="rxReset">${sym('reset')} 重置</button></div>
     ${n?`<div id="vxData" aria-live="polite">${dataLens(m,n,key)}</div>`:`<div class="rxOptions">${r.controls}${combo?pairChooser(m):''}</div>`}
    </div>
    <div class="rxActions" role="group" aria-label="实验操作">${n?`<button class="rxBack" id="rxBack">${sym('left')} 上一步</button>`:''}
    ${finish?`<button class="btn" id="vxRetry">${viewIcon('adjust')} 换个条件</button>`:`<button id="rxNext" class="btn">${n?viewIcon('eye'):viewIcon(ko?'dna':'drop')} ${n?'揭晓实测':action} ${sym('right')}</button>`}</div>
   </div>
  </div>
  <div class="vxCaption"><span>${legend}</span><a href="#rxEvidence" id="vxDetails">${n===2?'查看详细对照':n?'查看预测依据':'查看输入数据'} ${sym('chevron')}</a></div>`;
}
function connectViewer(r,s,advance,change,impact){
 const m=r.scene,n=s.stage,{effect,ko,combo}=visualConfig(m,n);
 let key=m.key;
 const board=$('rxPanel'),canvas=$('vxCanvas'),foot=$('vxFoot');
 const graphics=drawSpecimen(canvas,m,n,impact);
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
 const tip=board.querySelector('.vxTip'),caption=tip.innerHTML,tag=board.querySelector('.vxState em'),message=tag.textContent;
 const toggle=$('vxPeek')||$('vxRestore');
 let peek=false;
 function showControl(on){
  if(!toggle||peek===on)return;
  peek=on;
  board.classList.toggle('viewControl',on);
  toggle.setAttribute('aria-pressed',String(on));
  tag.textContent=on?(ko?'基因正常':effect?'刺激前':'对照组'):message;
  if(ko){
   toggle.querySelector('.geneSwitch').classList.toggle('disabled',!on);
   toggle.querySelector('b').textContent=m.label+(on?' 正常 · 返回结果':' 已关闭 · 看正常组');
  }else toggle.textContent=on?'返回结果':'看对照';
  if(on)tip.textContent=ko?'各类细胞在正常胚胎中的占比':effect?'刺激前的基因读数，变化量为 0':'未处理对照的生长读数为 100';
  else tip.innerHTML=caption;
  graphics.control(on);
 }
 if(toggle)toggle.onclick=()=>showControl(!peek);
 if(replay)replay.onclick=()=>{showControl(false);graphics.replay()};
 $('vxDetails').onclick=e=>{
  e.preventDefault();
  const a=$('rxEvidence');
  a.focus({preventScroll:true});a.scrollIntoView({block:'start',behavior:still()?'instant':'smooth'});
 };
 function choose(id,source){
  if(!m.rows||!m.rows.some(o=>o.j===id))return;
  showControl(false);if(key===id)return;
  key=id;
  if(combo){
   change(id,source==='select'?'#vxInspect':'[data-view-key="'+key+'"]');
   return;
  }
  if(effect)s.gene=key;
  else s.drug=key;
  m.key=key;
  const answer=$('vxData');
  answer.innerHTML=dataLens(m,n,key);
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
 if(effect&&n){
  canvas.setAttribute('tabindex','0');
  canvas.setAttribute('aria-label',canvas.getAttribute('aria-label')+' 可点选基因或按左右键切换。');
  canvas.onkeydown=e=>{
   if(!['ArrowRight','ArrowLeft'].includes(e.key))return;
   e.preventDefault();
   choose(geneAtSlot(geneSlot(key)+(e.key==='ArrowLeft'?-1:1)),'key');
  };
  canvas.onclick=e=>{const id=graphics.hitGene(e);if(id!==null)choose(id,'pointer')};
 }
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
     else if(!still())pill.animate?.([{transform:'translateY(-6px)'},{transform:'none'}],{duration:310,easing:'ease-out'});
    }
   };
   pill.onlostpointercapture=pill.onpointercancel=clear;
   pill.onclick=e=>{if(!blocked||e.detail===0)advance(1);blocked=false};
   pill.ondragstart=()=>false;
  }
 }
 disposeScene=()=>{watch.disconnect();graphics.destroy()};
}
