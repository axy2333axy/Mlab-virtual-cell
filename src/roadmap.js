const $=id=>document.getElementById(id);
const no=i=>String(i).padStart(2,'0');
const ref=(url,label)=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`;
const series=x=>'https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc='+x;
const extras=[
 [library[2][4],'看实测案例图 7C'],
 [library[0][4],'看 KGN 四组表达资料'],
 [library[1][4],'看 KGN 基因干预资料'],
 ['https://github.com/SysBioChalmers/Mouse-GEM','看小鼠代谢模型'],
 [library[5][4],'看人卵巢资料']
];
const tags=['做什么','要什么数据','能说明什么','电脑与训练'];
const tables=[
 ['resourcesTable',library,['研究对象','可用的真实资料','别把什么弄混']],
 ['modelsTable',methods,['想做什么','工具能做什么','用之前看一眼']],
 ['gearTable',gear,['工作','设备参考','是否训练与注意事项']]
];
function grid(rows,heads,device=false){
 return `<table><thead><tr>${heads.map(x=>'<th scope="col">'+x+'</th>').join('')}</tr></thead><tbody>${rows.map(([title,entry,content,limit,href])=>{
  if(device) return `<tr><th scope="row">${title}</th><td>${entry}</td><td>${content} <span class="src">${ref(limit,'依据')}</span></td></tr>`;
  return `<tr><th scope="row">${title}<br>${ref(href,entry)}</th><td>${content}</td><td>${limit}</td></tr>`;
 }).join('')}</tbody></table>`
}
for(const [id,data,headings] of tables)$(id).innerHTML=grid(data,headings,data===gear);

// The visible steps are numbered 1–7. Earlier links used zero-based indices.
const codes=tracks.map(t=>t[0]);
const colors=['#047f82','#285bde','#774dcc','#b96119','#20719f'];
const names=tracks.map(t=>t[1]);
const questions=[
 '加入营养成分，细胞分泌的激素会变多吗？',
 '换一种营养条件，哪些基因会更活跃？',
 '降低一个基因的活动，还会影响哪些基因？',
 '营养物进入细胞后，可能变成哪些物质？',
 '两种细胞之间，可能在传递什么信号？'
];
const labels=['人源 KGN','人源 KGN','人源 KGN','小鼠 NIH/3T3','人卵巢组织'];
const art=i=>'art/track'+i+'.webp';
const sym=k=>'<svg class="ic" aria-hidden="true"><use href="#u-'+k+'"/></svg>';
const mark=['test','data','scope','pc'];
const help=[
 ['有激素、细胞活力或形态的测量表','用每批处理和对照的数据，试着预测下一批。'],
 ['有普通测序表，想知道处理后谁变了','先找能互相比较的两组，再看哪些基因有变化。'],
 ['已经有一个感兴趣的基因，想知道它影响谁','从已知基因出发，初步判断其它哪些基因可能受影响。'],
 ['想知道营养物在细胞里怎样转化','借用已知的代谢反应，分析可能的去向。'],
 ['想研究两种细胞怎样相互影响','从组织图谱里找可能传递的信号。']
];
const quiz=[
 ['想预测下一批的激素分泌量，先找哪份记录？','每批处理组与对照组的激素测量表','一张汇总了所有批次的基因表达图',0,'要预测什么，就得找能直接测出它的记录。每批的激素读数保留了批次差异。'],
 ['只看一群细胞的平均基因活动，能知道哪些单个细胞变了吗？','可以，平均值代表每个细胞','不能，平均值可能掩盖少数细胞的变化',1,'整体变化可以提供线索。想定位某一小群细胞，还要逐个细胞的信息。'],
 ['两套软件都指向同一个基因，能直接下结论吗？','能，两份结果就是独立实验证据','还不能，最好找真实干预结果来核对',1,'模型可能用到相似的数据和假设。共同指向的基因值得优先核实。'],
 ['模型算出两条代谢路线都可行，说明了什么？','两条都可能，还需要测量确认','两条一定同时发生，而且速度相同',0,'可行只是符合现有的限制条件。要看实际走了哪条路，需要真实去向的证据。'],
 ['组织图谱中发现一对可能的信号，下一步呢？','直接认定培养的 KGN 一定有反应','先在独立资料里核对，再查 KGN 实测',1,'人体组织和培养细胞的条件不同，信号线索还不能直接说明培养细胞的功能。']
];
const stageHelp=['把一种细胞、一个改变和一个能量出的结果放在一起。','找能与问题对上的公开研究和历史记录。','把一部分真实结果先留好，等预测完成再打开。','选择合适的规则、简单计算或现成模型。','先用旧资料试一试，看怎样能减少误差。','写下预测，再对照之前没用过的测量。','根据预测是否可靠，选择下一件要验证的事。'];
const saveKey='mlab.cell.routes.v2';
let record={},temporary=false;
try{const obj=JSON.parse(localStorage.getItem(saveKey));if(obj&&typeof obj==='object'&&!Array.isArray(obj))record=obj}catch{temporary=true}
const blank=()=>({step:0,done:[]});
function progress(i){
 const obj=record[codes[i]];
 if(!obj||!Number.isInteger(obj.step)||obj.step<0||obj.step>=stage.length||!Array.isArray(obj.done))return blank();
 return {step:obj.step,done:[...new Set(obj.done.filter(n=>Number.isInteger(n)&&n>=0&&n<7))]};
}
function persist(){
 try{localStorage.setItem(saveKey,JSON.stringify(record))}catch{temporary=true}
}
let routeIndex=0,step=0,mode='read',view='home',part='library';
function remember(finished=false){
 const data=progress(routeIndex);
 data.step=step;
 if(finished&&!data.done.includes(step))data.done.push(step);
 record[codes[routeIndex]]=data;
 record.last=routeIndex;
 persist();
}
function anchor(i=routeIndex,n=step){return '#'+codes[i]+'/'+(n+1)}
function startLink(i){
 const p=progress(i);
 return p.done.length===7?'#'+codes[i]+'/complete':anchor(i,p.step);
}
function style(i){return 'class="t'+i+'" style="--accent:'+colors[i]+'"'}
function card(i){
 const p=progress(i),used=!!record[codes[i]],finished=p.done.length===stage.length;
 const status=finished?'已完成':(used?'继续第 '+(p.step+1)+' 步':labels[i]);
 return `<a ${style(i)} href="${startLink(i)}" aria-label="${names[i]}，${questions[i]} ${status}">
   <figure><img src="${art(i)}" width="640" height="340" alt=""><span class="idMark">0${i+1}</span></figure>
   <div class="txt"><h3>${names[i]}</h3><p>${questions[i]}</p>
   <div class="meta"><span class="${used?'started':''}">${finished?sym('done'):''}${status}</span><i>${sym('right')}</i></div></div>
   ${used?'<div class="meter" style="width:'+100*p.done.length/7+'%"></div>':''}
 </a>`;
}
function lastIndex(){
 return [record.last,0,1,2,3,4].find(i=>Number.isInteger(i)&&codes[i]&&!!record[codes[i]]&&progress(i).done.length<7);
}
function home(){
 const last=lastIndex(),finished=tracks.filter((t,i)=>progress(i).done.length===7).length;
 const resume=last!==undefined;
 $('topics').innerHTML=tracks.map((_,i)=>card(i)).join('');
 $('suggest').innerHTML=resume?`<a href="${startLink(last)}" class="uLink">继续 · ${names[last]} ${sym('right')}</a>`:`<button data-show="help" class="pickHelp">${sym('compass')}帮我选路线</button>`;
 $('state').innerHTML=(resume?`<button data-show="help" class="pickHelp">${sym('compass')}帮我选路线</button>`:'')+`<span class="autokeep">${sym(finished?'done':'lock')}${finished?'已完成 '+finished+' / 5 条路线':temporary?'当前会话内记住进度':'进度保存在此浏览器'}</span>`;
}
function makeSteps(){
 const p=progress(routeIndex);
 $('steps').innerHTML=stage.map((title,i)=>{
  const done=p.done.includes(i);
  const current=mode==='read'&&step===i;
  return `<a href="${anchor(routeIndex,i)}" aria-label="第 ${i+1} 步，${title}${done?'，已完成':''}" class="step ${done?'done':''}" data-number="${i}" ${current?'aria-current="step"':''}><span class="stepN">${done&&!current?sym('done'):i+1}</span><span class="stepName">${title}</span>${current?sym('chevron'):''}</a>`;
 }).join('');
}
function explain(i){
 const [title,...lines]=tracks[routeIndex][6][i];
 return `<article class="stepBody"><header><span>第 ${i+1} 步</span> ${stage[i]}</header><h2>${title}</h2>
 <dl>${lines.map((t,j)=>`<div><dt>${sym(mark[j])}${tags[j]}</dt><dd>${t}</dd></div>`).join('')}</dl>
 ${i===1?'<div class="reference">'+sym('link')+ref(...extras[routeIndex])+'</div>':''}
 ${i===3?demoButton(routeIndex):''}
 </article>`;
}
function quickCheck(){
 const q=quiz[routeIndex];
 return `<section class="smallQuiz"><h3>${sym('idea')}想一想</h3><p>${q[0]}</p><div role="group" aria-label="选择正确答案">${q.slice(1,3).map((a,j)=>`<button data-check="${j}" aria-pressed="false">${j?'B':'A'}　${a}</button>`).join('')}</div><div role="status" id="feedback"></div></section>`;
}
function setReader(){
 const row=tracks[routeIndex],p=progress(routeIndex);
 const i=routeIndex;
 $('learn').className='wrap study t'+i;
 $('learn').style.setProperty('--accent',colors[i]);
 $('crumb').textContent=names[i];
 $('all').innerHTML=sym(mode==='all'?'book':'list')+(mode==='all'?'回到分步学习':'一次看完七步');
 $('all').setAttribute('aria-pressed',String(mode==='all'));
 $('topicSummary').innerHTML=`<div class="courseTitle"><img src="${art(i)}" alt=""><div><strong>${names[i]}</strong><span>${labels[i]}</span></div></div>
 <div class="count"><span>${mode==='all'?'七步全览':mode==='complete'?'路线回顾':('第 '+(step+1)+' 步，共 7 步')}</span><b>${p.done.length===0?'点下一步记为已读':'已完成 '+p.done.length+' 步'}</b></div><div class="trackBar"><div style="width:${p.done.length/7*100}%"></div></div>`;
 makeSteps();
 $('mobileTitle').innerHTML=`<span>${names[i]}　·　${labels[i]}</span><button data-show="directory" aria-label="查看步骤目录">${sym('list')}步骤目录</button>`;
 const story=`<div class="scenario"><div><b>研究问题</b><h1>${row[4]}</h1><p>${row[5]}</p></div><img alt="" src="${art(i)}"></div>`;
 let main='',buttons='';
 if(mode==='all'){
  main=story+row[6].map((_,j)=>`<div class="overviewStep">${explain(j)}<a class="jumpstep" href="${anchor(i,j)}">学习这一步 ${sym('right')}</a></div>`).join('');
  buttons=`<a class="btn" href="${anchor()}">回到第 ${step+1} 步 ${sym('right')}</a>`;
 }else if(mode==='complete'){
  const next=tracks.map((_,n)=>(i+n+1)%tracks.length).find(j=>progress(j).done.length<7);
  main=`<div class="summary"><img src="${art(i)}" alt=""><div class="finish">${sym('done')} 七步学习完成</div><h1>${names[i]} · 路线回顾</h1><p>${row[4]}</p></div><div class="takeaway"><h2>现在可以尝试的事</h2><p>${row[6][6][1]}</p><p>${row[6][6][2]}</p><a href="#practice">练习比较 KGN 分组 ${sym('right')}</a></div>`+quickCheck();
  buttons=`<a href="#path" class="subtle">${sym('left')} 回到全部方向</a>${next!==undefined?'<a class="btn" href="'+startLink(next)+'">学习'+names[next]+sym('right')+'</a>':'<a class="btn" href="#library">去资源库 '+sym('right')+'</a>'}`;
 }else{
  main=story+explain(step)+(step===2?quickCheck():'');

  const missing=stage.findIndex((_,n)=>n!==step&&!p.done.includes(n));
  const action=missing<0&&(p.done.length<7||step===6)?'完成并回顾':step<6?'下一步 · '+stage[step+1]:'继续第 '+(missing+1)+' 步';
  buttons=`${step?'<a class="subtle" href="'+anchor(i,step-1)+'">'+sym('left')+'上一步</a>':'<button class="subtle" data-show="switch">'+sym('split')+'换方向</button>'}<button class="btn" id="forward">${action}${sym('right')}</button>`;
 }
 $('spage').innerHTML=main;
 $('controls').innerHTML=buttons;
 $('learn').dataset.mode=mode;
 $('forward')?.addEventListener('click',()=>{
  remember(true);
  const first=stage.findIndex((_,n)=>!progress(routeIndex).done.includes(n));
  hop(first<0&&(step===6||p.done.length<7)?'#'+codes[i]+'/complete':anchor(i,step<6?step+1:first));
 });
}
$('all').onclick=()=>hop(mode==='all'?anchor():'#'+codes[routeIndex]+'/all');
$('spage').onclick=e=>{
 const b=e.target.closest('button[data-check]');if(!b)return;
 const q=quiz[routeIndex],ok=Number(b.dataset.check)===q[3];
 document.querySelectorAll('[data-check]').forEach(t=>{
  t.setAttribute('aria-pressed',String(t===b));
  t.classList.toggle('correct',t===b&&ok);
 });
 $('feedback').textContent=(ok?'选对了。':'可以再试一次。')+q[4];
};
// Small counterfactuals are teaching examples. They never use a lab measurement.
function signed(x){return x>0?'+'+x:String(x)}
const exercises=[
 {
  name:'预测下一批的变化',prompt:'每一批都算“处理组减去对照组”。用三批差值的平均数，预测下一批会差多少。',choose:'改一改第 3 批的差值',options:['−6','0','+6'],initial:1,
  draw(j){
   const v=(j-1)*6,delta=(2+4+v)/3;
   return [[['第 1 批','+2'],['第 2 批','+4'],['第 3 批',signed(v)]], '预测下一批的差值', signed(delta),
    '三批合计是 '+(6+v)+'，除以 3 就是 '+delta+'。'+(delta===0?'平均变化为零，三批各自都有变化。':'只换了第 3 批，平均数也会跟着变。')+' 想看预测准不准，还得留出一批没用过的结果。'];
  }
 },
 {
  name:'预测两种处理合用的结果',prompt:'假设一个基因的活跃程度原来是 10。只加脂肪酸时为 12，只加胰岛素时为 13。如果两种影响能直接相加，一起加会得到几？',choose:'试着选一个预测值',options:['13','15','25'],initial:0,
  draw(j){
   return [[['原来','10'],['脂肪酸带来','+2'],['胰岛素带来','+3']], '按变化量相加', '15',
    ['13 是只加胰岛素时的读数。两种都加，还得算上脂肪酸带来的 2。','选对了。原来的 10 加上两种变化 2 和 3，得到 15。','直接算 12 加 13 会把起点 10 重复计算一次。'][j]+' 这只是简单的猜法，合用的真实效果需要实测。'];
  }
 },
 {
  name:'看变化怎样沿着关系传递',prompt:'假设基因 A 能促进 B，B 又能促进 C。只考虑这两层关系，改变 A 的活动，看看 B 和 C 可能怎么变。',choose:'改变 A 的活动',options:['降低','保持原样','升高'],initial:1,
  draw(j){
   const change=['↓ 降低','— 不变','↑ 升高'][j];
   return [[['A 的活动',change],['B 的活动',change],['C 的活动',change]],'在这张简化的关系图里',j===1?'没有变化':'C 可能'+['降低','','升高'][j],
   'A 先影响 B，再通过 B 影响 C。如果真实细胞还有其他调节关系，方向可能改变。这个例子不能证明 A 直接调节 C。'];
  }
 },
 {
  name:'把营养物分到两条路上',prompt:'把 10 份原料全部分到两条路，假设没有其他去向。甲最多接收 6 份，乙最多接收 7 份。怎样分才行？',choose:'选择分给甲的份数',options:['2 份','4 份','6 份','8 份'],initial:1,
  draw(j){
   const a=2*(j+1),b=10-a,reason=a>6?'甲超过了 6 份的上限。':b>7?'乙超过了 7 份的上限。':'';
   return [[['原料','10 份'],['甲',a+' 份'],['乙',b+' 份']], '这次分配',reason?'不可行':'可行',reason||'甲和乙都没有超过上限。试试另一种分法，会发现可行的答案不止一个。要知道实际走了哪条路，还需要测量。'];
  }
 },
 {
  name:'判断信号有没有可能传过去',prompt:'假设信号需要一方发出，另一方有对应的接收能力。我们只看两类细胞的基因表达记录，看看哪些线索值得跟进。',choose:'资料里观察到了什么？',options:['只有发送线索','两边都有','只有接收线索'],initial:0,
  draw(j){
   return [[['巨噬细胞',j===2?'未见发送':'有发送线索'],['颗粒细胞',j===0?'未见接收':'有接收线索']], '能否列为候选信号？',j===1?'可以进一步查':'信息还不够',
   ['缺少接收的线索。没测到，不代表一定不存在。','两边都能找到线索，值得继续查。还不知道信号是否真的传递，也不知道 KGN 是否有反应。','有接收的线索，还不知道这里的巨噬细胞是否会发出这个信号。'][j]];
  }
 }
];
function demoButton(i){
 return `<button class="tryIt t${i}" style="--accent:${colors[i]}" data-show="mini${i}"><img src="${art(i)}" alt=""><span><small>动手试试 · 教学示例</small><b>${exercises[i].name}</b></span>${sym('right')}</button>`;
}
function drawDemo(i,j){
 const task=exercises[i];
 const [inputs,label,value,note]=task.draw(j);
 for(const [n,button] of [...$('choices').children].entries())button.setAttribute('aria-pressed',String(n===j));
 $('demoData').innerHTML=inputs.map(([k,v])=>`<span>${k}<b>${v}</b></span>`).join('');
 $('answer').innerHTML=`<div><span>${label}</span><strong>${value}</strong></div><p>${note}</p>`;
}
function demoPanel(i){
 const task=exercises[i];
 return `<div class="tryPanel t${i}" style="--accent:${colors[i]}">
 <div class="teaching">${names[i]} · 虚构示例，未使用实验数据</div><p>${task.prompt}</p>
 <h3 id="chooseTitle">${task.choose}</h3>
 <div id="choices" role="group" aria-labelledby="chooseTitle">${task.options.map((t,j)=>`<button data-answer="${j}" aria-pressed="false">${t}</button>`).join('')}</div>
 <div id="demoData"></div><div id="answer" role="status"></div>
 <div class="dlgActions"><button id="closeDemo" class="subtle">${sym('left')}${view==='practice'?'返回练习':'回到课程'}</button>
 ${view==='practice'?'<a class="btn" href="'+startLink(i)+'">学习'+names[i]+sym('right')+'</a>':''}</div></div>`;
}
$('moreDemos').innerHTML=tracks.map((_,i)=>demoButton(i)).join('');

const modal=$('modal');
function pop(type){
 let title='',body='';
 if(/^mini[0-4]$/.test(type)){
  const i=Number(type.slice(-1));
  title=exercises[i].name;body=demoPanel(i);
 }else if(type==='help'){
  title='你想先弄清什么？';
  body=`<p>选一个最接近你手头资料或研究想法的描述。</p><div class="chooser">${help.map(([line],i)=>`<button data-show="choice${i}"><img src="${art(i)}" alt=""><span>${line}</span>${sym('chevron')}</button>`).join('')}</div>
  <a class="pickHelp" href="#practice">还没有资料？先试公开数据练习 ${sym('right')}</a>`;
 }else if(type.startsWith('choice')){
  const i=Number(type.slice(6));
  if(!tracks[i])return;
  title='建议从「'+names[i]+'」开始';
  body=`<div class="answerCard"><img src="${art(i)}" alt=""><h3>${questions[i]}</h3><p>${help[i][1]}</p><p>${tracks[i][5]}</p></div>
  <div class="dlgActions"><button class="subtle" data-show="help">${sym('left')}重新选</button><a href="${startLink(i)}" class="btn">进入这条路线 ${sym('right')}</a></div>`;
 }else if(type==='plan'){
  title='七步流程速览';
  body=`<p>每个方向都按这七步讲，具体数据和工具随问题变化。</p><ol class="plan">${stage.map((t,i)=>`<li><i>${i+1}</i><div><b>${t}</b><p>${stageHelp[i]}</p></div></li>`).join('')}</ol><a class="btn" href="#path">选个研究方向 ${sym('right')}</a>`;
 }else if(type==='switch'){
  title='切换方向';
  body=`<p>当前步骤会保留，可以随时回来。</p><div class="chooser">${names.map((t,i)=>`<a href="${startLink(i)}"><img src="${art(i)}" alt=""><div><b>${t}</b><small>${questions[i]}</small></div>${sym(i===routeIndex?'done':'chevron')}</a>`).join('')}</div>`;
 }else if(type==='directory'){
  title=names[routeIndex]+' · 步骤目录';
  body=`<div class="chooser">${stage.map((title,i)=>`<a href="${anchor(routeIndex,i)}"><b>${i+1}　${title}</b>${sym(progress(routeIndex).done.includes(i)?'done':'chevron')}</a>`).join('')}</div><div class="dlgActions"><button class="subtle" data-show="switch">换方向</button><button class="subtle" data-show="reset">重新学这条路线</button></div>`;
 }else if(type==='reset'){
  title='重新学习「'+names[routeIndex]+'」？';
  body=`<p>这会清除本浏览器对这条路线的步骤记录。其他路线的进度会保留。</p><div class="dlgActions"><button class="subtle" id="cancel">取消</button><button class="btn" id="resetOne">从第 1 步开始</button></div>`;
 }
 $('modalTitle').textContent=title;
 $('dialogBody').innerHTML=body;
 if($('choices')){
  const i=Number(type.slice(-1)),task=exercises[i];
  $('choices').onclick=e=>{
   const b=e.target.closest('[data-answer]');if(b)drawDemo(i,Number(b.dataset.answer));
  };
  $('closeDemo').onclick=()=>modal.close();
  if(i===1){
   $('demoData').innerHTML='<span>原来<b>10</b></span><span>只加脂肪酸<b>12</b></span><span>只加胰岛素<b>13</b></span>';
   $('answer').textContent='先猜一个数，再看计算过程。';
  }else drawDemo(i,task.initial);
 }
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;$('dismiss').focus({preventScroll:true});
 $('cancel')?.addEventListener('click',()=>modal.close());
 $('resetOne')?.addEventListener('click',()=>{
  modal.close();delete record[codes[routeIndex]];persist();hop(anchor(routeIndex,0));
 });
}
$('dismiss').onclick=()=>modal.close();
modal.addEventListener('click',e=>{if(e.target===modal){
 const b=modal.getBoundingClientRect();
 if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)modal.close();
}});
function menu(open){
 $('nav').classList.toggle('open',open);
 $('hamburger').setAttribute('aria-expanded',String(open));
 $('hamburger').setAttribute('aria-label',open?'关闭课程菜单':'展开课程菜单');
 $('hamburger').innerHTML=sym(open?'close':'menu');
}
$('hamburger').onclick=e=>{e.stopPropagation();menu(!$('nav').classList.contains('open'))};
document.addEventListener('click',e=>{
 const btn=e.target.closest('[data-show]');
 if(btn)pop(btn.dataset.show);
 if($('nav').classList.contains('open'))menu(false);
 const a=e.target.closest('a[href^="#"]');
 if(!a||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
 if(modal.open)modal.close();
 if(a.hash==='#content'){e.preventDefault();$('content').focus();return} if(a.hash===location.hash){e.preventDefault();go()}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
function filterResources(){
 const phrase=$('filter').value.toLocaleLowerCase().trim();
 let count=0;
 for(const tr of $(part).querySelectorAll('tbody tr')){
  tr.hidden=!tr.textContent.toLocaleLowerCase().includes(phrase);
  if(!tr.hidden)count++;
 }
 $(part).querySelector('table').hidden=!count;
 $('empty').hidden=count>0;
}
$('filter').oninput=filterResources;
function materials(hash){
 part=hash;
 document.querySelectorAll('.shelf').forEach(s=>s.hidden=s.id!==part);
 document.querySelectorAll('.categories a').forEach(a=>a.classList.toggle('active',a.hash==='#'+hash));
 $('filter').value='';filterResources();
}
function hop(key){
 if(key===location.hash)go();
 else location.hash=key;
}
function go(){
 const hash=location.hash.slice(1)||'home';
 if(hash==='content'){ $('content').focus();return }
 const selected=uses.findIndex(u=>hash==='use/'+u.id);
 const talking=hash.match(/^seminar(?:\/([1-6]))?$/);
 const slide=talking?Number(talking[1]||1):0;
 const simulation=hash.match(/^simulate(?:\/(split|ko|add))?$/);
 if(/^lab[1-9]$/.test(hash))return location.replace('methods.html#'+hash);
 if(['map','cells','train','more','rules','pair','represent','predict','verify','fibro','muscle','granulosa','paper','photo','omics','matched'].includes(hash))return location.replace('guide.html#'+hash);
 const partKey=hash.match(/^([a-z]+)(?:([/-])(all|complete|[0-7]))?$/);
 const n=partKey?codes.indexOf(partKey[1]):-1;
 if(modal.open)modal.close();
 if(n!==-1){
  routeIndex=n;
  const val=partKey[3],stored=progress(n);
  mode=(val==='all'?'all':val==='complete'&&stored.done.length===7?'complete':'read');
  step=/^[0-7]$/.test(val)?Math.max(0,Math.min(6,Number(val)-(partKey[2]==='/'?1:0))):stored.step;
  if(mode==='read')remember();
  setReader();view='learn';
 }else if(selected>=0){view='caseView';showUse(selected)}
 else if(talking){view='talk';showTalk(slide)}
 else if(['library','models','gear'].includes(hash)){materials(hash);view='resources'}
 else if(simulation)view='simulate';
 else if(hash==='practice')view='practice';
 else{view='home';home()}
 document.querySelectorAll('#content > [data-view]').forEach(el=>el.hidden=el.id!==view);
 document.body.dataset.view=view;
 if(simulation)cellLab.open(simulation[1]||'add');else cellLab.stop();
 const advanced=hash==='path'||view==='learn';
 document.body.classList.toggle('printUses',!advanced&&['home','talk','caseView'].includes(view));
 const active=({home:advanced?'navPath':'navHome',caseView:'navHome',talk:'navHome',learn:'navPath',resources:'navLib',practice:'navPractice',simulate:'navLab'})[view];
 for(const a of $('nav').querySelectorAll('a')){
  if(a.id===active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
 }
 document.title=({home:advanced?'七步课程':'虚拟细胞能做什么？四种科研用途',caseView:uses[selected]?.name,talk:'虚拟细胞组会讲解 · '+slide+' / 6',learn:names[n]+' · '+(mode==='all'?'七步全览':mode==='complete'?'路线回顾':'第 '+(step+1)+' 步'),resources:'研究资源库',practice:'互动练习',simulate:'动手模拟细胞'})[view]+' · Mlab';
 const target=['path','uses'].includes(hash)?$(hash):null;
 const current=target||$(view);
 current.tabIndex=-1;
 current.focus({preventScroll:true});
 requestAnimationFrame(()=>{
  if(target)target.scrollIntoView({block:'start'});else window.scrollTo(0,0);
 });
}
const sampleData=[
 ['A','不额外添加','GSM4923318'],
 ['B','只加脂肪酸','GSM4923319'],
 ['C','脂肪酸和胰岛素都加','GSM4923320'],
 ['D','只加胰岛素','GSM4923321']
];
const feedback={
 AB:'这两组只能看到添加脂肪酸后的差异。题目问的是在已有脂肪酸时，再加胰岛素。',
 AC:'这两组同时改变了两件事，很难说差异来自哪一种。',
 AD:'你看的是没有额外添加脂肪酸时，胰岛素带来的差异。换成两组都有脂肪酸试试。',
 BC:'选对了。两组都有脂肪酸，只有 C 多加了胰岛素。比较 C 和 B，可以描述在这一背景下观察到的表达差异。还不能推断雌二醇分泌量。',
 BD:'一种成分换成另一种，没法单独看出多加胰岛素的差异。',
 CD:'这两组都有胰岛素，能看出再加脂肪酸的差异。题目想问的是反过来的情况。'
};
const initial=$('result').textContent;
let picked=[];
function dish(id){
 let shapes='';
 const dots=[[42,48],[63,38],[76,56],[96,40],[117,48],[85,30],[58,56],[100,57]];
 dots.forEach(([x,y],n)=>shapes+='<ellipse cx="'+x+'" cy="'+y+'" rx="6" ry="3.5" fill="#5169ca" opacity=".45"/><ellipse cx="'+(x-1)+'" cy="'+(y-.6)+'" rx="4.5" ry="2.5" fill="#c5d9ff"/>');
 if('BC'.includes(id))for(const [x,y] of [[55,41],[76,47],[105,51],[91,35]])shapes+='<circle cx="'+x+'" cy="'+y+'" r="4.8" fill="#ffaf3d" stroke="#e98226"/>';
 if('CD'.includes(id))for(const [x,y] of [[70,34],[95,49],[116,40],[54,53]])shapes+='<rect x="'+(x-4)+'" y="'+(y-4)+'" width="8" height="8" rx="1.5" transform="rotate(28 '+x+' '+y+')" fill="#0bb89f" stroke="#008477"/>';
 return `<svg viewBox="0 0 160 100" aria-hidden="true"><defs><linearGradient id="b${id}"><stop stop-color="#8faadc"/><stop offset=".24" stop-color="#edf8ff"/><stop offset=".7" stop-color="#b1cbf3"/><stop offset=".94" stop-color="#f1faff"/><stop offset="1" stop-color="#9cb8e8"/></linearGradient></defs>
 <ellipse cx="80" cy="77" rx="55" ry="12" fill="#7894fa" opacity=".11"/>
 <path d="M15 43a65 25 0 0 1 130 0v15a65 25 0 0 1-130 0Z" fill="url(#b${id})" stroke="#8caee6"/><ellipse cx="80" cy="43" rx="65" ry="25" fill="#f7fcff" stroke="#81a7e2" stroke-width="1.5"/><ellipse cx="80" cy="44" rx="59" ry="20" fill="#d5e9fa" stroke="#c0d1ee"/>${shapes}<path d="M24 63 Q71 92 133 67" fill="none" stroke="white" stroke-width="2"/></svg>`;
}
$('samples').innerHTML=sampleData.map(([letter,name,id])=>`<button type="button" data-sample="${letter}" aria-pressed="false"><i>${letter}</i><span class="selectedMark">${sym('done')}</span>${dish(letter)}<b>${name}</b><small>${id}</small></button>`).join('');
function showSamples(){
 $('count').textContent='已选 '+picked.length+' / 2';
 document.querySelectorAll('[data-sample]').forEach(el=>el.setAttribute('aria-pressed',String(picked.includes(el.dataset.sample))));
 const key=picked.slice().sort().join('');
 $('result').classList.toggle('ok',key==='BC');
 $('result').textContent=key.length===0?initial:key.length===1?'已选 '+key+'。再选一个用来比较的组。':feedback[key];
}
$('samples').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 const id=b.dataset.sample;
 if(picked.includes(id))picked=picked.filter(t=>t!==id);
 else if(picked.length===2)picked=[id];
 else picked.push(id);
 showSamples();
};
$('again').onclick=()=>{picked=[];showSamples()};
$('save').onclick=()=>{
 const data=[['教学组别','细胞','处理条件','公开样本编号','来源','说明'],...sampleData.map(([k,t,id])=>[k,'人源 KGN',t,id,series(id),'GSE161914 每组3个重复在测序前合并 仅分组信息'])];
 const blob=new Blob(['\uFEFF'+data.map(row=>row.join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'});
 const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download='KGN_GSE161914_分组练习.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),6000);
};
function printed(){
 const url='https://axy2333axy.github.io/Mlab-virtual-cell/roadmap.html';
 function sheet(n,category,title,body){
  return `<section class="paper"><header><b>Mlab　虚拟细胞研究入门</b><span>2026 年 12 月　 /　${no(n)}　${category}</span></header><h1>${title}</h1>${body}<footer>${ref(url,'在线课程与资料')}<span>${no(n)}　/　08</span></footer></section>`;
 }
 const body=tracks.map((r,i)=>{
  const [id,type,,label,goal,advice,steps]=r;
  return sheet(i+1,type,goal,`<p class="pstart"><b>${label}</b>　${advice}</p><div class="plist">${steps.map(([t,act,d,con,hw],j)=>`<div><h2>${j+1}　${t}</h2><p>${act} ${con}</p><p class="preq"><b>资料</b>　${d}　<b>设备</b>　${hw}</p></div>`).join('')}</div><div class="plink">${ref(...extras[i])}　　${ref(url+'#'+id,'打开此路线')}</div>`);
 }).join('');
 const pub=sheet(6,'练习与数据','先判断哪两组能比，再看公开资料',`<p class="pstart">以人源 KGN 为例。已有脂肪酸时，再加胰岛素会带来什么变化？对照四组记录，选两组试试。</p><div class="qprint">${sampleData.map(([k,t,id])=>`<div><b>${k}　${t}</b>${ref(series(id),id)}</div>`).join('')}</div><p class="pexplain">选 B 和 C。两组都有脂肪酸，只有 C 多了胰岛素。每组只有一份合并测序结果，不能由此判断不同批次是否稳定。</p>${$('resourcesTable').innerHTML}<p class="pexplain">点蓝字查看来源。人卵巢图谱中，空间区域和单个细胞是不同的测量。核实是否采到目标细胞，再决定能否使用。</p>`);
 const mod=sheet(7,'方法','选择解决你这个问题的办法',`<p class="pstart">网络法、现成 AI 和代谢模拟可以分别使用。模拟降低一个基因，不能直接代替添加一种营养成分。</p>${$('modelsTable').innerHTML}<p class="pexplain">${ref('https://arcinstitute.org/news/virtual-cell-challenge-2026-wrap-up','2026 年挑战赛')} 考查基因受到干预后的表达变化。前三名都参考了其他细胞的真实反应。这项比赛没有检验 KGN 激素分泌或肌管直径。</p>`);
 const hw=sheet(8,'准备条件','什么时候才需要专门的电脑？',`<p class="pstart">内存是普通电脑处理数据的空间。显存是显卡运行模型的空间。配置是任务示例，不能保证所有数据都能跑。</p>${$('gearTable').innerHTML}<p class="pexplain">第一次练习用普通电脑就行。核对好细胞与问题后，再决定是否需要额外实验或服务器。数据越多，先拿一小部分试跑越重要。</p>`);
 return body+pub+mod+hw;
}
initUses();
$('print').innerHTML=printed();
for(const a of document.querySelectorAll('a[href^="https://"]')){a.target='_blank';a.rel='noopener noreferrer';}
if('scrollRestoration' in history)history.scrollRestoration='manual';
window.addEventListener('hashchange',go);
window.addEventListener('pageshow',e=>{if(e.persisted)go()});
go();
