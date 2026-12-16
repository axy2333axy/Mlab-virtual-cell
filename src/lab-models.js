// Functions that fit the two teaching models never receive hidden target responses.
function labMean(xs){return xs.reduce((s,v)=>s+v,0)/xs.length}
function labError(rows,key='p'){return labMean(rows.map(r=>Math.abs(r[key]-r.v)))}
function labOrder(rows,key='p',desc=false){
 return [...rows].sort((a,b)=>(desc?-1:1)*(a[key]-b[key])||a.j-b.j)
}
function labSplit(data,line,part){
 const seen=[],hidden=[];
 data.agents.forEach((_,j)=>(j%2===part?hidden:seen).push(j));
 const get=(row,idx)=>idx.map(j=>row[j]);
 return {seen,hidden,reference:data.growth.flatMap((r,i)=>i===line?[]:[{x:get(r,seen),y:get(r,hidden)}]),
         input:get(data.growth[line],seen)}
}
// Solve (X'X + 10I)w = x. Apply Xw to the 25 centered response vectors.
function labFit({reference,input}){
 const n=reference.length,d=input.length;
 const avg=input.map((_,i)=>labMean(reference.map(r=>r.x[i])));
 const scale=avg.map((u,i)=>Math.sqrt(labMean(reference.map(r=>(r.x[i]-u)**2)))||1);
 const z=x=>x.map((v,i)=>(v-avg[i])/scale[i]);
 const X=reference.map(r=>z(r.x)),test=z(input);
 const M=test.map((val,i)=>[...test.map((_,j)=>X.reduce((s,r)=>s+r[i]*r[j],0)+(i===j?10:0)),val]);
 for(let i=0;i<d;i++){
  const a=M[i],diag=a[i];
  for(let k=i;k<=d;k++)a[k]/=diag;
  for(let j=0;j<d;j++)if(i!==j){
   const b=M[j],q=b[i];for(let k=i;k<=d;k++)b[k]-=q*a[k];
  }
 }
 const weights=X.map(r=>1/n+r.reduce((s,v,j)=>s+v*M[j][d],0));
 return reference[0].y.map((_,i)=>({p:reference.reduce((s,r,j)=>s+r.y[i]*weights[j],0),
                                  base:labMean(reference.map(r=>r.y[i]))}));
}
function labScreen(d,line,part){
 const split=labSplit(d,line,part);
 const fit=labFit(split);
 return labOrder(split.hidden.map((j,i)=>({j,label:d.agents[j],dose:d.dose[j],...fit[i]})));
}
function labNeighbours(features,line,n){
 return features.flatMap((v,i)=>i===line?[]:[{i,dist:Math.sqrt(v.reduce((s,x,j)=>s+(x-features[line][j])**2,0))}])
 .sort((a,b)=>a.dist-b.dist).slice(0,n);
}
function labTransfer(reference){
 const w=reference.map(r=>1/Math.max(r.dist,1e-9)),W=w.reduce((s,v)=>s+v,0);
 return reference[0].response.map((_,j)=>reference.reduce((s,r,i)=>s+w[i]*r.response[j],0)/W);
}
function labImmune(d,line,n){
 const other=labNeighbours(d.features,line,n);
 const fit=labTransfer(other.map(r=>({...r,response:d.delta[r.i]})));
 return labOrder(d.genes.map((label,j)=>({j,label,p:fit[j],base:0,start:d.start[line][j]})),'p',true);
}
function labGrid(c,line){
 return c.p[line].map((p,j)=>({j,p,a:c.a[Math.floor(j/3)],b:c.b[j%3],x:c.sa[line][Math.floor(j/3)],
                       y:c.sb[line][j%3],base:Math.min(c.sa[line][Math.floor(j/3)],c.sb[line][j%3])}));
}
function labAnswers(rows,values){return rows.map(r=>({...r,v:values[r.j]}))}
function labHits(rows,n,down=true){
 const truth=new Set(labOrder(rows,'v',!down).slice(0,n).map(r=>r.j));
 return labOrder(rows,'p',!down).slice(0,n).filter(r=>truth.has(r.j)).length;
}
