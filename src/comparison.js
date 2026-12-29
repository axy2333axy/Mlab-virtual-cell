/* Hidden measurements never enter the prediction view. Thresholds describe the display,
   not a hypothesis test. A sign disagreement can involve tiny changes. */
const comparisonCuts=[.25,.5,1,2];
const comparisonKinds=[
 ['all','全部',''],['up','上调','▲'],['down','下调','▼'],['small','小变化','·'],
 ['miss','漏判','○'],['flip','反向','×']
];
function geneComparison(rows,cut,revealed=true){
 const axis=revealed?'v':'p';
 const ordered=[...rows].sort((a,b)=>Math.abs(b[axis])-Math.abs(a[axis])||a.j-b.j);
 const groups={all:ordered,up:[],down:[],small:[],miss:[],flip:[]};
 const marks=new Map();
 for(const r of ordered){
  const p=Math.abs(r.p)>=cut,v=revealed&&Math.abs(r.v)>=cut;
  const miss=v&&!p,flip=revealed&&r.p*r.v<0;
  const type=(revealed?v:p)?(r[axis]>0?'up':'down'):'small';
  groups[type].push(r);
  if(miss)groups.miss.push(r);
  if(flip)groups.flip.push(r);
  marks.set(r.j,{type,miss,flip,p,v});
 }
 return {cut,groups,marks,revealed};
}
// Append the very same display classifications to all 50 exported rows.
function geneTable(result,cut){
 const {rows}=result.scene,info=geneComparison(rows,cut);
 const all=new Map(rows.map(row=>[row.label,row]));
 const text={up:'上调',down:'下调',small:'小变化'};
 return result.csv.map((values,j)=>{
  if(!j)return [...values,'预测表达读数','实测表达读数','变化门槛（绝对值）','预测分类','实测分类','漏判（实测达门槛而预测未达）','反向（变化异号）'];
  const row=all.get(values[1]),mark=info.marks.get(row.j);
  const expected=row.start+row.p;
  return [...values,expected<0?'超出范围':expected,row.start+row.v,cut,
   mark.p?(row.p>0?'上调':'下调'):'小变化',text[mark.type],mark.miss?'是':'否',mark.flip?'是':'否'];
 });
}
function cpNumber(n){
 if(n===0)return '0.00';
 return labNum(n,Math.abs(n)<.005?Math.min(6,Math.ceil(-Math.log10(Math.abs(n)))):2);
}
function cpDifference(d){
 if(!d)return '无变化';
 return (d>0?'↑ ':'↓ ')+cpNumber(Math.abs(d));
}
function cpGeneNote(r,state){
 const {p,v,flip,miss}=state.marks.get(r.j);
 if(!state.revealed){
  if(r.start+r.p<0)return '预测降幅超过起始读数，无法换算成有效的表达值。揭晓实测后看看模型偏了多少。';
  return '预计'+(r.p>0?'上升 ':r.p<0?'下降 ':'变化 ')+cpNumber(Math.abs(r.p))+'。'+(p?'真实实验也有这么大的变化吗？':'幅度未达门槛。模型会漏掉它吗？');
 }
 const out=[];
 const describe=n=>(n>0?'上升 ':n<0?'下降 ':'变化 ')+cpNumber(Math.abs(n));
 if(miss){
  const direction=r.p*r.v>0?'方向预测正确。模型预计':'模型预测';
  out.push(direction+describe(r.p)+'，实测'+describe(r.v)+'。预测幅度未达 '+state.cut.toFixed(2)+' 的门槛，记为漏判。');
 }
 if(flip)out.push((miss?'方向也相反。':'模型预测'+describe(r.p)+'，实测'+describe(r.v)+'，方向相反。')+(!v&&!p?'两边都未达门槛，解读要谨慎。':''));
 if(!flip&&!miss){
  if(p&&!v)out.push('预测变化达到门槛，实测没有达到。');
  else if(!v)out.push('预测和实测变化都小于门槛。');
  else{
   const diff=Math.abs(r.v)-Math.abs(r.p);
   const what=r.v>0?'升幅':'降幅';
   out.push('预测'+describe(r.p)+'，实测'+describe(r.v)+'。'+(Math.abs(diff)<.005?'方向和幅度都很接近。':'方向正确，模型'+(diff>0?'低估':'高估')+'了'+what+'。'));
  }
 }
 if(r.start+r.p<0)out.push('预测降幅超过起始读数，无法换算成有效的表达值。');
 return out.join('');
}
function cpSummary(m,key,state){
 const {ko,effect,combo,gem}=visualConfig(m,2);
 const field=(main,sub,style='')=>[main,sub,style];
 if(ko){
  const j=m.lh?0:2,d=m.data[j];
  return {name:m.label+' 失去作用',items:[
   field(labNum(d.base,3)+'%',d.label+'占比'),
   field(m.lh?'发育受阻':'分支增强',m.lh?'早期脊索':'脊索前板','text'),
   field(labNum(d.v,3)+'%',d.label+'占比')],
   note:`<b>${d.label}</b>占比增加 ${labNum(d.v-d.base,3)} 个百分点。CellOracle 只给出发育方向，没有预测具体占比。`};
 }
 if(gem){
  return {name:m.label,items:[
   field('未提供','基线数值','text'),
   field(labSigned(m.p),'GPNMB RNA 对数变化'),
   field(m.obs,'表面蛋白','text')],
   note:`<b>${m.label}</b> 在候选中综合排名第 ${m.rank}。模型预测的是 RNA，实验检查的是表面蛋白，两者不能直接比较数值。`};
 }
 const row=displayMetric(m,effect&&!state.revealed?1:2,key);
 if(effect){
  const level=[row.start,row.start+row.p];
  if(state.revealed)level.push(row.start+row.v);
  const items=level.map((n,i)=>{
   const d=!i?0:i===1?row.p:row.v;
   const detail=i?cpDifference(d):'起始读数';
   return field(n<0?'超出范围':cpNumber(n),detail,(n<0?'text ':'')+(i&&d?(d>0?'plus':'minus'):''));
  });
  return {name:row.label,items,note:`<b>${row.label}</b>　${cpGeneNote(row,state)}`};
 }
 const label=combo?labSlot(key)+' · '+m.label:labDrug(row.label);
 const gap=row.v-row.p;
 const rank=labOrder(m.rows,'v')[0];
 const first=combo?labSlot(rank.j):labDrug(rank.label);
 return {name:label,items:[field('100','未处理对照'),
  field(labNum(row.p),'第 '+row.rank+' / '+m.rows.length+' 名'),
  field(labNum(row.v),'第 '+row.actualRank+' / '+m.rows.length+' 名')],
  note:`<b>${combo?labSlot(key):label+' · '+labDose(row.dose)+' nM'}</b>　实测${Math.abs(gap)<.05?'与预测很接近':'比预测'+(gap<0?'低 ':'高 ')+labNum(Math.abs(gap))}。实测生长读数最低的是 ${first}。`};
}
function cpFilters(revealed,cut){
 const controls=items=>items.map(([id,title,icon])=>`<button type="button" data-gene-filter="${id}" aria-pressed="${id==='all'}"><i aria-hidden="true">${icon}</i>${title} <span></span></button>`).join('');
 const basis=revealed?'实测变化':'预测变化';
 return `<div class="cpFilters">
  <div class="cpFilterGroups" role="group" aria-label="${basis}"><span class="cpBasis">${basis}</span>${controls(comparisonKinds.slice(0,4))}</div>
  ${revealed?`<div class="cpFilterGroups cpErrors" role="group" aria-label="预测偏差"><span class="cpBasis">预测偏差</span>${controls(comparisonKinds.slice(4))}</div>`:''}
  <label class="cpLimit">变化门槛 <select id="cpCut" aria-label="选择变化绝对值门槛">${comparisonCuts.map(t=>`<option value="${t}" ${t===cut?'selected':''}>≥ ${t.toFixed(2)}</option>`).join('')}</select></label>
 </div>`;
}
function cpSelect(m){
 if(!m.rows)return '';
 const gene=m.kind==='effect';
 const rows=gene?[...m.rows].sort((a,b)=>a.label.localeCompare(b.label)):labOrder(m.rows,'j');
 const name=gene?'基因':m.kind==='compare'?'搭配':'物质';
 return `<label class="cpSelect"><span>${name}</span><select id="vxInspect" aria-label="选择查看的${name}">${rows.map(x=>`<option value="${x.j}" ${x.j===m.key?'selected':''}>${axisLabel(m,x.j)}</option>`).join('')}</select></label>`;
}
function comparisonBoard(m,s){
 const {effect,ko,combo,gem}=visualConfig(m,2);
 const revealed=s.stage===2;
 const names=[effect?'干预前':ko?'正常组':gem?'处理前':'未处理对照','模型预测','实验实测'];
 const legend=effect?'点选基因，三栏同步切换。大数字是 RNA 表达量的对数读数。箭头表示相对干预前的变化，灰点表示变化小。'+(revealed?'实测图另标 ○ 漏判和 × 反向。这些基因已计入实测变化分组。':''):
  ko?'三行依次展示不同的细胞群。占比以全部细胞为分母。':
  gem?'示意仅区分 RNA 和表面蛋白。原表没有列出对照组的绝对读数。':
  '外圈显示生长读数。100 表示与对照相当，0 表示没有净增长。';
 const label=effect?m.label+' · 参考 '+s.k+' 类细胞':ko?'关闭 '+m.label:combo||gem?m.label:'单药干预';
 return `<div id="rxPanel" class="cpBoard" data-phase="${s.stage}" data-kind="${m.kind}" role="region" aria-label="三组同步对照" tabindex="-1">
  <div class="cpBar">
   <div class="vxState">${m.line}<em>${label}</em></div>
   <div class="vxTools">
    <button id="rxReset" title="恢复默认条件" aria-label="恢复默认条件">${sym('reset')}<span>恢复默认</span></button>
    <button id="vxReplay" aria-label="${revealed?'重播三组对比':'重播预测'}" title="${revealed?'重播三组对比':'重播预测'}">${viewIcon('replay')}<span>重播</span></button>
    <button id="vxPause" aria-label="暂停动效" title="暂停动效">${sym('pause')}</button>
   </div>
  </div>
  <div class="cpStage" id="vxScope">
   ${names.map((name,i)=>!revealed&&i===2?`<section class="cpColumn cpHidden" aria-labelledby="cpHeading2"><h2 id="cpHeading2">实验实测</h2><div class="cpImage"><button id="rxNext" type="button" aria-label="揭晓实测"><span id="cpUnmask">${sym('lock')}<span>揭晓实测</span></span></button></div><div class="cpReadout" aria-hidden="true"></div></section>`:`<section class="cpColumn" aria-labelledby="cpHeading${i}">
    <h2 id="cpHeading${i}">${name}</h2>
    <div class="cpImage"><canvas id="${['cpStart','vxCanvas','cpMeasured'][i]}" data-channel="${i}" role="img" ${effect?'tabindex="0"':''} aria-label="${name}"></canvas></div>
    <div class="cpReadout" id="cpScore${i}"></div>
   </section>`).join('')}
  </div>
  ${effect?cpFilters(revealed,s.cut??1):''}
  <div class="cpInfo">
   ${m.rows?`<div class="cpPick">${cpSelect(m)}${effect?'<div id="cpNames" role="group" aria-label="点选基因联动三组"></div>':inspectShortcuts(m,2,m.key)}</div>`:''}
   <div class="cpDecision">
    <p id="cpText" aria-live="polite" aria-atomic="true"></p>
    <div class="rxActions"><button class="rxBack" id="rxBack">${sym('left')} ${revealed?'只看预测':'调整条件'}</button>${revealed?`<button class="btn" id="vxRetry">${viewIcon('adjust')} 调整条件</button>`:''}</div>
   </div>
  </div>
 </div>
 <div class="vxCaption cpCaption"><div>${legend}</div><a href="#rxEvidence" id="vxDetails">${revealed?'查看详细对照':'查看预测依据'} ${sym('chevron')}</a></div>
 ${effect&&revealed?`<details class="cpHow"><summary>如何判断上调、下调和漏判？</summary>
 <p>这 50 个基因来自同一组公开数据。模型参考其他免疫细胞的反应来预测目标细胞，实验列展示 8 位供者的平均结果。点位只用于对齐基因，动画不反映实际位置或反应速度。</p>
 <p>实测变化的绝对值达到所选门槛时，正数算上调，负数算下调，其余归为小变化。大数字是表达读数，预测值由起始读数加上预测变化得到。门槛按未取整的变化量判断，显示值有四舍五入。</p>
 <p>实测达到门槛、预测未达到，记作漏判。原始变化一正一负，记作反向，即使两者都很小。这两项是额外标记，不能和前三类相加。门槛只用于看图，不能替代统计检验。RNA 的升降也不能直接说明蛋白被激活或抑制。</p>
 </details>`:''}`;
}
function cpGeneKeys(m,group,info,expanded){
 const list=info.groups[group],all=group==='all';
 const picks=all?[info.groups.up[0],info.groups.down[0],...info.groups.miss.slice(0,2),info.groups.flip[0],...list]:list;
 const chosen=[...new Set(picks.filter(Boolean))].slice(0,5);
 // A pick from the full table, canvas or keyboard stays visible when collapsed.
 const active=list.find(r=>r.j===m.key);
 if(active&&!chosen.includes(active))chosen[chosen.length-1]=active;
 const shown=expanded?list:chosen;
 const buttons=shown.map(r=>{
  const {type,miss,flip}=info.marks.get(r.j);
  const mark=flip?'×':type==='up'?'▲':type==='down'?'▼':'·';
  const title=(type==='up'?'上调':type==='down'?'下调':'小变化')+(miss?'，漏判':'')+(flip?'，反向':'');
  return `<button data-view-key="${r.j}" aria-label="${r.label}，${title}" data-effect="${type}" ${miss?'data-missed':''} aria-pressed="${m.key===r.j}"><i aria-hidden="true">${mark}</i>${r.label}</button>`;
 });
 if(list.length>chosen.length)buttons.push(`<button id="cpExpand" aria-expanded="${expanded}">${expanded?'收起名单':'展开名单'} ${sym('chevron')}</button>`);
 return buttons.join('');
}
function bindComparison(m,s,change,arrival){
 const {effect,combo}=visualConfig(m,2),board=$('rxPanel');
 let key=m.key,group='all',expanded=false;
 const revealed=s.stage===2;
 let info=effect?geneComparison(m.rows,s.cut??1,revealed):null;
 const plot=comparisonPlot(board,m,choose,step,effect&&arrival?.reveal);
 const motion=bindMotion(plot);
 function filterControls(){
  board.querySelectorAll('[data-gene-filter]').forEach(b=>{
   const id=b.dataset.geneFilter,count=info.groups[id].length;
   b.querySelector('span').textContent=count;
   b.setAttribute('aria-pressed',String(id===group));
   b.disabled=!count;
  });
  $('cpNames').innerHTML=cpGeneKeys(m,group,info,expanded);
 }
 function show(id,animate=false){
  syncReadoutSelection(id);
  const {name,items,note}=cpSummary(m,id,info);
  for(const [i,[value,sub,style]] of items.entries()){
   const cell=$('cpScore'+i);
   cell.innerHTML=`<b>${value}</b><span>${sub}</span>`;
   cell.className='cpReadout '+style;
   if(animate&&!document.body.hasAttribute('data-frozen'))cell.animate?.([{opacity:.52,transform:'translateY(3px)'},{opacity:1,transform:'none'}],{duration:200,easing:'cubic-bezier(.22,1,.36,1)'});
   const canvas=cell.previousElementSibling.firstElementChild;
   const heading=$('cpHeading'+i).textContent;
   canvas.setAttribute('aria-label',heading+'，'+name+'，'+value+'，'+sub.replace('↑','升高').replace('↓','降低')+(effect?'。点选基因或按左右键切换。':''));
  }
  board.querySelectorAll('[data-view-key]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.viewKey===id)));
  if($('vxInspect'))$('vxInspect').value=id;
  $('cpText').innerHTML=note;
  if(effect){
   const d=info.marks.get(id);
   board.dataset.match=d.miss?'miss':d.flip?'flip':d.type;
  }
  plot.inspect(id,info,group,animate);
 }
 function choose(id,source='canvas'){
  if(!m.rows?.some(o=>o.j===id))return;
  if(combo&&key!==id)return change(id,source==='select'?'#vxInspect':'[data-view-key="'+id+'"]');
  if(effect&&!info.groups[group].some(r=>r.j===id)){
   group='all';expanded=false;filterControls();
  }
  const animate=key!==id;
  key=m.key=id;
  if(effect){
   s.gene=id;
   if(!expanded&&!$('cpNames').querySelector('[data-view-key="'+id+'"]'))filterControls();
  }else if(!combo)s.drug=id;
  show(id,animate);
  if(source==='quick'&&board.querySelector('.cpStage').getBoundingClientRect().top<document.querySelector('.bar').offsetHeight){
   board.scrollIntoView({block:'start',behavior:document.body.hasAttribute('data-frozen')?'instant':'smooth'});
  }
 }
 function step(delta){
  const items=info.groups[group];
  const j=items.findIndex(x=>x.j===key);
  choose(items[(j+delta+items.length)%items.length].j);
 }
 function applyFilter(id,retain=false){
  group=info.groups[id].length?id:'all';
  const items=info.groups[group];
  const next=(retain||group==='all')&&items.some(r=>r.j===key)?key:items[0].j;
  expanded=false;
  filterControls();
  choose(next);
 }
 if(effect){
  filterControls();
  $('cpCut').onchange=e=>{
   s.cut=Number(e.target.value);
   info=geneComparison(m.rows,s.cut,revealed);
   applyFilter(group,true);
  };
 }
 board.addEventListener('click',e=>{
  const filter=e.target.closest('[data-gene-filter]');
  if(filter){applyFilter(filter.dataset.geneFilter);return}
  const el=e.target.closest('[data-view-key]');
  if(el){choose(+el.dataset.viewKey,'quick');return}
  if(e.target.closest('#cpExpand')){
   expanded=!expanded;filterControls();
   $('cpExpand').focus({preventScroll:true});
   if(!expanded)$('cpExpand').scrollIntoView({block:'nearest'});
  }
 });
 if($('vxInspect'))$('vxInspect').onchange=e=>choose(+e.target.value,'select');
 show(key);
 disposeScene=()=>{motion();plot.destroy()};
 return choose;
}
