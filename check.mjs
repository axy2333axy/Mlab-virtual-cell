import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const read=name=>fs.readFile(new URL(name,import.meta.url),'utf8');
const env={};vm.runInNewContext(await read('src/model.js'),env);
const {profile,mix,distribution,flux,propagate,validate,combine}=env;
const approx=(x,y)=>assert(Math.abs(x-y)<1e-7);
assert(profile(0).r>.99&&profile(0).hit===0);approx(profile(0).dr,-1);
assert.equal(profile(1).dr,null);approx(profile(2).dr,1);
assert(profile(2).mae>0);approx(profile(3).mae,0);
approx(mix(80).pooled,-2.8);approx(mix(20).pooled,2);approx(mix(80).paired,2);
approx(distribution(0).w1,.18);approx(distribution(1).w1,.1);approx(distribution(2).w1,0);
for(let i=0;i<4;i++)for(const a of [.1,1,20,100]){
 const v=validate(i,a);
 assert.equal(v.train.length+v.test.length,180);
 assert(v.errors.every(Number.isFinite));assert(!v.train.some(row=>v.test.includes(row)));
 if(i===1){assert.equal(v.repeat,0);approx(v.errors[1],v.errors[2])}
 if(i===0&&a===1){assert.equal(v.test.length,60);assert(v.errors[2]<.2)}
}
for(const h of [-1,0,1]){approx(combine(2,0,h).residual,0);approx(combine(2,1,h).residual,2*h)}
approx(propagate(1)[3].change,-.4);approx(propagate(1)[4].change,.32);
for(let u=4;u<=12;u++)for(let j=0;j<3;j++){
 let p=[];for(let a=0;a<=6;a++)for(let b=0;b<=7;b++)if(a+b<=u&&(!j||(j===1?b>=2&&b<=3:b>=9&&b<=10)))p.push([a,b]);
 const sol=flux(u,j);
 if(!p.length){assert.equal(sol,null);continue}
 const max=Math.max(...p.map(([a,b])=>a+b));const best=p.filter(([a,b])=>a+b===max);
 approx(sol.opt,max);approx(sol.amin,Math.min(...best.map(z=>z[0])));approx(sol.bmax,Math.max(...best.map(z=>z[1])));
}
const pages=['index.html','guide.html','methods.html','review.html','roadmap.html'];
const plans=vm.runInNewContext((await read('src/roadmap-data.js'))+';tracks');
assert.equal(plans.length,5);
assert(plans.every(r=>r[6].length===7&&r[6].every(s=>s.length===5&&s.every(t=>t.trim()))));
const archive=await read('roadmap.html');
for(const id of ['path','learn','practice','resources','print'])assert(archive.includes('id="'+id+'"'));

