// DeepMind report, Table A.21. Five of the ten joint leads were tested.
// Rank, compound, reported predicted RNA LFC, target, measured surface marker outcome.
const labGemData=[
 [1,'NVP-BHG712',3.67,'EPHA2','三种细胞系均升高'],
 [2,'Tesaglitazar',4.10,'PPARA','未见明显升高'],
 [3,'TGX-221',4.78,'PIK3CB','未见明显升高'],
 [7,'Marimastat',3.03,'MMP2','在 B-CPAP 中升高'],
 [8,'DMH-1',3.89,'BMPR1B','在 B-CPAP 中升高']
];
const cgReport='https://storage.googleapis.com/deepmind-media/gemma/cellgemma-report.pdf';
const gemState={stage:0,choice:1};
function rxGoogle(s){
 const answer=s.stage===2,g=labGemData,best=g[0],chosen=g[s.choice];
 const options=g.map(x=>x[1]).sort(),scale=`<div class="rxContext">${['B-CPAP','IHH-4','TPC-1'].map((c,i)=>`<div><span>细胞系 0${i+1}</span><b>${c}</b></div>`).join('')}</div>`;
 let csv=[],panel=labStory('能把细胞表面的标记变多吗？','有些肿瘤细胞的 GPNMB 标记很少，免疫细胞难以认出它们。研究者想找到能让这个标记增多的物质。看看你会先试哪一种。')+scale+
  labHint('从约 1.5 万种物质到 5 个实验对象','先按基因和药物两条线索综合排序，再从前十名中挑出五个不同类别的候选。这里隐藏了它们的排名和实验结果。');
 if(s.stage===1)panel=labStory('按 RNA 升幅和综合排名，首选不同',`TGX-221 的预测 RNA 升幅最大。结合基因和药物两轮筛选，${best[1]} 的综合排名最高。`)+
  rxAxes(g.map((x,j)=>({j,label:x[1],sub:'综合第 '+x[0]+' 名',p:x[2]})),[['p','模型预测的 GPNMB 基因表达变化','var(--prediction)']],v=>labSigned(v),'按综合排名排列')+
  labHint('实验要查另一件事','图中是模型估计的 RNA 对数变化。真正关心的是细胞表面的蛋白标记有没有增加。两者未必同步。');
 if(answer){
  panel=labStory('5 种候选物中，3 种使表面标记增多','TGX-221 的预测 RNA 升幅最大，实测表面蛋白却没有明显升高。综合排名第一的候选物在三种细胞系中都有反应。点选下表任意一行，对照这两项结果。')+
   `<div class="rxDelta">${g.map((x,j)=>`<div class="${s.choice===j?'myPick':''}"><div>${labLocate(j,x[1])}<small>综合第 ${x[0]} 名　·　预测 RNA ${labSigned(x[2])}</small></div><strong class="${j===1||j===2?'miss':''}">${x[4]}</strong></div>`).join('')}</div>`+
   labHint('为什么不能说模型准确率是 60%？','只测了前十里的五个，它们经过人工挑选。其他候选缺少同样的核对，算不出整体命中率。表面蛋白升高也不能直接推断临床效果。');
  csv=[['综合排名','候选物','关联靶点（待验证）','模型预测 GPNMB RNA 对数变化','表面蛋白实验观察','当前选择'],...g.map((x,j)=>[x[0],x[1],x[3],x[2],x[4],s.choice===j?'是':'否'])];
 }
 return {scene:{kind:'gem',line:'人甲状腺癌细胞',label:chosen[1],...(s.stage?{p:chosen[2],rank:chosen[0]}:{}),...(answer?{obs:chosen[4]}:{})},panel,csv,controls:labSelect('choice','挑一个你想先验证的候选',options,options.indexOf(chosen[1])),
 given:'三种人甲状腺癌细胞系原有的基因读数、候选物结构和基因调控线索。',hidden:'五个候选经实验核对后，细胞表面的 GPNMB 蛋白是否升高。',note:'Google DeepMind 技术报告，2026 年 12 月。这里逐步打开原报告的预测与验证记录，不在网页启动 CellGemma。',
 method:'按技术报告表 A.21 整理已送检的五项。综合名次基于基因筛选与药物筛选的一致性，不能用 RNA 预测幅度直接替代。实验观察按作者图 5 和附图 A.12–15 概括，不把未送检的名次算成失败。研究者另外做了免疫细胞共培养实验。这里没有把模型输出当成蛋白实测或人体结论。',refs:[[cgReport+'#page=85','技术报告 · 表 A.21'],[cgReport+'#page=12','图 5 · 细胞实验'],['https://blog.google/innovation-and-ai/models-and-research/google-deepmind/cellgemma/','Google 研究介绍']],try:'点上方“单药模拟”，换一套数据，在自己浏览器里训练一个小模型，再和简单平均比。'};
}
// Lab controls and labels. Each activity keeps its own state until a refresh.
const labDefaults=[
 {line:atlasData.screen.lines.indexOf('HT29'),part:0,drug:2},
 {line:4,k:3},
 {run:0,guess:0},
 {line:atlasData.screen.lines.indexOf('A549/ATCC'),pair:2,choice:4}
];
const labState=labDefaults.map(x=>({...x,stage:0}));
const labTitle=[
 ['加一种物质，细胞生长会变慢吗？','从 25 种候选中选一种。模型同时给出全部候选的排名。','浏览器计算'],
 ['加入干扰素 β，哪些基因会变？','对照干预前、模型预测和真实实验，找出模型漏掉的变化。','教学模型'],
 ['关掉一个基因，细胞会走向哪里？','先看斑马鱼胚胎的两条发育路径，再用实验数据核对预测方向。','论文复盘'],
 ['两种物质一起加，会发生什么？','比较九组搭配，找出生长读数最低的一组。','论文复盘']
];
const labRef={
 drug:['https://zenodo.org/records/4135059','Julkunen 等 · NCI-ALMANAC 数据与逐项预测'],
 growth:['https://dctd.cancer.gov/drug-discovery-development/assays/high-throughput-screening-services/nci60/submitting-compounds/screening-methodology.pdf','NCI 生长读数说明'],
 geo:['https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE96583','GEO · GSE96583'],
 kang:['https://pmc.ncbi.nlm.nih.gov/articles/PMC5784859/','Kang 等 · 2018'],
 cc:['https://creativecommons.org/licenses/by/4.0/','CC BY 4.0']
};
const cellCN=['CD4 T 细胞','CD8 T 细胞','自然杀伤细胞','B 细胞','CD14⁺ 单核细胞','FCGR3A⁺ 单核细胞'];
const fishTypes=['早期脊索','成熟脊索','脊索前板'];
const fishRuns=['noto · 突变体','noto · 另一组实验','lhx1a · 新候选'];
const drugWords={'Arsenic trioxide':'三氧化二砷','Floxuridine':'氟尿苷','Bortezomib':'硼替佐米','Gefitinib':'吉非替尼','Chlorambucil':'苯丁酸氮芥','Dacarbazine':'达卡巴嗪','Lomustine':'洛莫司汀','Cabazitaxel':'卡巴他赛','Crizotinib':'克唑替尼','Oxaliplatin':'奥沙利铂','Mitoxantrone':'米托蒽醌','Cytarabine hydrochloride':'盐酸阿糖胞苷','Thioguanine':'硫鸟嘌呤','Teniposide':'替尼泊苷'};
const labDrug=name=>drugWords[name]||name;
const labNum=(v,d=1)=>Number(v).toFixed(d);
const labSigned=(v,n=2)=>(v>0?'+':'')+labNum(v,n);
const labDose=a=>+((a*1e9).toPrecision(6));
const labSlot=j=>['A','B','C'][Math.floor(j/3)]+(j%3+1);
const labLocate=(j,name)=>j==null?name:`<button type="button" class="rxLocate" data-locate="${j}" aria-controls="rxPanel" title="在细胞图中查看" aria-label="在细胞图中查看 ${name}">${name}</button>`;
const labTable=(cols,rows,items)=>`<div class="rxScroll" tabindex="0" role="region" aria-label="数据明细"><table><thead><tr>${cols.map(x=>`<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${rows.map((r,i)=>`<tr>${r.map((x,k)=>`<td>${k===0&&items?labLocate(items[i].j,x):x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const labDetails=(title,s)=>`<details class="rxDetail"><summary>${title}</summary>${s}</details>`;
const labSelect=(key,label,opts,val)=>`<label class="rxInput">${label}<select data-field="${key}" id="rx-${key}">${opts.map((x,j)=>`<option value="${j}" ${val===j?'selected':''}>${x}</option>`).join('')}</select></label>`;
const labChoice=(key,label,opts,val,values)=>`<fieldset class="rxInput"><legend>${label}</legend><div>${opts.map((x,j)=>`<button data-pick="${key}" data-num="${values?values[j]:j}" aria-pressed="${val===(values?values[j]:j)}">${x}</button>`).join('')}</div></fieldset>`;
const labHint=(tag,body)=>`<div class="rxHint"><b>${tag}</b><p>${body}</p></div>`;
const labStory=(a,b)=>`<div class="rxStory"><h3>${a}</h3><p>${b}</p></div>`;
const labScore=(rows,unit)=>{const m=labError(rows),b=labError(rows,'base');
 return `平均差距为 <b>${labNum(m,2)}</b>${unit}，简单参照为 <b>${labNum(b,2)}</b>${unit}。这一次${Math.abs(m-b)<.005?'两者接近':m<b?'模型误差更小':'简单参照误差更小'}。`};
const growthInfo='生长读数越低，抑制越强。100 表示与对照生长相当，0 表示没有净增长，负值表示低于起点。这里的读数不能当作存活率。';
function rxAxes(rows,keys,fmt,extra='',extent=rows){
 const ns=extent.flatMap(r=>keys.map(([key])=>r[key])),lo=Math.min(0,...ns),hi=Math.max(0,...ns),range=hi-lo||1;
 const x=n=>Math.max(0,Math.min(100,(n-lo)/range*100));
 return `<div class="rxChart"><div class="rxLegend">${keys.map(([,name,color])=>`<span style="--dot:${color}">${name}</span>`).join('')}${extra}${rows.some(r=>r.j!=null)?'<small>点选一行，在细胞图中查看</small>':''}</div>
 ${rows.map(r=>`<div class="rxRow" data-record="${r.j??''}"><div class="rxName">${labLocate(r.j,r.label)}${r.sub?`<small>${r.sub}</small>`:''}</div><div class="rxBars">${keys.map(([k,name,color])=>`<div><div class="rxTrack" style="--zero:${x(0)}%"><i ${r[k]<0?'data-negative':''} style="left:${Math.min(x(0),x(r[k]))}%;width:${Math.abs(x(0)-x(r[k]))}%;background:${color}"></i></div><b style="color:${color}" aria-label="${name} ${fmt(r[k])}">${fmt(r[k])}</b></div>`).join('')}</div></div>`).join('')}</div>`;
}
const rxP=['p','模型预测','var(--prediction)'],rxV=['v','实验实测','var(--observation)'],rxO=['base','对照占比','var(--previous)'];

// Both rankings are built only after the answer is revealed. The bars
// share an axis across the two lists and scores always use the full data.
function rankedReadout(rows,n,genes){
 const actual=labOrder(rows,'v',genes),entries=rows.slice(0,n).concat(actual.slice(0,n));
 const format=genes?v=>labSigned(v):v=>labNum(v);
 const chart=(source,key)=>{
  const other=key==='p'?actual:rows;
  const label=key==='p'?'实测':'预测';
  const mapped=source.slice(0,n).map((r,j)=>{
   const rank=other.findIndex(x=>x.j===r.j)+1;
   const name=genes?r.label:labDrug(r.label);
   return {...r,label:(j+1)+'　'+name,sub:(genes?'':labDose(r.dose)+' nM · ')+label+'第 '+rank+' 名'};
  });
  return rxAxes(mapped,[rxP,rxV],format,genes?'升幅越大越靠前':'生长读数越低越靠前',entries);
 };
 return `<div class="rankings"><div class="rankSwitch" role="group" aria-label="切换排名依据">
  <button aria-pressed="true" aria-controls="predRanks">预测前 ${n}</button>
  <button aria-pressed="false" aria-controls="trueRanks">实测前 ${n}</button>
  <i aria-hidden="true"></i></div>
  <div id="predRanks">${chart(rows,'p')}</div>
  <div id="trueRanks" hidden>${chart(actual,'v')}</div></div>`;
}
function initRankings(el){
 const section=el.querySelector('.rankings');
 if(!section)return;
 const controls=section.querySelectorAll('.rankSwitch button');
 controls.forEach(b=>b.onclick=()=>{
  if(b.getAttribute('aria-pressed')==='true')return;
  const rects=new Map();
  for(const row of section.querySelectorAll('.rxRow')){
   if(row.offsetWidth)rects.set(row.dataset.record,row.getBoundingClientRect().top);
  }
  controls.forEach(a=>{
   a.setAttribute('aria-pressed',String(a===b));
   $(a.getAttribute('aria-controls')).hidden=a!==b;
  });
  if(document.body.hasAttribute('data-frozen'))return;
  const next=$(b.getAttribute('aria-controls'));
  next.querySelectorAll('.rxRow').forEach(row=>{
   const before=rects.get(row.dataset.record),delta=before-row.getBoundingClientRect().top;
   row.animate?.([before==null?{opacity:0,transform:'translateY(12px)'}:{transform:'translateY('+delta+'px)'},{opacity:1,transform:'none'}],{duration:300,easing:'cubic-bezier(.22,1,.36,1)'});
  });
 });
}
const rxLine=(s)=>labSelect('line','选择目标细胞系',atlasData.screen.lines,s.line);
const rxSources=(linked)=>linked.map(pair=>ref(...pair)).join('　');
const rxShared='动画只表示数据变化，不能反映真实形态和反应速度。';
function rxBenchmarks(part){
 const d=atlasData.screen;
 let win=0,first=0,avg=0;
 d.lines.forEach((_,i)=>{
  const r=labAnswers(labScreen(d,i,part),d.growth[i]),best=labOrder(r,'v')[0].j;
  win+=Number(labError(r)<labError(r,'base'));
  first+=Number(r[0].j===best);avg+=Number(labOrder(r,'base')[0].j===best)
 });
 return {win,first,avg};
}
function rxScreen(s){
 const d=atlasData.screen, name=d.lines[s.line],split=labSplit(d,s.line,s.part);
 const selected=split.hidden.includes(s.drug)?s.drug:split.hidden[0];
 const scene={kind:'screen',line:name,label:labDrug(d.agents[selected]),dose:labDose(d.dose[selected]),key:selected};
 const training=split.seen.map(j=>({label:labDrug(d.agents[j]),sub:d.agents[j],v:d.growth[s.line][j],dose:d.dose[j]}));
 let panel='';
 const answer=s.stage===2;
 const data=['药物','实验档位 (nM)','生长读数'];
 let csv=[];
 if(!s.stage){
  const order=labOrder(training,'v');
  panel=labStory(name+' 已有的 25 种反应','下图显示已测组中生长读数最低的 4 种。接下来预测另外 25 种。')+
   rxAxes(order.slice(0,4).map(r=>({...r,sub:labDose(r.dose)+' nM'})),[['v','已知实测','var(--previous)']],v=>labNum(v))+
   labDetails('查看 25 种已测数据和 25 个候选名称',labTable(data,order.map(r=>[r.sub,labDose(r.dose),labNum(r.v,2)]))+'<p>待筛选的候选</p><p>'+split.hidden.map(j=>d.agents[j]).join('、')+'</p>');
 }else{
  const guess=labScreen(d,s.line,s.part),r=answer?labAnswers(guess,d.growth[s.line]):guess;
  scene.rows=r;
  const easy=labOrder(r,'base')[0],best=r[0],real=answer&&labOrder(r,'v')[0],hit=answer&&labHits(r,3);
  panel=answer?labStory(`预测前三，${hit} 个进入实测前三`,
    `优先选的是 <b>${labDrug(best.label)}</b>。${real.j===best.j?'实测它也排第一。':'实测第一是 <b>'+labDrug(real.label)+'</b>，在预测中排第 '+(r.indexOf(real)+1)+'。'} 按其他细胞的平均值会选 ${labDrug(easy.label)}。`):
    labStory(`优先核对${labDrug(best.label)}`,`下图是模型认为生长最慢的三种处理。只按其他 59 种细胞的平均读数，首选${labDrug(easy.label)}。${easy.j!==best.j?'两种选法不同，实测支持谁？':'这次两种选法相同。看看数值能差多少。'}`);
  panel+=answer?rankedReadout(r,3,false):rxAxes(r.slice(0,3).map(v=>({...v,sub:labDose(v.dose)+' nM',label:labDrug(v.label)})),[rxP],v=>labNum(v),'越低越靠前');
  if(answer){
   const bench=rxBenchmarks(s.part);
   const actualTop=labOrder(r,'v').slice(0,3).map(q=>labDrug(q.label)).join('、');
   panel+=`<p class="rxFocus">实测前三依次是 ${actualTop}。</p>`;
   panel+=labHint('不能只看猜中的一个',`25 个候选对实测的${labScore(r,' 点')} 将 60 种细胞轮流留出，模型在其中 ${bench.win} 种误差更小。按首选是否命中，模型为 ${bench.first}/60，平均值为 ${bench.avg}/60。`);
   csv=[['细胞系','用途','药物','原始实验浓度 nM','模型估计','其他细胞平均','实测生长读数'],...training.map(r=>[name,'输入',r.sub,labDose(r.dose),'','',r.v]),...r.map(v=>[name,'留出',v.label,labDose(v.dose),v.p,v.base,v.v])];
  }
  panel+=labDetails('查看全部 25 种候选（按预测排序）',labTable(['药物','nM','预测','平均',...(answer?['实测']:[])],r.map(q=>[q.label,labDose(q.dose),labNum(q.p),labNum(q.base),...(answer?[labNum(q.v)]:[])]),r));
 }
 return {scene,panel,csv,controls:rxLine(s)+labChoice('part','候选批次',['A 组','B 组'],s.part)+labSelect('drug','选择加入的物质',split.hidden.map(j=>labDrug(d.agents[j])+' · '+labDose(d.dose[j])+' nM'),split.hidden.indexOf(selected)),
 given:'另外 59 种细胞的反应表，以及目标细胞对 25 种已测物质的反应。',hidden:name+' 对剩余 25 种的实测生长读数。',
 note:growthInfo,method:'网页现场训练岭回归。它从 59 种细胞学习已知 25 项与待筛 25 项的关系，再给留出的细胞打分。按药物英文名排序，奇偶位置轮流藏起。各药取本研究已测浓度排序的中间档，偶数时用靠上的一档。同一细胞、药物和浓度在不同配对表中出现多次时取中位数。每种物质的档位不同，不能比较药物本身的效力。默认 HT29 展示选对首位的情形，换成 MCF7 看反例。',refs:[labRef.drug,labRef.growth,labRef.cc],try:'切换 MCF7 或交换 A、B 两组。看看模型会不会输给平均值。'};
}

function rxImmune(s){
 const d=atlasData.immune,t=s.line,name=cellCN[t],other=labNeighbours(d.features,t,s.k);
 const scene={kind:'effect',label:'干扰素 β',line:name,key:s.gene??0,genes:d.genes,start:d.start[t]};
 const names=other.map(r=>cellCN[r.i]).join('、'),answer=s.stage===2;
 const cols=['基因','刺激前','预测变化',...(answer?['实测变化']:[])];
 let panel='',csv=[];
 if(!s.stage){
  const refs=other.map(r=>({label:cellCN[r.i],v:d.delta[r.i][0]}));
  panel=labStory('先看参考细胞怎样回应信号',`按刺激前 150 个基因的读数，最接近${name}的是${cellCN[other[0].i]}。下面是各参考细胞中 ISG15 这一个基因的变化，待会儿模型会同时预测 50 个。`)+
     rxAxes(refs,[['v','参考细胞实测变化','var(--previous)']],v=>labSigned(v))+
     labDetails('查看 50 个基因的输入',labTable(['基因',name+' 刺激前',...other.map(r=>cellCN[r.i]+' 变化')],d.genes.map((g,j)=>[g,labNum(d.start[t][j],3),...other.map(r=>labSigned(d.delta[r.i][j]))])));
 }else{
  const pred=labImmune(d,t,s.k),r=answer?labAnswers(pred,d.delta[t]):pred;
  scene.rows=r;
  const first=answer&&labOrder(r,'v',true)[0],err=answer&&[...r].sort((x,y)=>Math.abs(y.p-y.v)-Math.abs(x.p-x.v))[0];
  panel=answer?labStory(`实测升幅第一是 ${first.label}`,`预测前五名中，有 <b>${labHits(r,5,false)} 个</b>进入实测前五。${first.label} 在预测中排第 ${r.indexOf(first)+1} 名。${first===r[0]?'方向和首位都对，还要看幅度。':'如果只测模型的第一名，就会漏掉它。'}`):
    labStory(`模型把 ${r[0].label} 排在第一`,`它根据${names}的反应，推测${name}受刺激后的变化。这是预测升幅最大的五个基因，实测排第一的也会是它吗？`);
  panel+=answer?rankedReadout(r,5,true):rxAxes(r.slice(0,5),[rxP],v=>labSigned(v),'按预测升幅');
  if(answer){
   const refError=labMean(r.map(q=>Math.abs(q.v-labMean(d.delta.filter((_,i)=>i!==t).map(v=>v[q.j])))));
   panel+=labHint('哪一个最意外？',`偏差最大的是 <b>${err.label}</b>，预测 ${labSigned(err.p)}，实测 ${labSigned(err.v)}。50 项的平均误差为 <b>${labNum(labError(r),2)}</b>，直接平均其余 5 类细胞的变化为 ${labNum(refError,2)}，全部猜不变为 ${labNum(labError(r,'base'),2)}。这次${labError(r)<refError?'按细胞相似程度加权，误差更小。':'直接取平均值的误差没有更大。'}`);
   csv=[['目标','基因','刺激前','预测变化','实测变化',...other.map(e=>cellCN[e.i]+' 参考变化')],...r.map(v=>[name,v.label,v.start,v.p,v.v,...other.map(e=>d.delta[e.i][v.j])])];
  }
  panel+=labDetails('查看全部 50 个基因（按预测排序）',labTable(cols,r.map(v=>[v.label,labNum(v.start,3),labSigned(v.p),...(answer?[labSigned(v.v)]:[])]),r));
 }
 return {scene,panel,csv,controls:labSelect('line','选择免疫细胞',cellCN,t)+labChoice('k','参考几类相似的细胞？',['最近 1 类','最近 3 类','全部 5 类'],s.k,[1,3,5]),
 given:`8 位供者，6 类细胞。${name}刺激前的读数，以及参考细胞前后的变化。`,hidden:name+' 刺激后的基因读数，刺激为干扰素 β。',
 note:'正数表示升高，负数表示降低。图中用的是经过对数换算的基因读数变化，不能直接读成倍数。',
 method:`GSE96583 第二批。选取六类明确的单个细胞，共 23,981 个。每位供者按细胞类型和处理汇总计数，换算成每万份读数，取 log₂(1+读数)，再对 8 人等权平均。目标细胞刺激前 ${d.counts[0][t]} 个，刺激后 ${d.counts[1][t]} 个。按未刺激细胞中差别最大的 150 个基因计算距离，越相似的参考细胞权重越高。用距离倒数加权推测 50 个指定基因的变化。这里考的是同一批供者跨细胞类型预测，基因面板偏重干扰素反应，不能推及整个转录组或新供者。此处使用教学模型，未运行 scGen。`,
 refs:[labRef.geo,labRef.kang,[uses[1].url,'scGen 原研究']],try:'比较 CD14⁺ 单核细胞和 CD4 T 细胞中 CXCL10 的升幅。'};
}
function rxFish(s){
 const test=atlasData.fish[s.run],lh=s.run===2,g=lh?'lhx1a':'noto',answer=s.stage===2;
 const data=test.map((row,j)=>({label:fishTypes[j],base:100*row[0],...(answer?{v:100*row[1]}:{})}));
 const guess=['另一支增多','早期细胞积累','仅凭已知说不准'];
 const fate=lh?'早期分化受阻，成熟脊索可能变少':'脊索发育受阻，脊索前板分支增强';
 let panel=labStory('正常发育有两条分支','脊索在早期起支撑作用，脊索前板是旁边另一类组织。若成熟脊索细胞减少，你会先查哪一支？')+
  rxAxes(data,[rxO],v=>labNum(v,3)+'%','占全部细胞的比例');
 let csv=[];
 if(s.stage===1)panel=labStory(g+' 失去作用后',`论文模型提示，<b>${fate}</b>。模型根据正常胚胎的调控关系推演发育方向，没有报一个精确的占比。`)+labHint('接下来该查什么？',lh?'如果发育在早期受阻，早期脊索细胞可能堆积。比较早期和成熟两组的占比。':'过去已知脊索会受影响。请特别看另一支，脊索前板细胞的占比会升高吗？');
 if(answer){
  const a=data[lh?0:2],change=(a.v/a.base-1)*100;
  panel=labStory(lh?'早期积累，成熟细胞减少':'另一条分支的占比确实升高',`${a.label}从 ${labNum(a.base,3)}% 变为 ${labNum(a.v,3)}%，增加 ${labNum(a.v-a.base,3)} 个百分点，相对增加约 <b>${labNum(change,1)}%</b>。${s.guess===2?'你选择了保留判断。':s.guess===(lh?1:0)?'你关注的变化在实测中出现了。':'你选择的解释和这次数据不吻合。'}`)+
   rxAxes(data,[rxO,['v','失去作用后','var(--observation)']],v=>labNum(v,3)+'%')+
   labHint('模型多告诉了我们什么？',lh?'研究者从 232 个基因中筛出了 lhx1a。实测支持它可能参与成熟过程，仍需分清它是直接调控，还是通过其他环节起作用。':'它指出了一个原先没料到的变化，脊索前板这一支可能增多。占比的分母是全部细胞，单凭占比还无法证明细胞从一支转到了另一支。');
  csv=[['实验','细胞群','对照占比 %','失去功能后占比 %','相差百分点','论文方向（整组）','我的预判'],...data.map(v=>[fishRuns[s.run],v.label,v.base,v.v,v.v-v.base,fate,guess[s.guess]])];
 }
 return {scene:{kind:'why',line:'斑马鱼胚胎',label:g,lh,data,...(s.stage?{fate}:{})},panel,csv,controls:labSelect('run','选择基因和实验',fishRuns,s.run)+labSelect('guess','你预期哪种变化？',guess,s.guess),
 given:'论文采用正常胚胎的细胞图谱与基因调控信息。下图用对应实验的对照组帮助读图。',hidden:g+' 失去作用后三类细胞的实测占比。',
 note:'发育方向来自原论文。百分数是独立实验中各类细胞占全部细胞的比例，图表由公开附表重新绘制。',
 method:'CellOracle 从正常发育数据推断调控网络，模拟基因失效后细胞状态可能往哪里变。网页按原文图 3–5 复盘方向，未重新训练模型。三组实测分别取附表 4 第二张表的第 9、12、11 行，第 30、29、27 行和第 39、41、45 行。各用自身对照，不跨实验比较绝对值。阶段积累是结合实验观察提出的解释，不能单凭图示追踪单个细胞。',refs:[[uses[2].url,'Kamimoto 等 · 图 3–5 与附表 4'],labRef.cc],try:'换到另一个基因。两组的成熟脊索都减少，早期脊索却怎样变化？'};
}

function rxCompare(s){
 const c=atlasData.combo[s.pair],name=atlasData.screen.lines[s.line],guess=labGrid(c,s.line),answer=s.stage===2;
 const rows=answer?labAnswers(guess,c.v[s.line]):guess;
 const picked=rows[s.choice],best=labOrder(rows)[0],win=answer&&labOrder(rows,'v')[0];
 const color=v=>Math.max(.03,Math.min(.29,(110-v)/520));
 const matrix=`<div class="rxMatrix"><div class="rxCorner">nM</div>${c.b.map((v,j)=>`<strong>${j+1}<small>${labDose(v)} nM</small></strong>`).join('')}
 ${rows.map((q,j)=>`${j%3===0?`<strong>${labSlot(j)[0]}<small>${labDose(q.a)} nM</small></strong>`:''}
 <button class="rxSquare" data-square="${j}" aria-pressed="${s.choice===j}" style="--shade:${s.stage?color(q.p):.035}">
 <span>${labSlot(j)}${s.stage&&q===best?' · 预测首选':''}${answer&&q===win?' · 实测最低':''}</span>
 ${!s.stage?`<b>${s.choice===j?'已选':'?'}</b>`:`<b>${labNum(q.p)}</b>${answer?`<em>${labNum(q.v)}</em>`:''}`}</button>`).join('')}</div>`;
 let panel=labStory('选一格，记下你的判断',`竖排 A–C 是${labDrug(c.x)}的三档浓度，横排 1–3 是${labDrug(c.y)}的三档浓度。每一格代表两种物质一起加的一次实验条件。`);
 if(s.stage===1)panel=labStory(`模型首选 ${labSlot(best.j)}，你选了 ${labSlot(s.choice)}`,`色块越深，预测生长越慢。整对组合没有参与这轮模型训练。点选格子可以对照单独处理的结果。`);
 if(answer)panel=labStory(`实测最低是 ${labSlot(win.j)} · ${labNum(win.v)}`,`模型选了 ${labSlot(best.j)}，实测排第 ${labOrder(rows,'v').indexOf(best)+1}。你当前选择的 ${labSlot(s.choice)} 排第 ${labOrder(rows,'v').indexOf(picked)+1}。${best===win?'首选命中，还要比较九格整体误差。':'实测最强的搭配与模型首选不同。'}`);
 panel+=`<div class="rxLegend"><span>↓ ${labDrug(c.x)}</span><span>→ ${labDrug(c.y)}</span>${s.stage?'<b>上 · 预测</b>':''}${answer?'<em>下 · 实测</em>':''}</div>`+matrix+
  `<p class="rxFocus"><b>${labSlot(s.choice)} 单用参照</b>　${labDrug(c.x)} ${labNum(picked.x)}，${labDrug(c.y)} ${labNum(picked.y)}。${answer?'合用实测 '+labNum(picked.v)+'。':''}</p>`;
 let csv=[];
 if(answer){
  panel+=labHint('选对一格，等于每格都准吗？',`九格对实测的${labScore(rows,' 点')}参照取两次单用中较低的生长读数，不能据此判定协同作用。`);
  csv=[['细胞系','格子','物质 A','A 浓度 nM','A 单用','物质 B','B 浓度 nM','B 单用','comboFM 预测','合用实测','核对分组','当前选择'],...rows.map(r=>[name,labSlot(r.j),c.x,labDose(r.a),r.x,c.y,labDose(r.b),r.y,r.p,r.v,c.fold,r===picked?'是':'否'])];
 }
 return {scene:{kind:'compare',line:name,label:labDrug(c.x)+' ＋ '+labDrug(c.y),pair:[labDrug(c.x),labDrug(c.y)],doses:[c.a.map(labDose),c.b.map(labDose)],key:s.choice,...(s.stage?{rows}:{})},panel,csv,controls:rxLine(s)+labSelect('pair','选择两种物质',atlasData.combo.map(q=>labDrug(q.x)+' ＋ '+labDrug(q.y)),s.pair),
 given:`${name} 两种单独处理的结果，以及其他组合、浓度和细胞系的反应。`,hidden:`${c.x} ＋ ${c.y} 这一整对的联合反应。`,
 note:growthInfo,method:`取 comboFM 论文图 2 “新药物组合”任务的 5 阶模型，第 ${c.fold} 折。作者在训练时留出整对药物。公开表中两种书写顺序共用同一个实测值，核实后对两个预测取平均。这里展示 5 对组合，覆盖 60 种细胞系，原始浓度从 mol/L 换算到 nM。网页读取原有预测，重新计算名次和差距，不在网页运行原模型。实验读数只对应所选细胞和浓度。`,refs:[labRef.drug,[uses[3].url,'comboFM 论文'],labRef.growth,labRef.cc],try:'试着换一对物质。在 A549/ATCC 中对比第一对和第三对，简单参照有时会赢。'};
}
function labCSVFile(i,r,s){
 const data=r.scene.kind==='effect'?geneTable(r,s.cut??1):r.csv;
 const clean=x=>'"'+String(typeof x==='number'?Number(x.toFixed(7)):x).replaceAll('"','""')+'"';
 const lines=[
  ['Mlab',uses[i].name,location.hash==='#simulate/cellgemma'?'CellGemma 复盘':labTitle[i][2]],['数据出处',...r.refs.map(pair=>pair[0])],
  ['模型输入',r.given],['核对对象',r.hidden],['读数说明',r.note],['方法与限制',r.method],[],...data
 ].map(a=>a.map(clean).join(','));
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob(['\uFEFF'+lines.join('\r\n')],{type:'text/csv;charset=utf-8'}));
 a.download='Mlab-'+(location.hash==='#simulate/cellgemma'?'cellgemma':uses[i].id)+'.csv';document.body.append(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}
function openLab(i,arrival){
 releaseViewer();
 const gem=location.hash==='#simulate/cellgemma';
 const u=uses[i],s=gem?gemState:labState[i],el=$('simulate');
 const info=gem?['哪一种物质能让表面标记增多？','重看 CellGemma 筛选记录，核对五个候选的表面蛋白实验。','CellGemma 复盘']:labTitle[i];
 const r=gem?rxGoogle(s):[rxScreen,rxImmune,rxFish,rxCompare][i](s);
 const last=s.stage===2;
 const caption=i===1&&s.stage?'教学模型参考其他免疫细胞的反应，预测 RNA 变化，再与 8 位供者的实测均值对照。':info[1];
 el.className='wrap simRoom '+useType(u);
 const modeSwitch=`<div class="rxSwitch" role="group" aria-label="选择初筛方式"><a href="#simulate/screen" ${!gem?'aria-current=page':''}>单药模拟</a><a href="#simulate/cellgemma" ${gem?'aria-current=page':''}>CellGemma 复盘</a></div>`;
 el.innerHTML=`<header class="rxHeader"><div><h1>${info[0]}</h1><p>${caption}</p></div>${i===0?modeSwitch:''}</header>
 ${createViewer(r,s)}
 <div class="rxShell" id="rxEvidence" tabindex="-1" aria-label="公开数据与详细结果">
 <section class="rxPanel" data-phase="${s.stage}" aria-label="实验数据">
  <div class="vxRecord"><span>${info[2]}　/　${['输入数据','模型预测','实测对照'][s.stage]}</span>${last?`<button id="rxCsv">${viewIcon('down')} 导出 CSV</button>`:''}</div>
  <div class="rxResult">${r.panel}</div>
 </section>
 <aside class="rxSide">
 <details class="rxBoundary" ${(s.showNotes??matchMedia('(min-width:841px)').matches)?'open':''}>
 <summary>哪些数据参与了预测？</summary><div class="rxKnown"><b>模型输入</b><p>${r.given}</p></div>
 <div class="rxKnown blind"><b>${last?'用于验证':'暂不参与预测'}</b><p>${r.hidden}</p></div>
 <p class="rxTip">${r.note}</p></details>
 ${last?`<p class="rxTry"><b>换个条件</b>${r.try}</p>`:''}
 <div class="rxSource"><h3>数据来源</h3><p>${rxSources(r.refs)}</p>${labDetails('计算方法与限制','<p>'+r.method+'</p>')}<small>${rxShared}${i===0&&!gem?'课堂模型和 Google 论文的研究对象、指标及算法不同。':''}</small></div>
 </aside></div>
 <div class="rxEnd"><a href="#uses/lab">${sym('left')} 返回四种用途</a>${i>=2?`<a href="#simulate/${i===2?'ko':'split'}">拓展 · 胰岛素通路</a>`:''}<a href="${i===3?'#seminar/6':labURL(uses[i+1])}">${i===3?'回顾四种用途':'下一项 · '+uses[i+1].short} ${sym('right')}</a></div>`;
 initRankings(el);
 function rerender(focus,scroll=false,impact){
  const oldStage=Number($('rxPanel').dataset.phase);
  s.showNotes=el.querySelector('.rxBoundary').open;
  openLab(i,oldStage===1&&s.stage===2?{reveal:true}:impact);
  const next=el.querySelector(focus);
  next?.focus({preventScroll:true});
  if(oldStage===s.stage)el.querySelector('.rxResult').classList.add('refresh');
  else if(!document.body.hasAttribute('data-frozen')){
   const line=el.querySelector('.phaseLine');
   line?.animate?.([{transform:'translateX('+oldStage*100+'%)'},{transform:'translateX('+s.stage*100+'%)'}],{duration:280,easing:'cubic-bezier(.22,1,.36,1)'});
  }
  if(scroll){
   const panel=$('rxPanel'),rect=panel.getBoundingClientRect();
   if(rect.bottom+scrollY<=innerHeight-6)window.scrollTo(0,0);
   else if(rect.bottom>innerHeight-10||rect.top<document.querySelector('.bar').offsetHeight+4)panel.scrollIntoView({block:'start'});
  }
 }
 function change(j,focus){
  s.choice=j;rerender(focus);
 }
 el.querySelectorAll('select[data-field]').forEach(x=>x.onchange=()=>{
  const j=Number(x.value);
  if(i===1){s.cut=1;s.gene=0}
  s[x.dataset.field]=gem?labGemData.findIndex(row=>row[1]===x.selectedOptions[0].textContent):x.dataset.field==='drug'?2*j+s.part:j;
  s.stage=0;
  rerender('#'+x.id)
 });
 el.querySelectorAll('[data-pick]').forEach(x=>x.onclick=()=>{
  const value=Number(x.dataset.num);
  if(s[x.dataset.pick]===value)return;
  s[x.dataset.pick]=value;
  if(i===1){s.cut=1;s.gene=0}
  if(x.dataset.pick==='part')s.drug=s.part?3:2;
  s.stage=0;rerender('[data-num="'+value+'"]')
 });
 el.querySelectorAll('[data-square]').forEach(x=>x.onclick=()=>change(Number(x.dataset.square),'[data-square="'+x.dataset.square+'"]'));
 el.querySelectorAll('[data-axis]').forEach(x=>x.onclick=()=>{
  const axis=Number(x.dataset.axis),k=Number(x.dataset.doseId);
  const j=axis?Math.floor(s.choice/3)*3+k:k*3+s.choice%3;
  if(j!==s.choice)change(j,'[data-axis="'+axis+'"][data-dose-id="'+k+'"]');
 });
 const advance=(n,impact,direct=false)=>{
  if(n===s.stage||n<0||(n>s.stage+1&&!direct)||n>2)return;
  if(n!==2&&location.hash==='#simulate/effect/results')history.replaceState(null,'','#simulate/effect');
  s.stage=n;rerender('#rxPanel',true,impact);
 };
 el.querySelectorAll('[data-stage]').forEach(x=>x.onclick=()=>advance(Number(x.dataset.stage)));
 if($('vxDirect'))$('vxDirect').onclick=()=>advance(2,null,true);
 $('rxReset').onclick=()=>{
  if(location.hash==='#simulate/effect/results')history.replaceState(null,'','#simulate/effect');
  Object.assign(s,gem?{choice:1}:labDefaults[i],{stage:0,gene:0,cut:1});rerender('#rxReset',true)
 };
 if(s.stage)$('rxBack').onclick=()=>advance(s.stage-1);
 if(last){
  $('rxCsv').onclick=()=>labCSVFile(i,r,s);
  $('vxRetry').onclick=()=>advance(0);
 }else $('rxNext').onclick=()=>advance(s.stage+1);
 const choose=connectViewer(r,s,advance,change,arrival);
 syncReadoutSelection(gem?s.choice:r.scene.key);
 connectReadoutRows(gem?id=>{
  if(id!==s.choice)change(id,'#rxPanel');
 }:choose);
}
