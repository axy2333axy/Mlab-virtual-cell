const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)];
const KEY='mlab-vc-lessons-01';
let done=[];
try{const stored=JSON.parse(localStorage.getItem(KEY));if(Array.isArray(stored))done=stored.filter(i=>Number.isInteger(i)&&i>=0&&i<lessons.length)}catch{}
let idx=0,picks=[],slider=[],persist=true;
function save(){try{localStorage.setItem(KEY,JSON.stringify(done))}catch{persist=false}}
function saveFile(name,type,content){
 const link=document.createElement('a');
 link.href=URL.createObjectURL(new Blob(['\uFEFF',content],{type:type+';charset=utf-8'}));link.download=name;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),3000);
}
function catalog(){
 return '<div class="listhead"><b>技术实战</b><span>'+done.length+' / 9</span></div><div class="progress"><i style="width:'+100*done.length/9+'%"></i></div><nav aria-label="进阶课程">'+lessons.map((c,i)=>
 (i===0||i===3||i===7?'<h3>'+({0:'读懂预测结果',3:'动手比较模型',7:'回到研究问题'})[i]+'</h3>':'')+
 '<a href="#lab'+(i+1)+'" '+(idx===i?'aria-current="page"':'')+'><span class="'+(done.includes(i)?'done':'')+'">'+(done.includes(i)?'✓':String(i+1).padStart(2,'0'))+'</span>'+c.tab+'</a>'
 ).join('')+'</nav><div class="quick"><a href="review.html">回顾入门课</a><small>'+(persist?'答对随堂题后，本浏览器会记住进度。':'当前浏览器无法持久保存进度。')+'</small></div>';
}
function showControls(){
 const c=lessons[idx];
 $('#controls').innerHTML=c.sets.map((s,j)=>'<div class="ctl"><div class="label" id="label'+j+'">'+c.labels[j]+'</div><div role="group" aria-labelledby="label'+j+'" class="seg">'+s.map((t,k)=>'<button type="button" data-set="'+j+'" data-idx="'+k+'" aria-pressed="'+(picks[j]===k)+'">'+t+'</button>').join('')+'</div></div>').join('')+
 (c.sliders||[]).map(([l,a,b,v,step,unit],i)=>'<div class="slider"><div><label for="s'+i+'">'+l+'</label><output for="s'+i+'" id="val'+i+'">'+v+' '+unit+'</output></div><input type="range" id="s'+i+'" min="'+a+'" max="'+b+'" step="'+step+'" value="'+v+'"></div>').join('');
 all('.seg button').forEach(el=>el.onclick=()=>{
  const n=+el.dataset.set;picks[n]=+el.dataset.idx;
  all('[data-set="'+n+'"]').forEach(button=>button.setAttribute('aria-pressed',String(el===button)));
  calculate()
 });
 all('input[type=range]').forEach((el,i)=>el.oninput=()=>{
  slider[i]=+el.value;$('#val'+i).textContent=el.value+' '+c.sliders[i][5];calculate()
 });
}
function calculate(){
 const opened=!!$('#simulation details[open]');
 $('#simulation').innerHTML=widgets[idx](picks,slider);
 if(opened&&$('#simulation details'))$('#simulation details').open=true;
 if($('#csv'))$('#csv').onclick=()=>giveCSV(picks);
 if($('#saveplan'))$('#saveplan').onclick=()=>exportPlan(picks);
}
function resetLab(){
 const c=lessons[idx];picks=c.start.slice();slider=(c.sliders||[]).map(s=>s[3]);
 showControls();calculate();
}
function answer(i){
 const c=lessons[idx],ok=c.test[2]===i;
 all('.ans button').forEach((button,k)=>{button.className=(k===i?(ok?'right':'wrong'):'');button.setAttribute('aria-pressed',String(i===k))});
 $('#explanation').hidden=false;$('#explanation').className=ok?'reply good':'reply';
 $('#explanation').innerHTML='<b>'+(ok?'答对了。':'再想一想。')+'</b>'+c.test[3];
 if(ok&&!done.includes(idx)){done.push(idx);save();$('#sidebar').innerHTML=catalog()}
 if(ok&&done.length===9)$('#explanation').innerHTML+='<p>九课全部通过。你可以在第九课下载方案，也可以回到第四课导出数据复算。</p>';
}
function render(){
 const hash=/^#lab([1-9])$/.exec(location.hash);
 idx=hash?+hash[1]-1:0;
 const c=lessons[idx];
 document.title=c.tab+' · Mlab 虚拟细胞方法课';
 $('#sidebar').innerHTML=catalog();
 $('#content').innerHTML='<div class="tipline"><span>第 '+(idx+1)+' 课</span>'+c.tag+(idx<7?'<small class="synthetic">合成数据</small>':'')+'</div><h1>'+c.title+'</h1><p class="lead">'+c.lead+'</p>'+
 '<section class="bench"><div class="row title"><h2>'+c.title2+'</h2><button class="text" id="resetlab">恢复初始值</button></div><p class="cue">'+c.cue+'</p><div id="controls"></div><div id="simulation" aria-live="polite"></div></section>'+
 '<article><h2>'+c.takeaway+'</h2><p>'+c.body+'</p><div class="formula">'+c.formula+'</div><h3>在真实研究中怎么用</h3><p>'+c.practice+'</p><p>'+c.proof+'</p>'+linkline(c.refs)+'</article>'+
 '<section class="quiz"><div class="topic">随堂判断</div><h2>'+c.test[0]+'</h2><div class="ans">'+c.test[1].map((t,i)=>'<button aria-pressed="false"><span>'+'ABC'[i]+'</span>'+t+'</button>').join('')+'</div><div id="explanation" role="status" hidden></div></section>'+
 '<div class="row bottom">'+(idx?'<a class="back" href="#lab'+idx+'">上一课</a>':'<button id="explore" class="text">浏览完整课程</button>')+(idx<8?'<a class="action" href="#lab'+(idx+2)+'">下一课 · '+lessons[idx+1].tab+'</a>':'<button class="action" id="report">查看学习进度</button>')+'</div>';
 resetLab();$('#resetlab').onclick=resetLab;
 if($('#explore'))$('#explore').onclick=showList;if($('#report'))$('#report').onclick=showList;
 all('.ans button').forEach((button,i)=>button.onclick=()=>answer(i));
 if(done.includes(idx))answer(c.test[2]);
 window.scrollTo(0,0);
}
const modal=$('#dialog');
function openModal(title,body){$('#dt').textContent=title;$('#db').innerHTML=body;if(!modal.open)modal.showModal();modal.scrollTop=0}
function showList(){openModal('课程目录',catalog())}
$('#menu').onclick=showList;$('#close').onclick=()=>modal.close();
$('#dict').onclick=()=>{
 const terms=[
  ['扰动','人为改变一个条件，比如原料量、信号或基因功能。',1],['变化量 Δ','同一尺度下，处理结果减去匹配的对照结果。',1],['相关系数 r','这里指皮尔逊相关。它衡量线性同变程度，不检查绝对幅度是否正确。',1],['MAE','平均绝对误差。每项差值只看大小，再求平均。',1],
  ['伪批量 pseudobulk','按生物来源、条件和细胞类型汇总单细胞原始计数，让独立来源参与比较。',2],['分布距离 W₁','让一种分布变为另一种分布所需的最小平均移动距离。',3],
  ['留出','先把准备考试的数据隔开，让训练、调参看不到这些答案。',4],['基线','用来比较的简单预测办法，例如训练集均值。',4],['岭回归','对过大的系数施加惩罚的一种线性回归。λ 越大，收缩越强。',4],
  ['交互项','组合结果相对指定的独立效应假设，多出来或少掉的部分。',5],['潜在表示','把许多基因的读数压缩成少量数字，用来描述细胞或处理。',5],['网络距离','衡量节点在不同网络中的结构变化，不自带上升或下降方向。',6],
  ['通量','每单位时间通过某个反应的物质量。',7],['FBA / FVA','在约束下求一个最优解，或在满足目标的条件下问各反应能在多大范围变化。',7],['阳性参照','预期应当表现良好的参照，用来检查当前评分能否认出有用的预测。',8],['数据泄漏','训练或挑模型时意外用到了预测时不应知道的信息。',9]
 ];
 openModal('术语速查','<input id="query" type="search" placeholder="查找术语或缩写" aria-label="查找术语或缩写"><div id="termList"></div>');
 const search=()=>{$('#termList').innerHTML=terms.filter(t=>t.join(' ').toLowerCase().includes($('#query').value.toLowerCase().trim())).map(([name,d,n])=>'<div><a href="#lab'+n+'">第 '+n+' 课</a><b>'+name+'</b><p>'+d+'</p></div>').join('')||'<p>试试更短的词。</p>'};
 $('#query').oninput=search;search();$('#query').focus();
};
$('#reset').onclick=()=>{
 openModal('重置学习进度','<p>清除本浏览器的答题记录，回到第一课。已下载的文件会保留。</p><div class="row bottom"><button class="back" id="cancel">保留记录</button><button class="action" id="confirm">清除记录</button></div>');
 $('#cancel').onclick=()=>modal.close();$('#confirm').onclick=()=>{done=[];save();modal.close();if(location.hash==='#lab1')render();else location.hash='lab1'};
};
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#lab"]');if(!a||e.ctrlKey||e.metaKey)return;
 if(modal.open)modal.close();
 if(a.hash===location.hash){e.preventDefault();window.scrollTo(0,0)}
});
window.addEventListener('hashchange',()=>{render();$('#content').focus({preventScroll:true})});
if('scrollRestoration'in history)history.scrollRestoration='manual';
render();
