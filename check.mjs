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
assert.deepEqual([...purposes.map(u=>u.id)],['screen','estimate','why','compare']);
assert.equal(new Set(purposes.map(u=>u.url)).size,4);
for(const u of purposes){
 for(const k of ['name','level','answer','data','public','verify','source','prior','model','observed','lesson','kgn','transfer','missing','say','check','reason'])assert(u[k]?.trim(),u.id+' '+k);
 assert(u.url.startsWith('https://')&&u.source.includes('图'));
 assert(u.steps.length===3&&u.steps.every(pair=>pair.length===2&&pair.every(s=>s.trim())));
 assert(u.choices.length===2&&[0,1].includes(u.correct));
 if(u.simulation)assert(/^#simulate(\/(ko|split))?$/.test(u.simulation[0]));
}
for(const id of ['useGrid','caseView','talk','kgnChoices','usePrint'])assert(root.includes('id="'+id+'"'));
assert(root.includes('href="#seminar"')&&root.includes('href="#simulate"'));
for(const old of ['#path','#talk','#practice','#library','#gear','#models','roadmap.pdf','brief.pdf','guide.html','methods.html','quick.html']){
 assert(!root.includes('href="'+old+'"'),'retired entry '+old);
}
assert(!/七步课程|帮我选路线|id="topics"|id="resources"|id="hamburger"|quick\.html/.test(root));
for(const name of ['four-uses','brief','roadmap']){
 const buf=await fs.readFile(new URL(name+'.pdf',import.meta.url));
 assert.equal(buf.toString('ascii',0,5),'%PDF-');
}
console.log('四种用途、原文、交互题和讲义检查通过。');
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
