'use strict';
(() => {
 const old=['map','cells','train','more','rules','pair','represent','predict','verify','fibro','muscle','granulosa','paper','photo','omics','matched'];
 function legacy(){
  const fragment=location.hash.slice(1);
  if (/^lab[1-9]$/.test(fragment)) location.replace('methods.html#'+fragment);
  else if (old.includes(fragment)) location.replace('guide.html#'+fragment);
 }
 legacy();
 window.addEventListener('hashchange',legacy);
 const by=id=>document.getElementById(id);
 // The sizes are illustrative geometry. No experiment or model output is used.
 function field(id,large,guess=false) {
  const k=large?1.63:1;
  const edge=guess?'#4d6fbd':(large?'#117878':'#1b8295');
  const fill=guess?['#d6e3ff','#f6faff','#bdd0f8']:['#69c5ce','#c1f4ee','#7fd6d2'];
  const strand=(x,y,angle,off=0)=>`<g transform="translate(${x} ${y}) rotate(${angle})">
    <g transform="scale(1 ${k})">
     <path d="M-130 -10 C-67 -13 -36 -8 -4 -10 S62 -14 130 -10 L130 10 C87 8 52 10 2 11 S-74 8 -130 10Z" stroke="${edge}" fill="url(#${id}fiber)" stroke-width="1.25" vector-effect="non-scaling-stroke" ${guess?'stroke-dasharray="4 3"':''}/>
     <path d="M-117 -6Q-52 -4 0 -6 T116 -7 M-106 1Q-60 0 0 1 T115 1 M-105 6Q-29 7 17 5 T114 6" stroke="#fff" opacity=".9" stroke-width="1.1" fill="none"/>
     <path d="M-99 -2Q-42 1 12 -2 T105 -3 M-94 4Q-49 2 2 4 T104 3" stroke="${edge}" opacity=".27" fill="none"/>
    </g>
    ${[-86,-52,-16,22,56,85].map((n,i)=>`<g transform="translate(${n+off} ${(i%2?2:-2)*k})"><ellipse rx="7" ry="4.1" fill="${guess?'#6c8ad5':'#376aa4'}"/><ellipse rx="4.5" ry="2" fill="#acc9f6" opacity=".48"/><circle cx="1.6" cy="-.6" r="1" fill="#425e9b"/></g>`).join('')}
   </g>`;
  by(id).innerHTML=`<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">
   <defs>
    <clipPath id="${id}disk"><circle cx="90" cy="90" r="81"/></clipPath>
    <linearGradient id="${id}fiber" x1="0" x2="0" y1="0" y2="1"><stop stop-color="${fill[0]}"/><stop offset=".48" stop-color="${fill[1]}"/><stop offset="1" stop-color="${fill[2]}"/></linearGradient>
    <radialGradient id="${id}back"><stop stop-color="#fbfeff"/><stop offset="1" stop-color="${guess?'#edf3ff':'#e3f4f7'}"/></radialGradient>
   </defs>
   <circle cx="90" cy="90" r="87" fill="#fff" stroke="${guess?'#879cdd':'#bed8e4'}" stroke-width="2" ${guess?'stroke-dasharray="5 5"':''}/>
   <g clip-path="url(#${id}disk)">
    <circle cx="90" cy="90" r="81" fill="url(#${id}back)"/>
    ${Array.from({length:23},(_,i)=>`<circle cx="${(47*i)%167+7}" cy="${(i*i*17)%171+7}" r="${i%2+1}" fill="#387c9c" opacity=".16"/>`).join('')}
    ${strand(67,46,-22,10)}${strand(92,91,-25,-6)}${strand(109,135,-26,7)}
   </g>
  </svg>`;
 }
 const steps=[
  ['前两次，加了的那组更粗。','假设做过两次相同的实验。现在换一批肌管，其他条件照旧。','看电脑怎么猜','前两次，右边额外添加营养成分的那组肌管更粗。'],
  ['电脑猜，这次也会更粗。','最简单的猜法，就是照着前两次的结果推测。虚线里画的是预测，实验结果还没揭晓。','揭晓第三次实验结果','电脑预测第三次右边那组更粗。'],
  ['这次，两组却差不多粗。','这次没猜对。只有用多批新实验检验，才知道这条规律靠不靠谱。','从头再看','第三次实测两组粗细相近，和预测不一样。']
 ];
 const tabs=document.querySelectorAll('[data-stage]');
 function show(index){
  const [title,text,action,desc]=steps[index];
  by('demo').dataset.step=String(index);
  field('control',false,index===1);
  field('treated',index!==2,index===1);
  document.querySelector('.pair').setAttribute('aria-label',desc);
  by('demoTitle').textContent=title;
  by('demoText').textContent=text;
  by('next').querySelector('span').textContent=action;
  by('next').querySelector('i').textContent=index===2?'↺':'→';
  tabs.forEach((tab,i)=>tab.setAttribute('aria-pressed',String(i===index)));
 }
 tabs.forEach((tab,i)=>tab.addEventListener('click',()=>show(i)));
 by('next').addEventListener('click',()=>show((Number(by('demo').dataset.step)+1)%3));
 show(0);
 field('a1',false,true);field('a2',true,true);field('b1',false);field('b2',false);
 by('copy').addEventListener('click',async()=>{
  const speech=by('speech');
  try{
   await navigator.clipboard.writeText(speech.textContent);
   by('status').textContent='已复制，可以直接粘贴。';
  }catch{
   const range=document.createRange();
   range.selectNodeContents(speech);
   window.getSelection().removeAllRanges();
   window.getSelection().addRange(range);
   let copied=false;
   try{copied=document.execCommand('copy')}catch{}
   by('status').textContent=copied?'已复制，可以直接粘贴。':'已选中讲稿。请在菜单中选择复制。';
  }
 });
})();
