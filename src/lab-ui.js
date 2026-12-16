const demoLab=(()=>{
// Fictional check values are kept separate from the data used for prediction.
 const exercises=[
  {
   title:'想让雌二醇合成增加，先试谁？',given:'三种成分的作用方向',hint:'先把 B 对 C 从“促进”改成“抑制”，看看名单会不会换。',
   need:'要查每条关系的方向、证据来自哪种细胞，以及 KGN 里是否有这些蛋白。没有依据时选“未知”。',
   how:'A、D 经过 B 再影响 C，F 直接影响 C。假设 C 促进雌二醇合成，每遇到一次抑制，方向就反过来。只按方向筛选，不计算强度或成功概率。真实细胞还可能有其他途径。',
   check:'对入选和未入选的成分分别核对处理组与对照组。是否真的增加分泌量，还要测培养液里的雌二醇。'
  },
  {
   title:'只测了蛋白 C 的活性，能估出雌二醇吗？',given:'同批测过的两项数据',hint:'拖动新一批的活性值，试试超出参考范围时，电脑还会不会报数。',
   need:'每行来自一个独立批次，同一行两项要同时测过。处理条件、时间和培养液体积要可比。这里选的是蛋白活性，单有 RNA 不能直接代入。',
   how:'拿活性值一低一高、离新样本最近的两批，按距离估计中间值。碰到相同活性就直接参考那批。超出范围时停止估算。教学表每行的活性须不同。',
   check:'用另一批两项都测过、但未参与估算的样本核对。多批误差足够小才值得继续。估计值要另存，不能补成实测记录。'
  },
  {
   title:'雌二醇总量的变化，能用细胞数解释吗？',given:'两组总量和活细胞数',hint:'先不填处理组的活细胞数，再试 10 万和 15 万。总量相同，解释为什么变了？',
   need:'比较同一时段内培养液净新增的雌二醇总量（pg）和期间平均活细胞数（万）。若原表是浓度，要先考虑体积和起始量。终点细胞数未必代表期间平均数。',
   how:'先假设每万个活细胞贡献一样多，推算处理组需要多少细胞。再用你补的计数，把两组总量分别除以活细胞数，比较每万个活细胞对应的量。',
   check:'这只能检查“全靠细胞数量变化”是否说得通。还需考虑误差和独立重复。要查某条蛋白通路，还需要能区分具体机制的实验。'
  },
  {
   title:'A 和 D 分别试过了，一起加会怎样？',given:'三组雌二醇浓度',hint:'先试“变化量相加”，再试“倍数相乘”。看看同一批数据会给出什么答案。',
   need:'需要同一时间、相同培养条件下的对照、单加 A、单加 D 三组。比较合用结果时，A 和 D 的用量应与各自单加时一致。',
   how:'相加时，把两组各自相对对照的变化加回对照。相乘时，把两组各自相对对照的倍数相乘，再乘对照。这是两种比较标准，三组数据无法告诉你哪一种最合适。',
   check:'先选好比较标准，再核对真实合用组和独立重复。高于一种预期不等于已经证实协同。出现负浓度时，这个算法在当前条件下就不适用。'
  }
 ];
 const sessions=new Map();
 const dir=x=>x>0?'促进':x<0?'抑制':'未知';
 const arrow=x=>x>0?'↑':x<0?'↓':'?';
 const dirWord=x=>x>0?'增加':x<0?'减少':'未知';
 const num=x=>x===null?'—':Math.abs(x)<1e-10?'0':Math.abs(x)<.01||Math.abs(x)>999999?x.toPrecision(3):String(+x.toFixed(2));
 const plus=x=>(x>=-1e-10?'+ ':'− ')+num(Math.abs(x));
 const change=x=>Math.abs(x)<1e-8?'不变':(x>0?'增加 ':'减少 ')+num(Math.abs(x))+'%';
 let idx,u,id,def,s,exportRows;
 const answer={estimate:96,compare:158};
 const canReveal=()=>id==='estimate'?
  JSON.stringify(s.pairs)===JSON.stringify(labExample(id).pairs)&&s.target===70:
  id==='compare'&&s.base===100&&s.a===125&&s.d===115;
 const field=(key,name,value,opts='')=>`<input type="number" inputmode="decimal" step="any" min="0" max="100000" data-input="${key}" aria-label="${name}" value="${value??''}" ${opts}>`;
 const numberRow=(key,label,unit,placeholder='')=>`<label class="simRow"><span>${label}</span>${field(key,label,s[key],`placeholder="${placeholder}"`)}<small>${unit}</small></label>`;
 function buttons(key,items,label){
  return `<div class="simSwitch" role="group" aria-label="${label}">${items.map(([v,t])=>`<button type="button" data-set="${key}" data-value="${v}" aria-pressed="${s[key]===v}">${t}</button>`).join('')}</div>`;
 }
 function inputs(){
  if(id==='screen'){
   const signs=[[1,'促进'],[-1,'抑制'],[0,'未知']];
   return `<div class="simGoal"><b>想看到</b>${buttons('goal',[[1,'合成增加'],[-1,'合成减少']],'希望看到的变化')}</div>
    <div class="simSignRows">${[['A','A 对 B'],['D','D 对 B'],['F','F 对 C'],['relay','B 对 C']].map(([k,t])=>`<div><b>${t}</b>${buttons(k,signs,t)}</div>`).join('')}</div>
    <p class="simFixed">${sym('lock')} 先假设蛋白 C 促进雌二醇合成</p>`;
  }
  if(id==='estimate'){
   return `<div class="simPairHead"><span>批次</span><span>C 活性<small>相对值</small></span><span>雌二醇<small>pg/mL</small></span></div>
    ${s.pairs.map(([a,b],i)=>`<div class="simPair"><span>${no(i+1)}</span>${field('x'+i,'第 '+(i+1)+' 批活性',a)}${field('y'+i,'第 '+(i+1)+' 批雌二醇',b)}</div>`).join('')}
    <div class="simNew"><label>新一批的 C 活性 ${field('target','新一批的 C 活性',s.target)}</label>
    <input id="simRange" type="range" min="0" step="1" aria-label="拖动新一批活性值" value="${Math.round(s.target||0)}"></div>`;
  }
  if(id==='why'){
   return `<div class="simGroup">同一时段内，净新增的雌二醇</div>
    ${numberRow('base','对照组总量','pg')}${numberRow('treated','处理组总量','pg')}
    <div class="simGroup simLine">这段时间内，平均有多少活细胞？</div>
    ${numberRow('before','对照组细胞数','万')}${numberRow('after','处理组细胞数','万','未测')}
    ${buttons('after',[[null,'未测'],[10,'10 万'],[12,'12 万'],[15,'15 万']],'补上处理组的活细胞数')}`;
  }
  return `<div class="simGroup">同一时间点的雌二醇读数</div>
   ${numberRow('base','对照组','pg/mL')}${numberRow('a','只加 A','pg/mL')}${numberRow('d','只加 D','pg/mL')}
   <div class="simGroup simLine">你想按哪种假设算？</div>
   ${buttons('rule',[['add','变化量相加'],['multiply','倍数相乘']],'合用计算规则')}
   <p id="simRule" class="simFixed"></p>`;
 }
 function verifyBlock(){
  if(!(id in answer))return '';
  return `<div class="simVerify"><div><b>${id==='estimate'?'这批的雌二醇':'A + D 合用组'}</b><small>仅用于核对，不参与预测</small></div>
  <label>${field('actual','雌二醇核对值',s.actual,'placeholder="未测"')}<small>pg/mL</small></label>
  <button id="simReveal" type="button"></button></div>`;
 }
 function topLine(label,value,note=''){
  return `<div class="simRead"><div><small>${label}</small><div class="simBig">${value}</div></div>${note?`<div class="simReadNote">${note.split('<br>').map(part=>'<span>'+part+'</span>').join('')}</div>`:''}</div>`;
 }
 function svg(body,desc,view='0 0 560 190'){
  return `<svg class="simPlot" role="img" aria-label="${desc}" viewBox="${view}">${body}</svg>`;
 }
 const line=(x,y,x2,y2,color='#6684a9',attr='')=>`<line x1="${x}" y1="${y}" x2="${x2}" y2="${y2}" stroke="${color}" ${attr}/>`;
 const txt=(x,y,t,color='#dce8fe',size=15,pos='middle')=>`<text x="${x}" y="${y}" text-anchor="${pos}" font-size="${size}" fill="${color}">${t}</text>`;
 const mint='#69f4d4',blue='#99bfff',peach='#ffbb89',dim='#b5c9e6';
 const tint=n=>n>0?mint:n<0?peach:dim;
 const packet=(scene,sentence,mini,rows)=>({scene,sentence,mini,rows});
function circuit(p){
  const nodes=[[48,p.key,1],...(p.direct?[]:[[191,'B',p.edge]]),[p.direct?270:343,'C',p.effect],[507,arrow(p.effect),p.effect]];
  const edges=p.direct?[p.edge,1]:[p.edge,s.relay,1];
  let g=`<defs><radialGradient id="simHalo"><stop stop-color="#4c86ce" stop-opacity=".4"/><stop offset="1" stop-color="#75b1ff" stop-opacity=".04"/></radialGradient></defs>
  <ellipse cx="274" cy="92" rx="178" ry="84" stroke="#6595c3" stroke-opacity=".55" fill="url(#simHalo)"/>
  <ellipse cx="274" cy="92" rx="171" ry="78" stroke="#a6cafd" stroke-opacity=".4" stroke-dasharray="2 6" fill="none"/>
  ${txt(272,34,'KGN 细胞内',dim,15)}`;
  nodes.forEach(([x,k,v],i)=>{
   const color=i===0?blue:tint(v),y=89;
   if(i>0){
    const edge=edges[i-1],x1=nodes[i-1][0]+38,x2=x-38,c=tint(edge);
    g+=line(x1,y,x2,y,c,`stroke-width="2.5" ${!edge?'stroke-dasharray="4 5"':''}`);
    if(edge>0)g+=`<path d="M${x2-9} 82l10 7-10 7" fill="none" stroke="${c}" stroke-width="3"/>`;
    if(edge<0)g+=line(x2,78,x2,100,c,'stroke-width="4"');
    g+=txt((x1+x2)/2,74,dir(edge),c,16);
   }
   g+=`<circle cx="${x}" cy="${y}" r="34" fill="${color}" opacity=".08"/>
    <circle cx="${x}" cy="${y}" r="28" fill="${color}" fill-opacity=".13" stroke="${color}" stroke-width="1.8"/>
    ${txt(x,98,k,color,i===nodes.length-1?32:26)}
    ${txt(x,146,i===0?'成分':i===nodes.length-1?'雌二醇合成':'蛋白 '+arrow(v),color,16)}`;
  });
  return svg(g,'成分 '+p.key+' 经过'+(p.direct?'蛋白 C':'蛋白 B、C')+'，推算合成方向为'+dirWord(p.effect));
 }
 function screen(r){
  const p=r.paths.find(x=>x.key===s.focus),join=xs=>xs.join('、');
  const result=r.match.length?'优先试 '+join(r.match):'暂无符合项';
  const missing=r.unknown.length?join(r.unknown)+' 还缺作用方向。':'';
  const scene=topLine('候选名单 · 只看方向',result,`希望合成${dirWord(s.goal)}<br>点下方成分看推演过程`)+circuit(p)
   +`<div class="simPick">${r.paths.map(q=>`<button data-pick="${q.key}" aria-pressed="${p.key===q.key}" style="--tag:${tint(q.effect)}"><b>${q.key} ${arrow(q.effect)}</b> ${q.rank==='match'?'符合':q.rank==='reverse'?'相反':'待查'}</button>`).join('')}</div>`;
  const logic=p.gap?`还不清楚 ${p.gap} 的作用方向，不能判断 ${p.key} 的效果。`:`${p.key} ${dir(p.edge)}${p.direct?' C':' B，B 又'+dir(s.relay)+' C'}，按这条路线，雌二醇合成可能${dirWord(p.effect)}。`;
  const sentence=logic+(p.gap?'':missing)+' 只靠这些关系，无法算出分泌量。';
  return packet(scene,sentence,result,[['希望合成',dirWord(s.goal)],['B 对 C',dir(s.relay)],['C 对合成','假定促进'],['成分','直接作用对象','输入方向','合成方向推测','筛选结果','待查关系'],...r.paths.map(q=>[q.key,q.direct?'C':'B',dir(q.edge),dirWord(q.effect),{match:'优先验证',reverse:'方向相反',unknown:'待补证据'}[q.rank],q.gap])]);
 }
 function scatter(r){
  const xmax=Math.max(...r.pairs.map(v=>v[0]),r.x,1)*1.05;
  const ymax=Math.max(...r.pairs.map(v=>v[1]),r.actual||0,1)*1.08;
  const x=a=>64+465*a/xmax,y=b=>167-131*b/ymax;
  let g=txt(60,18,'雌二醇（pg/mL）',dim,15,'start')+txt(528,208,'C 活性（相对值）',dim,15,'end');
  for(const q of [0,.5,1]){
   const v=q*ymax/1.08;
   g+=line(64,y(v),538,y(v),'#6581a5','opacity=".55" stroke-dasharray="3 5"')+txt(55,y(v)+5,num(v),dim,14,'end');
  }
  g+=line(64,33,64,167)+line(64,167,538,167);
  const pts=r.pairs.map(([a,b])=>[x(a),y(b)]);
  g+=`<polyline points="${pts.map(p=>p.join(',')).join(' ')}" stroke="#9ebefa" fill="none" stroke-width="2" opacity=".68"/>`;
  if(r.near.length===2)g+=line(...r.near.flatMap(([a,b])=>[x(a),y(b)]),mint,'stroke-width="3"');
  let last=-Infinity;
  for(const [a,b] of r.pairs){
   g+=`<circle cx="${x(a)}" cy="${y(b)}" r="5" fill="${blue}" stroke="#16305a" stroke-width="1.5"/>`;
   if(x(a)-last>58){g+=txt(x(a),186,num(a),dim,14);last=x(a)}
  }
  const u=x(r.x);
  g+=line(u,30,u,167,mint,'stroke-dasharray="4 4"');
  if(r.estimate!==null){
   const v=y(r.estimate);
   g+=`<circle cx="${u}" cy="${v}" r="12" fill="${mint}" opacity=".2"/><circle cx="${u}" cy="${v}" r="6" fill="${mint}" stroke="#14364c"/>`;
  }
  if(r.actual!==null)g+=`<path d="M${u} ${y(r.actual)-7}l7 7-7 7-7-7Z" fill="none" stroke="${peach}" stroke-width="2.5"/>`;
  return svg(g,`参考批次的活性和雌二醇浓度。新活性 ${num(r.x)}，${r.estimate===null?'超出参考范围':'估算值 '+num(r.estimate)}`,'0 0 560 217');
 }
 function estimate(r){
  const value=r.estimate===null?'超出范围，暂不估算':num(r.estimate)+' pg/mL';
  const where=r.near.length===2?`参考活性 ${r.near[0][0]} 和 ${r.near[1][0]} 的两批`:r.near.length?'参考同活性的一批':`参考范围 ${r.pairs[0][0]} 至 ${r.pairs.at(-1)[0]}`;
  const note=r.error===null?where:`与核对值相差 ${num(r.error)} pg/mL`;
  const scene=topLine('新一批的雌二醇估计值',value,`C 活性 ${num(r.x)}<br>${note}`)+scatter(r)+`<div class="simLegend"><span>● 配对数据</span><span>● 估计值</span>${r.actual===null?'':'<span>◇ 核对值</span>'}</div>`;
  const bracket=r.near.length===2?`C 活性 ${r.near[0][0]} 和 ${r.near[1][0]} 对应 ${r.near[0][1]} 和 ${r.near[1][1]} pg/mL。沿两点间的直线，活性 ${num(r.x)} 对应 ${value}。`:`参考同活性的一批，估计这批为 ${value}。`;
  const sentence=r.estimate===null?`已有数据的活性只覆盖 ${r.pairs[0][0]} 到 ${r.pairs.at(-1)[0]}。要估 ${r.x}，需要再找接近这个水平的配对数据。`:
   bracket+(r.actual===null?'这批还没核对，不能当成测量结果。':`核对值是 ${num(r.actual)} pg/mL，差了 ${num(r.error)} pg/mL。一批的误差不能代表以后每一批。`);
  return packet(scene,sentence,value,[['批次','C活性_相对值','雌二醇输入_pg_mL'],...s.pairs.map(([a,b],i)=>[i+1,a,b]),['新批次活性',r.x],['雌二醇估算_pg_mL',r.estimate??'超出参考范围'],['仅供核对_pg_mL',r.actual??'未提供'],['绝对误差_pg_mL',r.error??'无法计算']]);
 }
function wells(r){
  let g='';
  for(const [i,n,total,unit] of [[0,r.n,r.b,r.perBase],[1,r.m,r.t,r.perTreated]]){
   const x=i?418:141,c=i?mint:blue;
   const count=n===null?0:Math.max(1,Math.round(n/Math.max(2*r.n,r.m||0)*28));
   g+=`<ellipse cx="${x}" cy="82" rx="108" ry="43" fill="#0e2244" stroke="${c}" stroke-opacity=".7"/>
     <path d="M${x-108},63v19a108 43 0 0 0 216 0V63" fill="${c}" fill-opacity=".12" stroke="${c}" stroke-opacity=".6"/>
     <ellipse cx="${x}" cy="63" rx="108" ry="43" fill="#194068" stroke="${c}" stroke-width="2"/>
     <ellipse cx="${x}" cy="63" rx="100" ry="37" fill="#0b294b" stroke="${c}" stroke-opacity=".36"/>`;
   for(let j=0;j<count;j++){
    const z=j*2.39996,rad=Math.sqrt((j+.45)/28);
    const xx=x+88*Math.cos(z)*rad,yy=63+31*Math.sin(z)*rad;
    g+=`<ellipse cx="${xx}" cy="${yy}" rx="8" ry="5.8" fill="${c}" fill-opacity=".41" stroke="${c}" stroke-width=".9"/><circle cx="${xx+1.25}" cy="${yy}" r="3" fill="${c}"/>`;
   }
   if(n===null)g+=txt(x,74,'?',dim,36);
   g+=txt(x,151,(i?'处理组':'对照组')+' · '+num(total)+' pg',c,19);
   g+=txt(x,179,n===null?'尚未补入活细胞数':`${num(n)} 万个 · 每万 ${num(unit)} pg`,dim,16);
  }
  return svg(g,'两组活细胞数量对比，按比例近似示意，详细数值见图下。','0 0 560 191');
 }
 function why(r){
  const first=r.m===null,value=first?num(r.predictedCount)+' 万个':change(r.perChange);
  const label=first?'若只靠数量变化，处理组应有':'每万个活细胞对应的雌二醇';
  const scene=topLine(label,value,`总量${change(r.totalChange)}<br>${first?'还缺处理组细胞计数':'按相同时段比较'}`)+wells(r)+`<div class="simLegend">${first?'补入处理组细胞数，检查这个解释':'亮点按两组细胞数的比例示意'}</div>`;
  const note=first?`假如每万个细胞贡献一样多，处理组要有 ${num(r.predictedCount)} 万个细胞才能得到 ${num(r.t)} pg。只知道总量，还分不清原因。`:
   `按对照组水平，${num(r.m)} 万个细胞预计对应 ${num(r.expected)} pg。`+(Math.abs(r.perChange)<1e-8?'和输入总量一致，单靠数量就能解释这组数字，但别的机制仍可能存在。':`输入的是 ${num(r.t)} pg，每万个细胞对应的量${change(r.perChange)}。只用细胞数量解释不了全部差异。`);
  return packet(scene,note,label+' '+value,[['分组','净新增雌二醇_pg','平均活细胞数_万','每万对应量_pg'],['对照组',r.b,r.n,r.perBase],['处理组',r.t,r.m??'未测',r.perTreated??'未知'],['只改变数量时所需细胞数_万',r.predictedCount],['按对照每万贡献计算的预期总量_pg',r.expected??'未知'],['总量变化_百分比',r.totalChange],['每万对应量变化_百分比',r.perChange??'未知']]);
 }
 function bars(r){
  const values=[r.b,r.a,r.d,r.prediction,...(r.actual===null?[]:[r.actual])];
  let g='';
  const top=Math.max(...values.map(v=>v??0));
  g+=line(12,156,548,156,'#6986a8');
  values.forEach((v,i)=>{
   const x=18+(i+.5)*524/values.length,h=v===null?0:118*v/top;
   const c=i===4?peach:i===3?mint:blue;
   g+=`<rect x="${x-30}" y="${156-h}" width="60" height="${h}" rx="5" fill="${c}" fill-opacity="${i===3 ? .16 : .7}" stroke="${c}" stroke-width="2" ${i===3?'stroke-dasharray="5 3"':''}/>`;
   g+=txt(x,145-h,num(v),c,17)+txt(x,182,['对照','只加 A','只加 D','合用预期','合用核对'][i],c,16);
  });
  return svg(g,`雌二醇浓度，从左到右依次为 ${values.map(num).join('，')} pg/mL`);
 }
 function compare(r){
  const add=s.rule==='add',valid=r.prediction!==null;
  const value=valid?num(r.prediction)+' pg/mL':'相加假设不适用';
  const formula=add?`${num(r.b)} ${plus(r.a-r.b)} ${plus(r.d-r.b)}`:`${num(r.b)} × (${num(r.a)} ÷ ${num(r.b)}) × (${num(r.d)} ÷ ${num(r.b)})`;
  const scene=topLine('A + D 合用预期',value,`${add?'按变化量相加':'按倍数相乘'}<br>${!valid?'算出的值为负数':r.delta===null?'虚线柱为推算结果':'与预期相差 '+num(Math.abs(r.delta))+' pg/mL'}`)+bars(r)+`<div class="simLegend">${formula} = ${num(add?r.add:r.multiply)} ${valid?'pg/mL':'（舍弃）'}</div>`;
  const note=!valid?'两种下降量相加会算出负浓度。这说明相加假设在这里不适用，不能把这个数当作浓度。':
    (r.actual===null?`先按选定规则得到 ${value}。合用这一组还没测，不能从单加结果直接判断两者是否互相增强。`:
    `合用核对值为 ${num(r.actual)} pg/mL，`+(Math.abs(r.delta)<1e-8?'与当前预期相同。':`比当前预期${r.delta>0?'高':'低'} ${num(Math.abs(r.delta))} pg/mL。`)+'换一个假设再看。只凭这次差值，不能断定协同或拮抗。');
  return packet(scene,note,value,[['对照_pg_mL',r.b],['只加A_pg_mL',r.a],['只加D_pg_mL',r.d],['假设',add?'变化量相加':'倍数相乘'],['合用预期_pg_mL',r.prediction??'假设不适用'],['合用核对值_pg_mL',r.actual??'未提供'],['核对值减去预期_pg_mL',r.delta??'无法计算']]);
 }
function sync(){
  const root=$('simulate');
  root.querySelectorAll('[data-set]').forEach(b=>b.setAttribute('aria-pressed',String(String(s[b.dataset.set])===b.dataset.value)));
  if(id==='estimate'){
   const range=$('simRange');
   const max=Math.max(1,...s.pairs.map(p=>p[0]||0));
   range.max=Math.min(100000,Math.max(Math.ceil(max*1.2),Math.ceil(s.target||0)));
   range.step=range.max<10?'0.01':range.max<50?'0.1':'1';
   range.value=s.target||0;
   range.setAttribute('aria-valuetext',range.value+' 相对活性');
  }
  if(id==='compare')$('simRule').textContent=s.rule==='add'?'把两种成分各自带来的增减量，加回对照值。':'把两种成分相对对照的倍数相乘，再乘对照值。';
  if($('simReveal')){
   const enabled=canReveal();
   $('simReveal').textContent=s.actual!==null?'清空核对值':enabled?'揭晓示例答案':'填入核对值';
   $('simReveal').disabled=false;
  }
  const area=$('simScene'),focused=document.activeElement?.dataset.pick;
  const defaults=labExample(id);
  const edited=Object.keys(defaults).some(k=>k!=='focus'&&JSON.stringify(s[k])!==JSON.stringify(defaults[k])&&!(k==='actual'&&s.fromExample));
  $('simDataType').textContent=edited?'KGN 教学推算 · 已改输入':'KGN 教学推算 · 虚构示例';
  $('simQuestion').textContent=id==='screen'?`想让雌二醇合成${dirWord(s.goal)}，先试谁？`:def.title;
  try{
   const result=labModels[id](s);
   const packet={screen,estimate,why,compare}[id](result);
   area.innerHTML=packet.scene;
   if(focused)area.querySelector(`[data-pick="${focused}"]`)?.focus({preventScroll:true});
   $('simSummary').textContent=packet.sentence;
   $('simMini').textContent=packet.mini;
   exportRows=[['Mlab','教学推算','不代表真实 KGN 实验'],['用途',u.name],['来源',$('simDataType').textContent],...packet.rows,
    ...(id in answer?[['核对值来源',s.actual===null?'未填写':s.fromExample?'留出的虚构示例':'手动填写']]:[]),['解读',packet.sentence]];
  }catch(error){
   if(!(error instanceof RangeError))throw error;
   area.innerHTML=`<div class="simWait">${sym('data')}<b>还需要检查输入</b><p>${error.message}</p></div>`;
   $('simSummary').textContent='修正输入后会自动重算。';
   $('simMini').textContent=error.message;exportRows=null;
  }
  $('simExport').disabled=!exportRows;
  if($('simReveal')&&!exportRows&&s.actual===null)$('simReveal').disabled=true;
 }
 function csv(){
  if(!exportRows)return;
  const str=exportRows.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n');
  const href=URL.createObjectURL(new Blob(['\uFEFF',str],{type:'text/csv;charset=utf-8'}));
  const a=document.createElement('a');a.href=href;a.download='Mlab_'+id+'_教学推算.csv';a.click();
  setTimeout(()=>URL.revokeObjectURL(href),5000);
 }
 function fill(k,v){
  const el=$('simulate').querySelector(`[data-input="${k}"]`);
  if(el)el.value=v??'';
 }
 function update(k,v){
  if(/^[xy]\d$/.test(k))s.pairs[+k[1]][k[0]==='x'?0:1]=v;
  else s[k]=v;
  if(k==='actual')s.fromExample=false;
  if(id==='screen')s.focus=(k==='relay'||k==='goal')?(labDirections(s).match[0]||'A'):k;
  // Any change in the samples invalidates the previous held-out value.
  if(id in answer&&k!=='actual'&&k!=='rule'){
   s.actual=null;s.fromExample=false;fill('actual',null);
  }
  sync();
 }
 function interact(e){
  const b=e.target.closest('button');
  if(!b||b.disabled)return;
  if(b.dataset.set){
   const raw=b.dataset.value,k=b.dataset.set;
   const v=raw==='null'?null:k==='rule'?raw:Number(raw);
   fill(k,v);update(k,v);
  }else if(b.dataset.pick){
   s.focus=b.dataset.pick;sync();
  }else if(b.id==='simReset'){
   sessions.delete(id);open(idx);$('simReset').focus({preventScroll:true});
  }else if(b.id==='simReveal'){
   if(s.actual!==null){s.actual=null;s.fromExample=false}
   else if(canReveal()){s.actual=answer[id];s.fromExample=true}
   else{$('simulate').querySelector('[data-input=actual]').focus();return}
   fill('actual',s.actual);sync();
  }else if(b.id==='simExport')csv();
  else if(b.id==='quickOutput')$('simResult').scrollIntoView({block:'start'});
 }
 function onInput(e){
  const el=e.target,k=el.dataset.input;
  if(el.id==='simRange'){const n=+el.valueAsNumber.toFixed(el.max<10?2:el.max<50?1:0);fill('target',n);update('target',n)}
  else if(k){
   const optional=k==='after'||k==='actual';
   update(k,el.value===''?(optional&&!el.validity.badInput?null:''):el.valueAsNumber);
  }
 }
 function open(index){
  idx=index;u=uses[idx];id=u.id;def=exercises[idx];
  if(!sessions.has(id))sessions.set(id,labExample(id));
  s=sessions.get(id);
  const el=$('simulate');
  el.className='wrap simRoom '+useType(u);
  const secondary=id==='why'?['ko','再试虚拟敲除 IRS-1']:id==='compare'?['split','再试分两次加胰岛素']:null;
  el.innerHTML=`<div class="simTop"><a href="#uses">${sym('left')} 四种用途</a><b>${sym('flask')} 动手模拟细胞</b><a href="${talkURL(idx+2)}">${sym('book')} 组会第 ${idx+2} 页</a></div>
   <nav class="uNav" aria-label="选择模拟用途">${uses.map((v,j)=>`<a class="${useType(v)}" href="${labURL(v)}" ${j===idx?'aria-current="page"':''}><b>${no(j+1)}</b>${v.name}</a>`).join('')}</nav>
   <div class="simTitle"><h1 id="simQuestion"></h1><span id="simDataType"></span></div>
   <div class="simLayout">
    <section class="simForm"><div class="simHdr"><h2>${sym('data')} 输入数据</h2><button type="button" id="simReset">${sym('reset')} 恢复示例</button></div>
     <p class="simSub">${def.given} · 改动即重算</p>
     <div class="simInputs">${inputs()}</div>
     <button type="button" id="quickOutput"><span>看结果</span><b id="simMini"></b>${sym('right')}</button>
    </section>
    <section class="simOut" id="simResult"><div class="simHdr"><h2>${sym('scope')} 模拟结果</h2><button id="simExport" type="button">${sym('pdf')} 导出数据 CSV</button></div>
     <div id="simScene"></div>
     ${verifyBlock()}
     <div class="simWords"><b>${sym('idea')} 怎么解释</b><p id="simSummary" role="status"></p></div>
    </section>
   </div>
   <div class="simTip"><span>试一试</span><p>${def.hint}</p></div>
   <details class="simGuide"><summary>真实研究要给什么数据？这里怎么算的？</summary>
    <div>${[['要准备',def.need],['怎么算',def.how],['怎么验证',def.check]].map(([h,p])=>`<div><b>${h}</b><p>${p}</p></div>`).join('')}</div>
    <p>这是简化的教学规则，不调用 AI，也没有运行原论文的软件。输入只在当前页面计算，切换用途时保留，刷新后恢复示例。${id in answer?'示例答案是留作核对的虚构值。改动基础数据后，请自行填写核对值。':''}</p>
   </details>
   <div class="simLinks"><a href="${useURL(u)}">${sym('book')} 读真实案例</a>${secondary?`<a href="#simulate/${secondary[0]}">${secondary[1]} ${sym('chevron')}</a>`:''}<a class="btn" href="${idx===3?'#seminar/6':labURL(uses[idx+1])}">${idx===3?'回顾四种用途':'下一项 · '+uses[idx+1].short} ${sym('right')}</a></div>`;
  el.onclick=interact;el.oninput=onInput;sync();
 }
 return {open};
})();
function openLab(index){demoLab.open(index)}
