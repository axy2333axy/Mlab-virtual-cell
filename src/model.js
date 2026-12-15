const sum=a=>a.reduce((acc,b)=>acc+b,0);
const mean=a=>sum(a)/a.length;
const dot=(a,b)=>sum(a.map((x,i)=>x*b[i]));
const centered=a=>a.map(x=>x-mean(a));
function correlation(a,b){
 const x=centered(a),y=centered(b);
 const norm=Math.sqrt(dot(x,x)*dot(y,y));
 return norm?dot(x,y)/norm:null;
}
const controls=[62,105,149,187,236,294,333,397],effects=[6,-3,-4,5,2,-5,3,-4];
function profile(mode,scale=1){
 const factors=[-1,0,.25,1];
 const actual=effects.map(y=>scale*y),estimate=actual.map(y=>factors[mode]*y);
 const observed=controls.map((x,i)=>x+actual[i]),predicted=controls.map((x,i)=>x+estimate[i]);
 return {actual,estimate,observed,predicted,r:correlation(observed,predicted),dr:correlation(actual,estimate),hit:actual.filter((x,i)=>Math.sign(x)===Math.sign(estimate[i])).length,mae:mean(actual.map((x,i)=>Math.abs(estimate[i]-x)))};
}
function mix(p){
 const ctrl=(2*20+10*80)/100,treated=(4*p+12*(100-p))/100;
 return {ctrl,treated,pooled:treated-ctrl,paired:mean([4-2,12-10])};
}
function distribution(mode){
 const obs=[0,0,0,0,0,0,0,0,0,1],pred=mode===0?[.1,.1,.1,.1,.1,.1,.1,.1,.1,.1]:mode===1?[0,0,0,0,0,0,0,0,.5,.5]:[...obs];
 return {obs,pred,a:mean(obs),b:mean(pred),active:pred.filter(n=>n>=.75).length*10,w1:mean(obs.map((x,i)=>Math.abs(x-pred[i])))};
}
// 每一行是一对不共用对照孔的合成处理差。每个供体有自己的响应偏置。
function makeRows(){
 const offsets=[-1.8,.8,1.7,-.4,-1.3,1.1,-.7,2.1,-2.1,.5,-.3,.4];
 return offsets.flatMap((o,j)=>[1,2,3,4,5].flatMap(d=>[1,2,3].map(k=>({
  j,d,k,value:Number((.4+.82*d-.46*Math.max(0,d-3)+o+(Math.sin(j*37+d*15+k*4.33)*.15)).toFixed(3))
 }))));
}
const rows=makeRows();
function splitRule(s,row){
 return s===0?row.k===3:s===1?row.j>=8:s===2?row.d===3:row.d===5;
}
function linSolve(M,Y){
 const A=M.map((row,i)=>[...row,Y[i]]),n=Y.length;
 for(let j=0;j<n;j++){
  let p=j;for(let i=j+1;i<n;i++)if(Math.abs(A[i][j])>Math.abs(A[p][j]))p=i;
  [A[p],A[j]]=[A[j],A[p]];
  const a=A[j][j];if(Math.abs(a)<1e-12)throw Error('singular');
  A[j]=A[j].map(v=>v/a);
  for(let i=0;i<n;i++)if(i!==j){const f=A[i][j];A[i]=A[i].map((v,k)=>v-f*A[j][k])}
 }
 return A.map(r=>r[n]);
}
function ridge(train,useIds,lambda){
 const ids=Array.from(new Set(train.map(r=>r.j))),mu=mean(train.map(r=>r.d));
 const encode=r=>[1,r.d-mu,...(useIds?ids.map(id=>Number(id===r.j)):[])];
 const X=train.map(encode),Y=train.map(r=>r.value),columns=X[0].map((_,i)=>X.map(r=>r[i]));
 const M=columns.map((col,i)=>columns.map((other,k)=>dot(col,other)+(i===k&&i>0?lambda:0)));
 const beta=linSolve(M,columns.map(c=>dot(c,Y)));
 return row=>dot(beta,encode(row));
}
function validate(split,reg){
 const train=rows.filter(r=>!splitRule(split,r)),test=rows.filter(r=>splitRule(split,r));
 const ref=mean(train.map(r=>r.value)),models=[()=>ref,ridge(train,false,reg),ridge(train,true,reg)];
 const errors=models.map(fn=>mean(test.map(r=>Math.abs(fn(r)-r.value))));
 const seen=new Set(train.map(r=>r.j));
 return {train,test,errors,repeat:new Set(test.filter(r=>seen.has(r.j)).map(r=>r.j)).size,numTest:new Set(test.map(r=>r.j)).size,models};
}
const targets=['A','B','C','D','E'];
const edges=[[0,1,.8],[0,2,-.6],[0,3,.2],[1,3,.5],[2,3,.7],[1,4,-.4],[2,4,.6]];
function propagate(k,weak=1){
 const calc=ko=>{
  let v=[1,0,0,0,0];
  for(let [from,to,w] of edges)if(from!==ko)v[to]+=v[from]*w*(from===2&&to===3?weak:1);
  return v;
 };
 const original=calc(-1),cut=calc(k);
 return targets.map((name,i)=>({name,ori:original[i],after:cut[i],change:cut[i]-original[i]}));
}
function flux(uptake,measurement){
 const [low,high]=[[0,7],[2,3],[9,10]][measurement];
 const hi=Math.min(high,7,uptake);
 if(low>hi)return null;
 const opt=Math.min(6+hi,uptake);
 const bmin=Math.max(low,opt-6),bmax=Math.min(hi,opt);
 return {opt,bmin,bmax,amin:opt-bmax,amax:opt-bmin};
}
function combine(a,b,h){
 const aloneA=2*a,aloneB=-b,naive=aloneA+aloneB;
 const observed=naive+h*a*b;
 return {aloneA,aloneB,naive,observed,residual:observed-naive};
}
