const useURL=u=>'#use/'+u.id;
const labURL=u=>'#simulate/'+u.id;
const useImage=u=>`<img src="${art(u.art)}" alt="">`;
const useType=u=>'t'+u.art;
const talkURL=n=>n===1?'#seminar':'#seminar/'+n;
const useSite='https://axy2333axy.github.io/Mlab-virtual-cell/';
const teachLine='虚拟细胞是细胞的计算模型。把已知规律和实验数据放进电脑，就能试算改变条件后，细胞的某些反应会怎样变化。';
const useIntro='它可以帮我们挑候选、估算少测的指标、检验解释、预演新方案。每次都要说清楚，模型算的是什么，又拿什么实验核对。';
const showRefs={
 arc:['https://arcinstitute.org/news/virtual-cell-challenge-2026-wrap-up','Arc 2026 挑战赛总结'],
 review:['https://pubmed.ncbi.nlm.nih.gov/42715312/','25 份数据的独立评测'],
 cell:['https://pubmed.ncbi.nlm.nih.gov/41806832/','Cell · 2026 年整细胞研究'],
 kgn:['https://pmc.ncbi.nlm.nih.gov/articles/PMC5598505/','KGN 实测研究 · 2017']
};
const limits=[
 ['比较成熟','在已验证的一段反应里改条件，或在测过的范围内估中间值。先确认模型在这种细胞和指标上表现可靠。'],
 ['有条件能做','用可比的公开数据筛候选，或用同一批样本测过的两项指标推算其中一项。换一批要重新核对。'],
 ['仍在探索','同时换细胞和处理，或预测从没见过的组合会不会互相增强。与已知实验相差越大，越要谨慎。'],
 ['尚不可靠','任意输入一种新物质，就精确算出人细胞所有变化，或还原某一管样本里从未测过的真实数值。']
];
const examples2026=()=>[
 ['一定要自己训练 AI 吗？','有已知反应规则时，可以直接计算一段通路。关系很复杂时，AI 也能从大量实例中学规律。先看已有模型和公开数据是否匹配，通常不需要从零训练大模型。'],
 ['比赛里的 AI 已经有多准？',`2026 年 Arc 挑战赛让选手预测 3 种新细胞系里，分别降低 300 个基因的活动后，其他基因的读数会怎样变。前三名都参考了其他细胞的实测反应。冠军得分 0.440，表示从平均反应到独立重复这段距离走了 44%，不能读成“猜对了 44%”。${ref(...showRefs.arc)}`],
 ['为什么换一种细胞就要当心？',`一项研究在 25 份数据上比较了 13 种方法和简单算法，没有一种能在不同细胞类型间一直表现好。能预测基因读数的模型，还要另外检验能否预测分泌量。${ref(...showRefs.review)}`],
 ['现在有完整的虚拟人细胞吗？',`2026 年已有团队在电脑里模拟一种基因组很小的细菌从生长到分裂的过程。人源 KGN 复杂得多，目前不能把它当成能接受任意处理、准确输出所有指标的完整细胞。${ref(...showRefs.cell)}`]
];
const kgnProof=`有研究发现，在 KGN 细胞中，一种叫 8-PN 的物质让合成雌激素相关基因的 RNA 增多，相关酶的活性却受到抑制。只看 RNA，连酶活性的变化方向都可能判断错。`;
const situations=[
 ['只有文献线索','先决定 A 值不值得试','把 A、蛋白 B、蛋白 C 和雌二醇连起来，逐段查证据来自哪种细胞，作用方向是否清楚。可以提出假设，暂时不知道激素会升还是降。'],
 ['只测过基因','先查有没有同批的激素实测','有相似的配对资料，才有机会检验能估多准。缺少参照时，最多看合成激素的相关基因变没变。'],
 ['已测到分泌增加','先区分两种可能','活细胞变多，和每个细胞分泌变多，都可能让培养液里的雌二醇增加。查活细胞数量，可以帮助区分这两种解释。'],
 ['两种物质各试过','先算两种作用相加会怎样','这给合用实验提供了比较标准。还需要实际的合用组，才能判断两者是互相增强，还是互相抵消。']
];
function setKGN(i){
 const u=uses[i];
 $('kgnChoices').querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
 $('kgnAnswer').innerHTML=`<h3>${situations[i][1]}</h3><p>${situations[i][2]}</p><a class="uLink" href="${useURL(u)}">看第 ${i+1} 种用途 · ${u.name} ${sym('right')}</a>`;
}
function useHome(){
 $('useGrid').innerHTML=uses.map((u,i)=>`<a href="${useURL(u)}" class="uCard ${useType(u)}">
 <div class="uArt"><span>${no(i+1)}</span>${useImage(u)}</div>
 <h3>${u.name}</h3><p>${u.question}</p>
 <div class="uFoot"><span>${u.level}</span><i>${sym('right')}</i></div></a>`).join('');
 $('kgnChoices').innerHTML=situations.map(([choice])=>`<button type="button">${choice}</button>`).join('');
 $('kgnChoices').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>setKGN(i));
 setKGN(0);
 $('uState').innerHTML=`<div class="cap"><div><h2>现在能做到哪一步？</h2><p>按具体任务判断，以下是教学归纳，更新于 2026 年 12 月。</p></div></div>
 <div class="uBorders">${limits.map(([h,t])=>`<div><h3>${h}</h3><p>${t}</p></div>`).join('')}</div>
 <div class="uQAs">${examples2026().map(([h,t])=>`<details><summary>${h}</summary><p>${t}</p></details>`).join('')}</div>`;
}
function highlight(s){
 return s.replace(/脊索前板细胞比例上升|59 种蛋白|减少超过 40%|最多只少了 10%|5 种组合/g,t=>'<strong>'+t+'</strong>');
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
function useNav(i){
 return `<nav class="uNav" aria-label="四种科研用途">${uses.map((u,j)=>`<a href="${useURL(u)}" ${j===i?'aria-current="page"':''} class="${useType(u)}"><b>${no(j+1)}</b><span>${u.name}</span></a>`).join('')}</nav>`;
}
function showUse(i){
 const u=uses[i],el=$('caseView'),n=uses[i+1];
 el.className='wrap '+useType(u);
 el.innerHTML=`<div class="uBar"><a href="#uses">${sym('left')} 四种用途</a><div class="demoLinks"><a href="${talkURL(i+2)}">${sym('book')} 组会讲解</a><a class="tryLab" href="${labURL(u)}">${sym('flask')} 动手模拟</a></div></div>${useNav(i)}
 <header class="uHeadline"><div><div class="uLabel">${u.when}<i>·</i>${u.level}</div><h1>${u.question}</h1><p>${u.answer}</p></div>${useImage(u)}</header>
 <article class="uStory"><div class="uStoryHead"><div><div class="uLabel">真实研究　/　${u.system}</div><h2>${u.example}</h2></div><span>${u.tool}</span></div>
 <div class="uTriplet">${caseEvidence(u).map(([h,p],j)=>`<section><h3>${sym(['data','idea','test'][j])}${h}</h3><p>${highlight(p)}</p></section>`).join('')}</div>
 <div class="uTake">${u.lesson}</div><div class="uCite">原文　${ref(u.url,u.source)}</div></article>
 <div class="uPair"><section><h2>具体怎么做？</h2>${caseSteps(u)}</section><section><h2>需要哪些数据？</h2>${caseData(u)}</section></div>
 <section class="uKgn"><div class="uLabel">换成 KGN　/　教学假设</div><h2>${u.kgn}</h2><p>${u.transfer}</p><p><b>还缺什么？</b> ${u.missing}</p>
 ${i===1?`<aside><b>真实的 KGN 反例</b><p>${kgnProof} ${ref(...showRefs.kgn)}</p></aside>`:''}</section>
 <section class="uCheck"><div class="uLabel">试着判断</div><h2>${u.check}</h2><div id="uChoices">${u.choices.map(c=>`<button type="button" aria-pressed="false">${c}</button>`).join('')}</div><p role="status" id="uFeedback"></p></section>
 <section class="uSay"><b>${sym('book')} 讲给老师听</b><p>${u.say}</p></section>
 <div class="uBottom"><a class="uLink" href="${labURL(u)}">${sym('flask')} 试一试 · ${u.short}</a><a class="btn" href="${n?useURL(n):'#seminar'}">${n?'下一种 · '+n.name:'组会回顾四种用途'} ${sym('right')}</a></div>`;
 const buttons=el.querySelectorAll('#uChoices button');
 buttons.forEach((b,j)=>b.onclick=()=>{
  buttons.forEach((c,k)=>{c.setAttribute('aria-pressed',String(j===k));c.className=j!==k?'':k===u.correct?'uYes':'uNo'});
  $('uFeedback').innerHTML=`<b>${j===u.correct?'选对了。':'再想一下。'}</b>${u.reason}`;
 });
}
function talkRows(linked=true){
 return uses.map((u,i)=>`<a class="uBriefRow ${useType(u)}" href="${linked?talkURL(i+2):useSite+useURL(u)}">
 <span>${no(i+1)}</span><b>${u.name}</b><div>${u.question}</div><p>${u.card}</p>${sym('chevron')}</a>`).join('');
}
function showTalk(page){
 const i=page-2,u=uses[i],prev=page>1?talkURL(page-1):'#uses',next=page<6?talkURL(page+1):'#uses';
 const el=$('talk');
 el.className='wrap '+(u?useType(u):'t1');
 let body='';
 if(page===1){
  body=`<div class="uLabel">组会讲解　/　四种科研用途</div><h1>虚拟细胞能帮我们做什么？</h1><p class="talkLead">${teachLine}</p>
  <div class="talkRows">${talkRows()}</div><p class="talkFoot">第一种帮你决定先研究谁，第四种帮你比较选定对象的不同处理方案。</p>`;
 }else if(u){
  body=`<div class="uLabel">${no(i+1)}　${u.name}　/　${u.system}</div><h1>${u.example}</h1>
   <p class="talkLead">${u.answer}</p><div class="talkPoints">${caseEvidence(u).map(([h,p])=>`<div><b>${h}</b><p>${highlight(p)}</p></div>`).join('')}</div>
   <div class="talkFoot">${u.lesson}</div>
   <div class="talkSource">${ref(u.url,u.source)}<div class="demoLinks"><a class="uLink" href="${useURL(u)}">做法和数据</a><a href="${labURL(u)}" class="tryLab">${sym('flask')} 现场模拟</a></div></div>`;
 }else{
  body=`<div class="uLabel">总结　/　KGN 假设举例</div><h1>没有人测过 A 对雌二醇的影响，还能研究吗？</h1><p class="talkLead">可以先提出可检验的新假设。下面每条关系都假设有文献支持。</p>
  <div class="uChain">${['营养物 A','蛋白 B','蛋白 C','雌二醇合成'].map(x=>`<b>${x}</b>`).join(sym('right'))}</div>
  <div class="talkPoints"><div><b>文献能帮什么</b><p>核对每段关系来自哪种细胞，是促进还是抑制。在 KGN 里找得到这条路，A 才更值得优先试。</p></div>
  <div><b>模型能帮什么</b><p>假设这条路确实起作用，推算哪些变化应该一起出现，再挑一项最能区分不同解释的指标。</p></div>
  <div><b>还需要测什么</b><p>要说 KGN 分泌量确实改变，仍需处理组与对照组的雌二醇实测。要说经过 B 和 C，还需分别检验这两环。</p></div></div>
  <div class="talkFoot">模型能把几段已有线索连起来，提出一个尚未有人直接测过、又能用实验检验的新预测。</div>`;
 }
 el.innerHTML=`<div class="uBar"><a href="#uses">${sym('left')} 退出讲解</a><span>组会讲解　${page} / 6<small>按 ← → 键翻页</small></span><a href="four-uses.pdf" download>${sym('pdf')} 下载讲义</a></div>
 <section class="talkPaper">${body}</section>
 <nav class="talkNav" aria-label="组会翻页"><a class="subtle" href="${prev}">${sym('left')}${page===1?'返回首页':'上一页'}</a>
 <div>${['总览',...uses.map(x=>x.short),'总结'].map((t,n)=>`<a href="${talkURL(n+1)}" aria-label="第 ${n+1} 页 ${t}" ${n+1===page?'aria-current="page"':''}>${t}</a>`).join('')}</div>
 <a class="btn" href="${next}">${page===6?'返回首页':'下一页'}${sym('right')}</a></nav>`;
 el.dataset.page=page;
}
function printUses(){
 const paper=(n,title,body,link='#seminar',cls='t1')=>`<section class="uSheet ${cls}">
 <header><b>Mlab　·　虚拟细胞</b><span>科研用途讲义　 /　 2026 年 12 月</span></header>
 <h1>${title}</h1>${body}<footer><a href="${useSite+link}">打开对应的在线课程 ↗</a><span>${no(n)}　/　06</span></footer></section>`;
 const first=paper(1,'虚拟细胞能帮我们做什么？',`<div class="uQuote">${teachLine}${useIntro}</div>
 <h2>从手里的问题出发</h2>${talkRows(false)}
 <h2>现在能做到哪一步？</h2><div class="uPrintLevels">${limits.map(([h,t])=>`<div><b>${h}</b><p>${t}</p></div>`).join('')}</div>
 <div class="uQuote">同样是做预测，第一种帮你决定先研究谁，第四种帮你比较选定对象的不同处理方案。每个案例的原文链接都可以直接点击。</div>`);
 const middle=uses.map((u,i)=>paper(i+2,`${no(i+1)}　${u.name}`,`
 <div class="uQuote"><b>${u.question}</b><p>${u.answer}</p></div>
 <h2>真实案例　·　${u.system}　/　${u.tool}</h2>
 <div class="pdfEvidence">${caseEvidence(u).map(([h,p])=>`<p><b>${h}　</b>${highlight(p)}</p>`).join('')}</div>
 <div class="pdfRef">${ref(u.url,u.source)}</div>
 <h2>具体怎么做？</h2>${caseSteps(u)}
 <h2>需要哪些数据？</h2>${caseData(u)}
 <div class="uQuote"><b>KGN 假设　·　${u.kgn}</b><p>${u.transfer}${u.missing}</p></div>
 <div class="pdfSay"><b>组会可以这样讲</b><p>${u.say}</p></div>`,useURL(u),useType(u))).join('');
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
 document.addEventListener('keydown',e=>{
  if(view!=='talk'||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.defaultPrevented)return;
  const n=Number($('talk').dataset.page);
  if(e.key==='Escape')hop('#uses');
  const diff=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;
  if(diff&&n+diff>=1&&n+diff<=6){e.preventDefault();hop(talkURL(n+diff))}
 });
}