for(const name of ['membrane', ...plans.map((_,i)=>'track'+i)]){
 const content=await fs.readFile(new URL('art/'+name+'.webp',import.meta.url));
 assert.equal(content.toString('ascii',8,12),'WEBP');
}
await assert.rejects(read('quick.html'),{code:'ENOENT'});
const root=await read('index.html');
for(const id of ['simulate','labPlay','labPlot','labCSV','labClock','modeNote'])assert(root.includes('id="'+id+'"'));
const purposes=vm.runInNewContext((await read('src/uses-data.js'))+';uses');
assert.deepEqual([...purposes.map(u=>u.id)],['screen','effect','why','compare']);
assert.equal(new Set(purposes.map(u=>u.url)).size,4);
for(const u of purposes){
 for(const k of ['name','level','answer','data','public','verify','source','prior','model','observed','lesson','kgn','transfer','missing','say','check','reason'])assert(u[k]?.trim(),u.id+' '+k);
 assert(u.url.startsWith('https://')&&u.source.length>9);
 assert(u.steps.length===3&&u.steps.every(pair=>pair.length===2&&pair.every(s=>s.trim())));
 assert(u.choices.length===2&&[0,1].includes(u.correct));
 assert(!u.simulation,'Every case should link to its own worksheet');
}
for(const id of ['useGrid','caseView','talk','uState','usePrint'])assert(root.includes('id="'+id+'"'));
assert(!/kgnChoices|kgnAnswer|KGN 练习|id="example"/.test(root),'Home exercise has been retired');
for(const built of [root,archive]){
 const header=built.match(/<header class="bar"[^>]*>[\s\S]*?<\/header>/)?.[0];
 assert(header&&header.includes('id="swapStudy"'),'Main navigation');
 assert(!/id="discuss"|组会演示|下载讲义|four-uses\.pdf|#seminar/.test(header),'Removed header links');
 assert(built.includes('#simulate/effect/results')&&built.includes('href="#simulate"'));
}
for(const old of ['#path','#talk','#practice','#library','#gear','#models','roadmap.pdf','brief.pdf','guide.html','methods.html','quick.html']){
 assert(!root.includes('href="'+old+'"'),'retired entry '+old);
}
assert(!/七步课程|帮我选路线|id="topics"|id="resources"|id="hamburger"|quick\.html/.test(root));
for(const name of ['four-uses','brief','roadmap']){
 const buf=await fs.readFile(new URL(name+'.pdf',import.meta.url));
 assert.equal(buf.toString('ascii',0,5),'%PDF-');
}
console.log('四种用途、原文、交互题和讲义检查通过。');
const sandbox={uses:purposes,sym:key=>key};
const {d,labSplit,labScreen,labImmune,labGrid,labAnswers,labOrder,labHits,labError}=vm.runInNewContext(
 (await read('src/atlas.js'))+(await read('src/lab-models.js'))+
 ';({d:atlasData,labSplit,labScreen,labImmune,labGrid,labAnswers,labOrder,labHits,labError})',sandbox);
const {leads,rankedReadout,rxScreen,rxImmune,rxFish,rxCompare,rxGoogle,displayMetric,createViewer,specimenLabel,specimenRange,geneComparison,geneSite,cpSummary,cpGeneKeys,comparisonCuts,geneTable}=vm.runInNewContext(
 (await read('src/lab-ui.js'))+(await read('src/viewer.js'))+(await read('src/specimen.js'))+
 (await read('src/comparison.js'))+(await read('src/comparison-plot.js'))+';({leads:labGemData,rankedReadout,rxScreen,rxImmune,rxFish,rxCompare,rxGoogle,displayMetric,createViewer,specimenLabel,specimenRange,geneComparison,geneSite,cpSummary,cpGeneKeys,comparisonCuts,geneTable})',sandbox);
for(const id of ['particleField','motionToggle','chapters','useGrid'])assert(root.includes('id="'+id+'"'));
function verifyRankings(rows,n,genes){
 const snapshot=JSON.stringify(rows);
 const html=rankedReadout(rows,n,genes);
 assert(!/NaN|undefined|Infinity/.test(html));
 assert(html.includes('id="trueRanks" hidden'));
 const sorted=key=>Array.from(rows).sort((a,b)=>(genes?-1:1)*(a[key]-b[key])||a.j-b.j).slice(0,n);
 const p=sorted('p'),v=sorted('v');
 const displayed=[...html.matchAll(/data-record="(\d+)"/g)].map(m=>Number(m[1]));
 assert.deepEqual(displayed,[...p,...v].map(r=>r.j));
 const targets=[...html.matchAll(/data-locate="(\d+)"/g)].map(m=>Number(m[1]));
 assert.deepEqual(targets,displayed,'Each ranked row must select the corresponding item in the cell view');
 const numbers=[...p,...v].flatMap(r=>[r.p,r.v]);
 const range=Math.max(0,...numbers)-Math.min(0,...numbers)||1;
 const lengths=[...html.matchAll(/;width:([\d.e+-]+)%;background:/g)].map(m=>Number(m[1]));
 assert.equal(lengths.length,4*n);
 lengths.forEach((size,j)=>approx(size,Math.abs(numbers[j])/range*100));
 assert.equal(snapshot,JSON.stringify(rows),'Switching lists must not change the sample or score');
}
assert.deepEqual(Array.from(leads,r=>r[0]),[1,2,3,7,8]);
assert.equal(leads.filter(r=>r[4]==='未见明显升高').length,2);
assert(root.includes('#simulate/cellgemma'));
assert.equal(d.screen.lines.length,60);assert.equal(d.screen.agents.length,50);
assert(!/估算未测指标|讲给老师听|揭晓示例答案|示例数据和核对值均为虚构/.test(root));
for(const key of ['screen','effect','why','compare'])assert(root.includes('id:"'+key+'"'));
for(const part of [0,1]){
 let wins=0,first=0,base=0;
 for(const [i,name] of d.screen.lines.entries()){
  const ds=d.screen,split=labSplit(ds,i,part);
  assert.equal(split.reference.length,59);assert.equal(split.hidden.length,25);
  assert(!split.hidden.some(j=>split.seen.includes(j)));
  const p=labScreen(ds,i,part);
  const masked=structuredClone(ds);
  for(const j of split.hidden)masked.growth[i][j]=NaN;
  assert.equal(JSON.stringify(labScreen(masked,i,part)),JSON.stringify(p));
  assert(p.every(v=>Number.isFinite(v.p)&&Number.isFinite(v.base)));
  const r=labAnswers(p,ds.growth[i]),best=labOrder(r,'v')[0];
  verifyRankings(r,3,false);
  first+=Number(best.j===r[0].j);base+=Number(best.j===labOrder(r,'base')[0].j);wins+=Number(labError(r)<labError(r,'base'));
  if(name==='HT29'&&!part){
   assert.equal(r[0].label,'Arsenic trioxide');approx(r[0].p,68.3125337804);approx(r[0].v,41.436);
   assert.equal(labHits(r,3),2);
  }
 }
 assert.deepEqual([wins,first,base],part?[43,26,28]:[39,32,29]);
}
assert.equal(d.immune.counts.flat().reduce((x,y)=>x+y,0),23981);
assert.equal(d.immune.markers.length,150);
for(const [i] of d.immune.names.entries())for(const k of [1,3,5]){
 const masked=structuredClone(d.immune);masked.delta[i].fill(NaN);
 const guess=labImmune(masked,i,k);
 assert.equal(guess.length,50);assert(guess.every(r=>Number.isFinite(r.p)));
 const values=labAnswers(guess,d.immune.delta[i]);
 verifyRankings(values,5,true);
 if(i===4&&k===3){
  assert.equal(guess[0].label,'ISG15');assert.equal(labOrder(values,'v',true)[0].label,'CXCL10');assert.equal(labHits(values,5,false),3);
 }
}
for(const stage of [0,1,2]){
 for(const result of [rxScreen({line:2,part:1,stage}),rxImmune({line:4,k:3,stage})]){
  assert.equal(result.panel.includes('id="trueRanks"'),stage===2,'Ranking by measured values requires reveal');
  if(stage<2)assert.equal(result.csv.length,0);
  const links=[...result.panel.matchAll(/data-locate="(\d+)"/g)].map(m=>Number(m[1]));
  const items=Array.from(result.scene.rows??[],row=>row.j);
  if(stage){
   assert.deepEqual(links.slice(-items.length),items,'Each table row must locate the matching item, including item 0');
   assert(links.every(id=>items.includes(id)));
  }else assert.equal(links.length,0,'Do not link the training examples to held-out results');
 }
}
console.log('138 组预测与实测排名、共同坐标范围和揭晓时机核对通过。');
assert(d.fish.every(trial=>trial.flat().every(v=>0<v&&v<1)));
assert(d.fish.slice(0,2).every(row=>row[2][1]>row[2][0]&&row[1][1]<row[1][0]));
assert(d.fish[2][0][1]>d.fish[2][0][0]&&d.fish[2][1][1]<d.fish[2][1][0]);
assert.equal(d.combo.length,5);
for(const c of d.combo){
 for(const i of d.screen.lines.keys()){
  const pred=labGrid(c,i);assert.equal(pred.length,9);
  assert(pred.every(x=>x.v===undefined&&Number.isFinite(x.base)&&Number.isFinite(x.p)));
  const solved=labAnswers(pred,c.v[i]);assert(Number.isFinite(labError(solved)));
  assert.equal(new Set(solved.map(x=>x.a+','+x.b)).size,9);
 }
}
console.log('120 轮单药留出、18 轮免疫细胞迁移、3 组发育实验、300 张组合矩阵与答案隔离检查通过。');
// Check every selectable endpoint, including the entries outside the top
// lists. The visual renderer never needs the target's held-out answers.
const positions=Array.from({length:50},(_,i)=>geneSite(i));
for(const [j,[x,y]] of positions.entries()){
 assert(Math.hypot(x,y)<=.91);
 for(const [a,b] of positions.slice(j+1))assert(Math.hypot(x-a,y-b)>.17,'Gene positions overlap');
}

// Use an accessor that throws on a premature read. A hidden answer must
// not even affect the gene order, counts, labels or choices before reveal.
let linked=0,invalid=0;
for(const line of d.immune.names.keys())for(const k of [1,3,5]){
 const proposal=rxImmune({line,k,stage:1}).scene;
 const effectResult=rxImmune({line,k,stage:2});
 const truth=effectResult.scene;
 for(const row of proposal.rows)Object.defineProperty(row,'v',{get(){throw Error('used a hidden measurement')}});
 for(const cut of comparisonCuts){
  const before=geneComparison(proposal.rows,cut,false);
  const after=geneComparison(truth.rows,cut);
  const exported=geneTable(effectResult,cut);
  assert.equal(exported.length,51);
  for(const row of exported.slice(1)){
   const gene=truth.rows.find(x=>x.label===row[1]);
   assert.equal(row.length,exported[0].length);
   assert.equal(row.at(-5),cut);
   assert.equal(row.at(-3),gene.v>=cut?'上调':gene.v<=-cut?'下调':'小变化');
   assert.equal(row.at(-2)==='是',after.groups.miss.includes(gene));
   assert.equal(row.at(-1)==='是',after.groups.flip.includes(gene));
  }
  assert(!before.groups.miss.length&&!before.groups.flip.length);
  for(const [view,field] of [[before,'p'],[after,'v']]){
   const {up,down,small}=view.groups;
   assert.equal(new Set([...up,...down,...small]).size,50);
   assert(up.every(x=>x[field]>=cut)&&down.every(x=>x[field]<=-cut)&&small.every(x=>Math.abs(x[field])<cut));
  }
  for(const r of truth.rows){
   const seen=after.marks.get(r.j);
   for(const stage of [before,after]){
    const keys=cpGeneKeys({key:r.j},'all',stage,false);
    const pressed=[...keys.matchAll(/data-view-key="(\d+)"[^>]+aria-pressed="true"/g)];
    assert.deepEqual(pressed.map(m=>Number(m[1])),[r.j],'Selected gene missing from collapsed shortcuts');
    assert.equal((keys.match(/data-view-key=/g)??[]).length,5);
   }
   assert.equal(seen.miss,Math.abs(r.p)<cut&&Math.abs(r.v)>=cut);
   assert.equal(seen.flip,r.v*r.p<0);
   assert.equal(after.groups.miss.includes(r),seen.miss);
   assert.equal(after.groups.flip.includes(r),seen.flip);
   const prediction=cpSummary(proposal,r.j,before);
   const done=cpSummary(truth,r.j,after);
   assert.equal(prediction.name,done.name);
   assert.equal(prediction.items.length,2);
   assert.equal(done.items.length,3);
   assert.deepEqual(prediction.items,done.items.slice(0,2));
   const levels=[r.start,r.start+r.p,r.start+r.v];
   for(const [i,x] of levels.entries()){
    if(x<0){assert.equal(i,1);assert.equal(done.items[i][0],'超出范围');invalid++;continue}
    assert(Math.abs(Number(done.items[i][0])-x)<.00500001);
   }
   linked++;
  }
  if(line===4&&k===3&&cut===1){
   assert.deepEqual(['all','up','down','small','miss','flip'].map(id=>after.groups[id].length),[50,33,4,13,5,1]);
   assert.deepEqual([...after.groups.miss].map(x=>x.label).sort(),['ACTB','CCL3','CCL4','GAPDH','IL1B']);
   assert.equal(after.groups.flip[0].label,'LYZ');
   const il=after.groups.miss[0];
   assert.equal(il.label,'IL1B');assert.equal(il.p.toFixed(2),'-0.88');assert.equal(il.v.toFixed(2),'-2.67');
   assert.equal(before.groups.up.length,31);assert.equal(before.groups.down.length,1);
  }
 }
}
assert(invalid>0&&linked===3600);
console.log('三组联动核对通过，包括 3600 组逐基因读数与分类、预测范围保护、揭晓前隔离。');
let totalReadouts=0;
function testViewer(fn,input,observed,desc){
 const before=fn({...input,stage:0});
 const pending=fn({...input,stage:1});
 const result=fn({...input,stage:2});
 const {scene}=result;
 assert(!before.scene.rows&&!before.scene.p&&!before.scene.obs);
 for(const [stage,test] of [before,pending,result].entries()){
  assert(test.scene.kind);
  if(stage<2){
   assert(!test.csv.length);
   assert(!('obs' in test.scene));
   for(const row of test.scene.rows||test.scene.data||[])assert(!('v' in row));
  }
  const output=createViewer(test,{...input,stage});
  assert(!/NaN|Infinity|undefined/.test(output));
  assert.match(output,/id="vxCanvas"/);
  assert.equal(output.includes('id="vxDose"'),!stage);
  assert.equal(output.includes('id="vxReplay"'),!!stage);
  assert.equal(output.includes('id="vxRetry"'),stage===2);
  assert.equal(output.includes('id="vxInspect"'),Boolean(test.scene.rows));
  const genes=test.scene.kind==='effect',revealed=stage===2;
  if(test.scene.kind==='gem'){
   const located=[...test.panel.matchAll(/data-locate="(\d+)"/g)].map(m=>Number(m[1]));
   assert.deepEqual(located,stage?[0,1,2,3,4]:[]);
   if(stage<2)assert(!test.panel.includes('未见明显升高')&&!test.panel.includes('在 B-CPAP 中升高'));
  }
  assert.equal(output.includes('id="vxPeek"'),stage===1&&!genes&&!!test.scene.rows);
  assert.equal(output.includes('id="cpMeasured"'),revealed);
  assert.equal(output.includes('id="cpStart"'),revealed||(stage===1&&genes));
  assert.equal(output.includes('id="cpUnmask"'),stage===1&&genes);
  assert.equal(output.includes('id="vxDirect"'),!stage&&genes);
  assert.equal(output.includes('data-gene-filter="miss"'),revealed&&genes);
  assert.equal(output.includes('aria-label="预测偏差"'),revealed&&genes);
  assert.equal(output.includes('aria-label="实测变化"'),revealed&&genes);
  assert.equal(output.includes('aria-label="预测变化"'),stage===1&&genes);
  assert.equal((output.match(/id="rxNext"/g)??[]).length,revealed?0:1);
  if(genes&&stage===1){
   assert.match(output,/<button id="rxNext"[^>]*><span id="cpUnmask">/);
   assert.equal((output.match(/<button[^>]*id="cpUnmask"/g)??[]).length,0);
  }
  if(revealed)assert.equal((output.match(/data-channel="/g)||[]).length,3);
 }
 if(scene.kind==='why'){
  for(const [j,row] of scene.data.entries()){
   approx(before.scene.data[j].base,observed[j][0]*100);
   approx(row.v,observed[j][1]*100);
  }
  assert(!('fate' in before.scene)&&!!pending.scene.fate);
  return;
 }
 if(scene.kind==='gem'){
  assert.equal(scene.obs,observed[4]);approx(scene.p,observed[2]);
  assert.equal(scene.rank,observed[0]);approx(pending.scene.p,observed[2]);return;
 }
 const predicted=labOrder(scene.rows,'p',desc),measured=labOrder(scene.rows,'v',desc);
 assert.equal(scene.rows.length,scene.kind==='effect'?50:scene.kind==='compare'?9:25);
 for(const item of scene.rows){
  const x=displayMetric(pending.scene,1,item.j),y=displayMetric(scene,2,item.j);
  assert(!('actualRank' in x)&&!('v' in x));
  approx(x.p,y.p);approx(y.v,observed[item.j]);
  if(scene.kind==='screen'){
   const desc=specimenLabel(pending.scene,1,item.j);
   assert(desc.includes('预测生长读数 ')&&!desc.includes('undefined'));
   assert(specimenLabel(pending.scene,1,item.j,true).includes('未处理对照'));
  }
  assert.equal(predicted[y.rank-1].j,item.j);
  assert.equal(measured[y.actualRank-1].j,item.j);
  assert.equal(x.rank,y.rank);
  const scale=desc?specimenRange.expression:specimenRange.growth;
  assert(Math.max(Math.abs(y.p),Math.abs(y.v))<=scale,'Outside display range '+item.label);
  totalReadouts++;
 }
}
for(const line of d.screen.lines.keys()){
 for(const part of [0,1])testViewer(rxScreen,{line,part,drug:2+part},d.screen.growth[line],false);
 for(const [pair,c] of d.combo.entries())testViewer(rxCompare,{line,pair,choice:4},c.v[line],false);
}
for(const line of d.immune.names.keys())for(const k of [1,3,5])testViewer(rxImmune,{line,k},d.immune.delta[line],true);
for(const [run,trial] of d.fish.entries())testViewer(rxFish,{run,guess:0},trial);
for(const [choice,item] of leads.entries())testViewer(rxGoogle,{choice},item);
assert.equal(totalReadouts,6600);
console.log(totalReadouts+' 个动画读数与两套排名逐项相符，三组发育对照、五项候选及各阶段答案隔离检查通过。');
const m={};vm.runInNewContext(await read('src/insulin.js'),m);
const {insulinDesign,insulinTrace}=m;
const trace=spec=>insulinTrace(spec.pulses,spec.irs);
const [basal,stim]=insulinDesign('add',100,15).map(trace);
const [hold,twice]=insulinDesign('split',100,10).map(trace);
const [wt,lost]=insulinDesign('ko',100,15).map(trace);
// Independent Radau solution of the authors' equations in M (x21 at minutes 3,10,15,20,30,60).
for(const [points,expected] of [
 [stim,[21.64258067,37.29203830,39.28319281,37.60309679,23.69075160,4.42718145]],
 [hold,[21.64258067,37.29203828,37.06354486,31.48087360,16.27867016,4.21067070]],
 [twice,[21.64258067,34.98396844,30.85937000,37.10249526,31.50899485,4.87940314]],
 [insulinTrace([[0,15,.1]]),[4.48541266,7.75102945,9.29803722,8.97496469,5.76220956,4.02325785]]
]){
 assert.equal(points.length,601);
 for(const [i,t] of [3,10,15,20,30,60].entries())assert(Math.abs(points[t*10].surface-expected[i])<1e-5);
}
for(const p of [...basal,...lost])approx(p.surface,4);
for(let n=0;n<=600;n++){
 approx(wt[n].surface,stim[n].surface);approx(lost[n].receptor,wt[n].receptor);
 approx(lost[n].bound,0);
}
for(const minutes of [5,10,15,20]){
 const [single,split]=insulinDesign('split',10,minutes);
 const exposure=q=>q.pulses.reduce((v,[a,b,d])=>v+(b-a)*d,0);
 assert.equal(exposure(single),minutes*10);
 assert.equal(exposure(split),minutes*10);
}
console.log('通过胰岛素模型和同等输入检验。');
for(const f of pages){
 const html=await read(f);
 for(const [,dest] of html.matchAll(/href="([a-z0-9-]+\.html)(?:#[^"]*)?"/g))assert(pages.includes(dest),dest);
 assert(!/\.sbatch|[A-Za-z]:\\Users|[A-Za-z]:\/Users|[\w.-]+@[\d.]+|\.xlsx|<script src=|fetch\(|XMLHttpRequest|gh[pousr]_[A-Za-z0-9]{20,}/i.test(html));
}
console.log('模型计算与站点文件检查通过。');
