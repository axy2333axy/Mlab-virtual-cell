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
const sections=tracks.map(r=>r[0]);
let selected=0,step=0,full=false;
const getHash=()=>location.hash.slice(1).split('-');
function readHash(){
 const [name,n]=getHash();
 if(sections.includes(name)){
  selected=sections.indexOf(name);step=/^[0-6]$/.test(n)?Number(n):0;full=n==='all';return true;
 }
 return false;
}
function setHash(){
 const newKey='#'+tracks[selected][0]+'-'+(full?'all':step);
 try{history.replaceState(null,'',newKey)}catch{}
}
function stepBody(i,data){
 const [title,...details]=data;
 return `<article id="step${i}"><div class="date">第 ${i} 步　/　${stage[i]}</div><h3>${title}</h3><dl>${details.map((line,j)=>`<div><dt>${tags[j]}</dt><dd>${line}</dd></div>`).join('')}</dl></article>`
}
$('topics').innerHTML=tracks.map((r,i)=>`<button type="button" data-route="${i}"><b>${r[1]}</b><span>${r[2]}</span></button>`).join('');
$('steps').innerHTML=stage.map((r,i)=>`<button type="button" data-n="${i}"><i>${i}</i><span>${r}</span></button>`).join('');
function render(){
 const [,type,,cell,goal,tip,list]=tracks[selected];
 document.querySelectorAll('[data-route]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===selected)));
 $('case').innerHTML=`<span>${cell}</span><h3>${goal}</h3><p>${tip}</p><div>${ref(...extras[selected])}</div>`;
 document.querySelectorAll('[data-n]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===step&&!full)));
 $('spage').innerHTML=full?list.map((s,i)=>stepBody(i,s)).join(''):stepBody(step,list[step]);
 $('learning').classList.toggle('full',full);
 $('all').setAttribute('aria-pressed',String(full));
 $('all').textContent=full?'恢复分步阅读':'一次看完七步';
 $('where').textContent=full?type+' · 完整路线':type+'　'+(step+1)+' / 7';
 $('back').disabled=step===0;
 $('back').hidden=full;
 $('forward').textContent=full||step===6?'做一道练习 ↓':'下一步 →';
}
function showStep(){
 render();setHash();
 const box=$('learning').getBoundingClientRect();
 if (box.top<0||box.bottom>innerHeight||innerWidth<751) $('learning').scrollIntoView({block:'start'});
}
$('topics').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 selected=Number(b.dataset.route);step=0;render();setHash();
 if($('case').getBoundingClientRect().top>innerHeight*.62||$('topics').getBoundingClientRect().top<0)$('topics').scrollIntoView({block:'start'});
};
$('steps').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 step=Number(b.dataset.n);full=false;showStep();
};
$('all').onclick=()=>{full=!full;showStep()};
$('forward').onclick=()=>{if(full||step===6){location.hash='practice';$('practice').scrollIntoView();return}step++;showStep()};
$('back').onclick=()=>{if(step>0){step--;showStep()}};
function route(){
 if(readHash()){
  render();requestAnimationFrame(()=>$(step===0||full?'path':'learning').scrollIntoView({block:'start'}));
 }
}
render();window.addEventListener('load',route,{once:true});window.addEventListener('hashchange',route);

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
$('samples').innerHTML=sampleData.map(([letter,name,id])=>`<button type="button" data-sample="${letter}" aria-pressed="false"><i>${letter}</i><b>${name}</b><small>${id}</small></button>`).join('');
function showSamples(){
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
  return sheet(i+1,type,goal,`<p class="pstart"><b>${label}</b>　${advice}</p><div class="plist">${steps.map(([t,act,d,con,hw],j)=>`<div><h2>${j}　${t}</h2><p>${act} ${con}</p><p class="preq"><b>资料</b>　${d}　<b>设备</b>　${hw}</p></div>`).join('')}</div><div class="plink">${ref(...extras[i])}　　${ref(url+'#'+id,'打开此路线')}</div>`);
 }).join('');
 const pub=sheet(6,'练习与数据','先判断哪两组能比，再看公开资料',`<p class="pstart">以人源 KGN 为例。已有脂肪酸时，再加胰岛素会带来什么变化？对照四组记录，选两组试试。</p><div class="qprint">${sampleData.map(([k,t,id])=>`<div><b>${k}　${t}</b>${ref(series(id),id)}</div>`).join('')}</div><p class="pexplain">选 B 和 C。两组都有脂肪酸，只有 C 多了胰岛素。每组只有一份合并测序结果，不能由此判断不同批次是否稳定。</p>${$('resourcesTable').innerHTML}<p class="pexplain">点蓝字查看来源。人卵巢图谱中，空间区域和单个细胞是不同的测量。核实是否采到目标细胞，再决定能否使用。</p>`);
 const mod=sheet(7,'方法','选择解决你这个问题的办法',`<p class="pstart">网络法、现成 AI 和代谢模拟可以分别使用。模拟降低一个基因，不能直接代替添加一种营养成分。</p>${$('modelsTable').innerHTML}<p class="pexplain">${ref('https://arcinstitute.org/news/virtual-cell-challenge-2026-wrap-up','2026 年挑战赛')} 考查基因受到干预后的表达变化。前三名都参考了其他细胞的真实反应。这项比赛没有检验 KGN 激素分泌或肌管直径。</p>`);
 const hw=sheet(8,'准备条件','什么时候才需要专门的电脑？',`<p class="pstart">内存是普通电脑处理数据的空间。显存是显卡运行模型的空间。配置是任务示例，不能保证所有数据都能跑。</p>${$('gearTable').innerHTML}<p class="pexplain">第一次练习用普通电脑就行。核对好细胞与问题后，再决定是否需要额外实验或服务器。数据越多，先拿一小部分试跑越重要。</p>`);
 return body+pub+mod+hw;
}
$('print').innerHTML=printed();
for(const a of document.querySelectorAll('a[href^="https://"]')){a.target='_blank';a.rel='noopener noreferrer';}
