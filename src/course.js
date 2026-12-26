const $=id=>document.getElementById(id);
const no=i=>String(i).padStart(2,'0');
const ref=(url,label)=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`;
const art=i=>'art/track'+i+'.webp';
const sym=k=>'<svg class="ic" aria-hidden="true"><use href="#u-'+k+'"/></svg>';
let view='home';
// Historical lessons load only for bookmarked addresses in roadmap.html.
let openArchive=null;
/*ARCHIVE*/
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]');
 if(!a||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
 if(a.hash==='#content'){e.preventDefault();$('content').focus();return}
 if(a.hash===location.hash){e.preventDefault();go()}
});
function hop(key){
 if(key===location.hash)go();
 else location.hash=key;
}
function go(){
 const demo=location.hash==='#simulate/effect/results';
 const hash=demo?'simulate/effect':location.hash.slice(1)||'home';
 if(hash==='content'){$('content').focus();return}
 if(['use/estimate','simulate/estimate'].includes(hash))return location.replace('#'+hash.replace('estimate','effect'));
 if(hash==='talk')return location.replace('#seminar');
 const selected=uses.findIndex(u=>hash==='use/'+u.id);
 const talking=hash.match(/^seminar(?:\/([1-6]))?$/);
 const slide=talking?Number(talking[1]||1):0;
 const work=hash==='simulate'||hash==='simulate/cellgemma'?0:uses.findIndex(u=>hash==='simulate/'+u.id);
 const simulation=hash.match(/^simulate\/(split|ko|add)$/);
 if(/^lab[1-9]$/.test(hash))return location.replace('methods.html#'+hash);
 if(['map','cells','train','more','rules','pair','represent','predict','verify','fibro','muscle','granulosa','paper','photo','omics','matched'].includes(hash))return location.replace('guide.html#'+hash);
 const archived=/^(?:path|library|models|gear|practice|(?:nutrition|expression|gene|metabolism|signals)(?:[\/-](?:all|complete|[0-7]))?)$/.test(hash);
 if(archived&&!openArchive)return location.replace('roadmap.html#'+hash);
 $('modal')?.close();
 releaseViewer();
 let title;
 if(archived){
  [view,title]=openArchive(hash);
 }else if(selected>=0){
  view='caseView';title=uses[selected].name;showUse(selected)
 }else if(talking){
  view='talk';title='虚拟细胞组会讲解 · '+slide+' / 6';showTalk(slide)
 }else if(work>=0){
  if(demo){
   // A shared link opens the public example with the answer explicitly revealed.
   const j=atlasData.immune.genes.indexOf('IL1B');
   labState[work]={...labDefaults[work],stage:2,gene:Math.max(0,j)};
  }
  view='simulate';title='动手模拟 · '+uses[work].name;openLab(work)
 }else if(simulation){
  view='insulin';title='胰岛素通路模拟';
  $('returnLab').href=simulation[1]==='split'?'#simulate/compare':'#simulate/why';
 }else{
  view='home';title='虚拟细胞能做什么？四种科研用途'
 }
 document.querySelectorAll('#content > [data-view]').forEach(el=>el.hidden=el.id!==view);
 document.body.dataset.view=view;
 document.body.classList.toggle('printUses',!archived);
 updateChapters(view,hash);
 studio.route(view,hash);
 if(simulation)cellLab.open(simulation[1]);else cellLab.stop();
 document.title=title+' · Mlab';
 const target=hash==='uses'||hash==='uses/lab'?$('uses'):null;
 const current=target||$(view);
 current.tabIndex=-1;
 current.focus({preventScroll:true});
 requestAnimationFrame(()=>{
  if(target)target.scrollIntoView({block:'start'});else window.scrollTo(0,0);
 });
}
initUses();
const studio=setupStudio();
for(const a of document.querySelectorAll('a[href^="https://"]')){a.target='_blank';a.rel='noopener noreferrer';}
if('scrollRestoration' in history)history.scrollRestoration='manual';
window.addEventListener('hashchange',go);
window.addEventListener('pageshow',e=>{if(e.persisted)go()});
go();
