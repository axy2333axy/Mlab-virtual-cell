const useURL=u=>'#use/'+u.id;
const labURL=u=>'#simulate/'+u.id;
const primaryLab=u=>u.id==='screen'?'#simulate/cellgemma':labURL(u);
const useType=u=>'t'+u.art;
const talkURL=n=>n===1?'#seminar':'#seminar/'+n;
const useSite='https://axy2333axy.github.io/Mlab-virtual-cell/';
const teachLine='把细胞的部分规律放进电脑，再改变一个条件。真正要问的是，模型能否提前指出一件我们还没测过、也没想到要查的事？';
const useIntro='先看模型能用什么数据，再看它给出了什么新预测，最后用没参与预测的实验核对。';
const showRefs={
 arc:['https://arcinstitute.org/news/virtual-cell-challenge-2026-wrap-up','Arc 2026 挑战赛'],
 review:['https://pubmed.ncbi.nlm.nih.gov/42715312/','25 份数据的独立评测'],
 gemma:['https://huggingface.co/google/cellgemma-e4b','Google 模型说明'],
 study:[uses[0].url,'Google 研究报告'],
 kgn:['https://pmc.ncbi.nlm.nih.gov/articles/PMC5598505/','KGN 实测研究 · 2017']
};
const limits=[
 ['有实际用途','在经过检验的细胞和条件里，给候选排序，挑出值得追加实验的少数对象。'],
 ['能预测一部分','同一种刺激在不同细胞里可能引起相似反应。某类细胞特有的变化容易漏掉。'],
 ['机制要再查','虚拟敲除能提示应该查谁。模拟改变一处，现实中还会有其他环节一起变化。'],
 ['还做不到','给人 KGN 任意加一种新物质，就准确预测每个基因、蛋白和雌二醇分泌量。']
];
const examples2026=()=>[
 ['Google 的 CellGemma 能做什么？',`它用人细胞起始基因读数和处理信息，找出相对常见反应更特殊的基因变化。团队筛出的部分候选得到了蛋白和细胞实验支持。${ref(...showRefs.study)}`],
 ['它能直接算 KGN 的雌二醇吗？',`模型主要输出基因变化。官方报告的 32 项测试优于平均反应参照，仍缺少对 KGN 分泌量的直接验证。${ref(...showRefs.gemma)}`],
 ['换一种细胞还准吗？',`2026 年 Arc 挑战赛冠军得到 0.440。以常见反应为 0，独立重复实验为 1，冠军在这段距离上走了 44%。这和猜对多少基因是两回事。${ref(...showRefs.arc)}`],
 ['要自己训练大模型吗？',`可以先用已有记录和小模型看能不能预测留出的实验。在 25 份数据的比较中，没有一种方法能在不同细胞类型间一直表现好。${ref(...showRefs.review)}`]
];
const kgnProof='一项 KGN 研究发现，8-PN 使合成雌激素相关基因的 RNA 增多，相关酶活性却受到抑制。只看 RNA，连酶活性的变化方向都可能判断错。';
const situations=[
 ['有一批候选物','哪几种先做？','明确要提高的指标。能查到同类细胞的干预记录时，先筛出少数候选，给实验留出验证名额。'],
 ['已经选定 A','还有哪些变化值得查？','从相似细胞对 A 的反应，找出可能一起变化的基因。若没有相近的参考，先承认缺少预测依据。'],
 ['分泌量已改变','哪些环节可能在起作用？','找出几条不同解释。让每条解释都预言一项额外变化，再挑出最能区分它们的指标。'],
 ['准备联合干预','哪组搭配值得先试？','先看模型在其他已做过的组合里，能否找回效果较强的那几组。只有 A 和 D 单用结果，还缺合用的信息。']
];
function setKGN(i){
 const u=uses[i];
 $('kgnChoices').querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
 $('kgnAnswer').innerHTML=`<h3>${situations[i][1]}</h3><p>${situations[i][2]}</p><a class="uLink" href="${useURL(u)}">第 ${i+1} 种用途 · ${u.name} ${sym('right')}</a>`;
}
const labPrompts=['从 25 种候选里选出 3 种','预测 50 个基因的变化','观察基因失去作用后的变化','从 9 组搭配中挑选一组'];
const casePrompts=['上千种物质，先试哪几种？','还会有哪些意外变化？','哪个基因可能改变细胞的去向？','两种物质怎么搭配效果更强？'];
function setStudyPath(mode){
 const lab=mode==='lab',grid=$('useGrid');
 grid.dataset.path=mode;
 document.querySelectorAll('.modes [data-path]').forEach(b=>{
  if(mode===b.dataset.path)b.setAttribute('aria-current','true');
  else b.removeAttribute('aria-current');
 });
 grid.querySelectorAll('a').forEach((a,i)=>{
  const u=uses[i];
  a.href=lab?labURL(u):useURL(u);
  a.setAttribute('aria-label',(lab?'动手模拟':'研究案例')+'，'+u.name+'，'+(lab?labPrompts[i]:casePrompts[i]));
 });
}
function useHome(){
 $('useGrid').innerHTML=uses.map((u,i)=>`<a href="${useURL(u)}" class="studyRow" data-idx="${i}">
  <span class="serial">${no(i+1)}</span>
  <h2>${u.name}</h2>
  <span class="taskLabel" aria-hidden="true"><span>${casePrompts[i]}</span><span>${labPrompts[i]}</span></span>
  <span class="arrow">${sym('right')}</span></a>`).join('');
 document.querySelectorAll('.modes a').forEach(b=>b.addEventListener('click',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
  e.preventDefault();e.stopPropagation();
  setStudyPath(b.dataset.path);
  history.replaceState(null,'',b.hash);
 }));
 setStudyPath('case');
 $('kgnChoices').innerHTML=situations.map(([choice])=>`<button type="button">${choice}</button>`).join('');
 $('kgnChoices').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>setKGN(i));
 setKGN(0);
 $('uState').innerHTML=`<div class="cap"><div><h2>现在能做到哪一步？</h2><p>不同任务的可靠程度不同。以下为 2026 年 12 月的教学归纳。</p></div></div>
 <div class="uBorders">${limits.map(([h,t])=>`<div><h3>${h}</h3><p>${t}</p></div>`).join('')}</div>
 <div class="uQAs">${examples2026().map(([h,t])=>`<details><summary>${h}</summary><p>${t}</p></details>`).join('')}</div>`;
}
function highlight(s){
 return s.replace(/1.5 万种药物|同一种刺激|232 个基因|617 组搭配|相对增加约 39%/g,t=>'<strong>'+t+'</strong>');
}
function caseEvidence(u){
 return [['已有的观察',u.prior],['模型的预测',u.model],['实测与核对',u.observed]];
}
function caseSteps(u){
 return `<ol class="uSteps">${u.steps.map(([h,s],i)=>`<li><i>${i+1}</i><div><b>${h}</b><p>${s}</p></div></li>`).join('')}</ol>`;
}
function caseData(u){
 return `<dl class="uData">${[['至少要有',u.data],['公开资料',u.public],['如何核对',u.verify]].map(([h,s])=>`<div><dt>${h}</dt><dd>${s}</dd></div>`).join('')}</dl>`;
}
function updateChapters(view,hash){
 const nav=$('chapters'),jump=$('swapStudy'),lab=view==='simulate';
 const enabled=lab||view==='caseView';
 nav.hidden=jump.hidden=!enabled;
 const brand=document.querySelector('.brand');
 brand.href=lab?'#uses/lab':enabled?'#uses':'#home';
 brand.setAttribute('aria-label',enabled?'Mlab 返回四种科研用途':'Mlab 虚拟细胞首页');
 if(!enabled){$('discuss').href='#seminar';return}
 const i=Math.max(0,uses.findIndex(item=>hash.split('/')[1]===item.id));
 const u=uses[i];
 if(!nav.childElementCount){
  nav.innerHTML=uses.map((item,j)=>`<a aria-label="${item.name}"><b>${no(j+1)}</b><span>${item.name}</span><span class="navShort">${item.short}</span></a>`).join('')+'<i aria-hidden="true"></i>';
 }
 nav.querySelectorAll('a').forEach((link,j)=>{
  link.href=lab?(hash==='simulate/cellgemma'&&j===0?primaryLab(uses[j]):labURL(uses[j])):useURL(uses[j]);
  if(j===i)link.setAttribute('aria-current','page');
  else link.removeAttribute('aria-current');
 });
 nav.style.setProperty('--index',i);
 jump.href=lab?useURL(u):primaryLab(u);
 jump.innerHTML=(lab?sym('book')+'研究案例':sym('flask')+'动手模拟');
 $('discuss').href=talkURL(i+2);
}
function showUse(i){
 const u=uses[i],el=$('caseView'),n=uses[i+1];
 el.className='wrap '+useType(u);
 el.innerHTML=`
 <header class="uHeadline"><div><div class="uLabel">${u.when}<i>·</i>${u.level}</div><h1>${u.question}</h1><p>${u.answer}</p><a href="${primaryLab(u)}" class="caseStart">${sym("flask")} ${["核对 Google 送检的五个候选","预测 50 个基因的反应","模拟基因失去作用","比较九种搭配"][i]} ${sym("right")}</a></div></header>
 <article class="uStory"><div class="uStoryHead"><div><div class="uLabel">真实研究　/　${u.system}</div><h2>${u.example}</h2></div><span>${u.tool}</span></div>
 <div class="uTriplet">${caseEvidence(u).map(([h,p],j)=>`<section><h3>${sym(['data','idea','test'][j])}${h}</h3><p>${highlight(p)}</p></section>`).join('')}</div>
 <div class="uTake">${u.lesson}</div><div class="uCite">原文　${ref(u.url,u.source)}</div></article>
 <div class="caseNotes">
  <details><summary>实验步骤与所需数据</summary>
   <div class="uPair"><section><h2>具体怎么做？</h2>${caseSteps(u)}</section><section><h2>需要哪些数据？</h2>${caseData(u)}</section></div>
  </details>
  <details><summary>换成 KGN，能做什么？</summary>
   <section class="uKgn"><div class="uLabel">教学假设</div><h2>${u.kgn}</h2><p>${u.transfer}</p><p><b>还缺什么？</b> ${u.missing}</p>
   ${i===1?`<aside><b>真实的 KGN 反例</b><p>${kgnProof} ${ref(...showRefs.kgn)}</p></aside>`:''}</section>
  </details>
 </div>
 <section class="uCheck"><div class="uLabel">试着判断</div><h2>${u.check}</h2><div id="uChoices">${u.choices.map(c=>`<button type="button" aria-pressed="false">${c}</button>`).join('')}</div><p role="status" id="uFeedback"></p></section>
 <section class="uSay" hidden>${sym("idea")}<p>${u.say}</p></section>
 <div class="uBottom"><a class="uLink" href="#uses">${sym('left')} 返回四种用途</a><a class="btn" href="${n?useURL(n):'#seminar'}">${n?'下一种 · '+n.name:'组会回顾四种用途'} ${sym('right')}</a></div>`;
 const buttons=el.querySelectorAll('#uChoices button');
 buttons.forEach((b,j)=>b.onclick=()=>{
  buttons.forEach((c,k)=>{c.setAttribute('aria-pressed',String(j===k));c.className=j!==k?'':k===u.correct?'uYes':'uNo'});
  $('uFeedback').innerHTML=`<b>${j===u.correct?'选对了。':'再想一下。'}</b>${u.reason}`;
  el.querySelector('.uSay').hidden=false;
 });
}
function talkRows(linked=true){
 return uses.map((u,i)=>`<a class="uBriefRow ${useType(u)}" href="${linked?talkURL(i+2):useSite+useURL(u)}">
 <span>${no(i+1)}</span><b>${u.name}</b><div>${u.question}</div><p>${u.card}</p>${sym('chevron')}</a>`).join('');
}
function showTalk(page){
 const i=page-2,u=uses[i],prev=page>1?talkURL(page-1):'#uses',next=page<6?talkURL(page+1):'#uses';
 const el=$('talk');
 el.style.setProperty('--arrival',Number(el.dataset.page||1)>page?'-16px':'16px');
 el.className='wrap '+(u?useType(u):'t1');
 let body='';
 if(page===1){
  body=`<div class="uLabel">组会演示　/　四种科研用途</div><h1>虚拟细胞能帮我们做什么？</h1><p class="talkLead">${teachLine}</p>
  <div class="talkRows">${talkRows()}</div><p class="talkFoot">点开一种用途，先看论文，再用“现场模拟”核对没给模型看的数据。</p>`;
 }else if(u){
  body=`<div class="uLabel">${no(i+1)}　${u.name}　/　${u.system}</div><h1>${u.example}</h1>
   <p class="talkLead">${u.answer}</p><div class="talkPoints">${caseEvidence(u).map(([h,p])=>`<div><b>${h}</b><p>${highlight(p)}</p></div>`).join('')}</div>
   <div class="talkFoot">${u.lesson}</div>
   <div class="talkSource">${ref(u.url,u.source)}<div class="demoLinks"><a class="uLink" href="${useURL(u)}">做法和数据</a><a href="${primaryLab(u)}" class="tryLab">${sym('flask')} 现场模拟</a></div></div>`;
 }else{
  body=`<div class="uLabel">总结　/　KGN 假设举例</div><h1>没有人测过 A 对雌二醇的影响，还能研究吗？</h1><p class="talkLead">可以先提出可检验的新假设。下面每条关系都假设有文献支持。</p>
  <div class="uChain">${['营养物 A','蛋白 B','蛋白 C','雌二醇合成'].map(x=>`<b>${x}</b>`).join(sym('right'))}</div>
  <div class="talkPoints"><div><b>文献能帮什么</b><p>核对每段关系来自哪种细胞，是促进还是抑制。在 KGN 里找得到这条路，A 才更值得优先试。</p></div>
  <div><b>模型能帮什么</b><p>假设这条路确实起作用，推算哪些变化应该一起出现，再挑一项最能区分不同解释的指标。</p></div>
  <div><b>还需要测什么</b><p>要说 KGN 分泌量确实改变，仍需处理组与对照组的雌二醇实测。要说经过 B 和 C，还需分别检验这两环。</p></div></div>
  <div class="talkFoot">模型能把几段已有线索连起来，提出一个尚未有人直接测过、又能用实验检验的新预测。</div>`;
 }
 el.innerHTML=`<div class="uBar"><a href="#uses">${sym('left')} 退出演示</a><span>组会演示　${page} / 6<small>按 ← → 键翻页</small></span><a href="four-uses.pdf" download>${sym('pdf')} 下载讲义</a></div>
 <section class="talkPaper">${body}</section>
 <nav class="talkNav" aria-label="组会翻页"><a class="subtle" href="${prev}">${sym('left')}${page===1?'四种用途':'上一页'}</a>
 <div>${['总览',...uses.map(x=>x.short),'总结'].map((t,n)=>`<a href="${talkURL(n+1)}" aria-label="第 ${n+1} 页 ${t}" ${n+1===page?'aria-current="page"':''}>${t}</a>`).join('')}</div>
 <a class="btn" href="${next}">${page===6?'四种用途':'下一页'}${sym('right')}</a></nav>`;
 el.dataset.page=page;
 el.style.setProperty('--page',page);
}
function printUses(){
 const paper=(n,title,body,link='#seminar',cls='t1')=>`<section class="uSheet ${cls}">
 <header><b>Mlab　·　虚拟细胞</b><span>科研用途讲义　 /　 2026 年 12 月</span></header>
 <h1>${title}</h1>${body}<footer><a href="${useSite+link}">打开对应的在线课程 ↗</a><span>${no(n)}　/　06</span></footer></section>`;
 const first=paper(1,'虚拟细胞能帮我们做什么？',`<div class="uQuote">${teachLine}${useIntro}</div>
 <h2>从手里的问题出发</h2>${talkRows(false)}
 <h2>现在能做到哪一步？</h2><div class="uPrintLevels">${limits.map(([h,t])=>`<div><b>${h}</b><p>${t}</p></div>`).join('')}</div>
 <div class="uQuote">四个实验均可从讲义进入。既可重看 Google 的候选物筛选，也能让浏览器现场拟合模型。所有核对值来自公开研究。</div>`);
 const middle=uses.map((u,i)=>paper(i+2,`${no(i+1)}　${u.name}`,`
 <div class="uQuote"><b>${u.question}</b><p>${u.answer}</p></div>
 <h2>真实案例　·　${u.system}　/　${u.tool}</h2>
 <div class="pdfEvidence">${caseEvidence(u).map(([h,p])=>`<p><b>${h}　</b>${highlight(p)}</p>`).join('')}</div>
 <div class="pdfRef">${ref(u.url,u.source)}</div>
 <h2>具体怎么做？</h2>${caseSteps(u)}
 <h2>需要哪些数据？</h2>${caseData(u)}
 <div class="uQuote"><b>KGN 假设　·　${u.kgn}</b><p>${u.transfer}${u.missing}</p></div>
 <div class="pdfSay"><b><a href="${useSite+primaryLab(u)}">动手核对公开数据 ↗</a></b><p>${u.say}</p></div>`,useURL(u),useType(u))).join('');
 const end=paper(6,'回到同一个问题，证据够吗？',`<div class="uQuote"><b>假设　营养物 A → 蛋白 B → 蛋白 C → 雌二醇合成</b><p>KGN 是人卵巢颗粒细胞瘤来源的细胞系。以下用假设的 A、B、C 说明不同资料可以支持的判断，没有给出这项干预的实测结论。</p></div>
 <h2>手里有什么，就从哪里开始</h2>
 ${situations.map(([h,a,p])=>`<div class="pdfQA"><b>${h}　·　${a}</b><p>${p}</p></div>`).join('')}
 <div class="uQuote"><b>为什么要小心从基因推到功能？</b><p>${kgnProof}${ref(...showRefs.kgn)}</p></div>
 <h2>2026 年的研究进展</h2>
 ${examples2026().map(([h,t])=>`<div class="pdfQA"><b>${h}</b><p>${t}</p></div>`).join('')}`, '#seminar/6');
 return first+middle+end;
}
function initUses(){
 useHome();
 $('usePrint').innerHTML=printUses();
 let drag=null;
 const talk=$('talk');
 talk.addEventListener('touchstart',e=>{
  drag=null;
  if(e.touches.length!==1||e.target.closest('a,button'))return;
  const {clientX:x,clientY:y}=e.touches[0];
  if(x>26&&x<innerWidth-26)drag={x,y};
 },{passive:true});
 talk.addEventListener('touchend',e=>{
  if(!drag||!e.changedTouches.length)return;
  const {clientX:x,clientY:y}=e.changedTouches[0];
  const dx=x-drag.x,dy=y-drag.y;
  drag=null;
  if(Math.abs(dx)<55||Math.abs(dx)<2*Math.abs(dy))return;
  const next=Number(talk.dataset.page)+(dx<0?1:-1);
  if(next>=1&&next<=6)hop(talkURL(next));
 },{passive:true});
 document.addEventListener('keydown',e=>{
  if(view!=='talk'||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.defaultPrevented)return;
  const n=Number($('talk').dataset.page);
  if(e.key==='Escape')hop('#uses');
  const diff=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;
  if(diff&&n+diff>=1&&n+diff<=6){e.preventDefault();hop(talkURL(n+diff))}
 });
}
