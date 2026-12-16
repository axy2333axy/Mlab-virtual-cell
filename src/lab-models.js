// Four deliberately simple classroom models. No experimental measurements or trained weights.
// Keep unmeasured values separate from measured zero, including during edits.
function labExample(name){
 switch(name){
  case 'screen':return {goal:1,A:1,D:-1,F:0,relay:1,focus:'A'};
  case 'estimate':return {pairs:[[20,26],[40,55],[60,72],[80,104],[100,117]],target:70,actual:null};
  case 'why':return {base:100,treated:150,before:10,after:null};
  case 'compare':return {base:100,a:125,d:115,rule:'add',actual:null};
  default:throw RangeError('Unknown classroom exercise');
 }
}
function labNumber(raw,label,positive=false){
 const x=Number(raw);
 if(raw===null||raw===undefined||String(raw).trim()===''||!Number.isFinite(x))throw RangeError('请填好「'+label+'」。空白和 0 的意思不同。');
 if(x<0||x>100000||(positive&&x<.1))throw RangeError('「'+label+'」在演示中可填 '+(positive?'0.1':'0')+' 到 100000。');
 return x;
}
function labDirections(s){
 // 0 means unknown here, not 'no effect'. F acts directly on C.
 if(![1,-1].includes(s.goal)||![s.A,s.D,s.F,s.relay].every(x=>[-1,0,1].includes(x)))throw RangeError('请选择作用方向。');
 const paths=['A','D','F'].map(key=>{
  const direct=key==='F',edge=s[key],effect=direct?edge:edge*s.relay||0;
  const gap=!edge?key+' 对 '+(direct?'C':'B'):!direct&&!s.relay?'B 对 C':'';
  return {key,direct,edge,effect,gap,rank:!effect?'unknown':effect===s.goal?'match':'reverse'};
 });
 const group=k=>paths.filter(p=>p.rank===k).map(p=>p.key);
 return {paths,match:group('match'),unknown:group('unknown'),reverse:group('reverse')};
}
function labEstimate(s){
 const pairs=s.pairs.map(([a,b],i)=>[labNumber(a,'第 '+(i+1)+' 批活性'),labNumber(b,'第 '+(i+1)+' 批雌二醇')]).sort((a,b)=>a[0]-b[0]);
 if(pairs.length<2)throw RangeError('至少需要两批不同活性的配对数据。');
 if(pairs.some((p,i)=>i&&pairs[i-1][0]===p[0]))throw RangeError('有两批活性相同。这个练习需要不同的活性值，才能找出两侧参照。');
 const x=labNumber(s.target,'新一批的活性');
 const actual=s.actual===null?null:labNumber(s.actual,'核对值');
 const next=pairs.findIndex(p=>p[0]>=x);
 let estimate=null,near=[];
 if(next>=0&&pairs[next][0]===x){
  near=[pairs[next]];estimate=pairs[next][1];
 }else if(next>0){
  near=pairs.slice(next-1,next+1);
  const [lo,hi]=near;
  estimate=lo[1]+(hi[1]-lo[1])*(x-lo[0])/(hi[0]-lo[0]);
 }
 return {pairs,x,near,estimate,actual,error:estimate===null||actual===null?null:Math.abs(estimate-actual)};
}
function labExplain(s){
 // Equal observation time. Amounts are net accumulated pg, counts are time-averaged in 10^4 cells.
 const b=labNumber(s.base,'对照组总量',true),t=labNumber(s.treated,'处理组总量');
 const n=labNumber(s.before,'对照组活细胞数',true);
 const m=s.after===null?null:labNumber(s.after,'处理组活细胞数',true);
 const predictedCount=n*t/b,perBase=b/n,perTreated=m===null?null:t/m;
 const expected=m===null?null:perBase*m;
 const perChange=m===null?null:100*(perTreated/perBase-1);
 return {b,t,n,m,predictedCount,perBase,perTreated,expected,perChange,totalChange:100*(t/b-1)};
}
function labCompare(s){
 const b=labNumber(s.base,'对照组',true),a=labNumber(s.a,'只加 A'),d=labNumber(s.d,'只加 D');
 const actual=s.actual===null?null:labNumber(s.actual,'合用核对值');
 if(!['add','multiply'].includes(s.rule))throw RangeError('请选择计算假设。');
 const add=a+d-b,multiply=a*d/b;
 const raw=s.rule==='add'?add:multiply;
 // A negative 'concentration' invalidates that model here. Never silently cut it off at zero.
 const prediction=raw < -1e-9?null:Math.max(0,raw);
 return {b,a,d,add,multiply,prediction,actual,delta:prediction===null||actual===null?null:actual-prediction};
}
const labModels={screen:labDirections,estimate:labEstimate,why:labExplain,compare:labCompare};
