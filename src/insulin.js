// Sedaghat, Sherman & Quon (2002), doi:10.1152/ajpendo.00571.2001.
// Independent implementation of the no-feedback equations and defaults in
// https://artielbm.github.io/Models/Insulin/ (nofeedback.ode, figures 6 & 7).
// Time in minutes. The extracellular input uses nM. Internally x2..x12
// use pM instead of M, x13..x21 retain the authors' percentage scale.
// As in the original, x21 is NOT renormalized to x20 + x21 at each time.
function insulinTrace(pulses,irsFraction=1,substeps=100){
 if(![0,1].includes(irsFraction)||![100,200].includes(substeps))throw RangeError('model input');
 const x=new Float64Array(22),temp=x.slice(),k=[x.slice(),x.slice(),x.slice(),x.slice()];
 x[2]=0.9;x[6]=0.1;x[9]=irsFraction;x[11]=0.1;
 x[13]=.31;x[14]=99.4;x[15]=.29;x[16]=100;x[18]=100;x[20]=96;x[21]=4;
 const km9=94/3.1*1.39, basal=.31/99.4*km9,km7=2.5/7.45*4.16;
 const k8=.005/(.745*.095)*10,km5=1.66667e-18,km14=.001155;
 function slope(s,y,binding){
  // Surface receptors, internalization, recycling. PTP = PTEN = SHIP = 1.
  const first=binding*s[2]-.2*s[3],second=binding*s[5]-20*s[4];
  const active=2500*s[3],back=.2*s[5],unbound=.003*(s[2]/9-s[6]);
  const two=.0021*s[4]-.00021*s[7],one=.0021*s[5]-.00021*s[8];
  const source=(s[6]+s[7]+s[8]>.1?10:60)*km5*1e12;
  y[2]=back-first-unbound;
  y[3]=first-active;
  y[4]=second-two;
  y[5]=active-second-back-one;
  y[6]=source-km5*s[6]+.461*(s[7]+s[8])+unbound;
  y[7]=two-.461*s[7];y[8]=one-.461*s[8];
  // IRS-1 and PI3K. The extension for IRS1 loss only changes x9(0).
  const relay=4.16*s[9]*(s[4]+s[5])/.897-km7*s[10];
  const complex=k8*s[10]*s[11]-10*s[12];
  y[9]=-relay;y[10]=relay-complex;y[11]=-complex;y[12]=complex;
  const pi=(1.39-basal)*s[12]/.005+basal;
  y[14]=km9*s[13]-pi*s[14];
  y[15]=2.77*(s[13]-3.1/2.9*s[15]);
  y[13]=-y[14]-y[15];
  const kinase=.693*(s[13]-.31)/2.79;
  y[17]=kinase*s[16]-6.93*s[17];y[16]=-y[17];
  y[19]=kinase*s[18]-6.93*s[19];y[18]=-y[19];
  const effect=Math.min((.2*s[17]+.8*s[19])*11/100,1);
  const exit=.167*(4/96+(40/60-4/96)*effect);
  y[21]=exit*s[20]-.167*s[21];
  y[20]=-y[21]+km14*(96-s[20]);
 }
 const dt=.1/substeps,history=[];
 // Classical RK4. All pulse edges fall on the sampling grid. Each step
 // stays on one side of the edge, including the last RK stage.
 for(let tick=0;tick<=600;tick++){
  const pulse=pulses.find(([a,b])=>tick>=10*a&&tick<10*b);
  const dose=pulse?pulse[2]:0;
  history.push({t:tick/10,dose,surface:x[21],inside:x[20],receptor:x[4]+x[5],irs:x[10],bound:x[12]});
  if(tick===600)break;
  const binding=.06*dose;
  for(let n=0;n<substeps;n++){
   slope(x,k[0],binding);
   for(let p=1;p<=3;p++){
    const h=p===3?dt:.5*dt;
    for(let j=2;j<=21;j++)temp[j]=x[j]+h*k[p-1][j];
    slope(temp,k[p],binding);
   }
   for(let j=2;j<=21;j++)x[j]+=dt*(k[0][j]+2*k[1][j]+2*k[2][j]+k[3][j])/6;
  }
 }
 return history;
}
function insulinDesign(mode,dose,minutes){
 if(!['add','split','ko'].includes(mode)||![.1,1,10,100].includes(dose)||![5,10,15,20].includes(minutes))throw RangeError('unknown setting');
 const once=[[0,minutes,dose]],half=minutes/2;
 const twice=[[0,half,dose],[half+10,minutes+10,dose]];
 return [
  {name:mode==='add'?'不加胰岛素':mode==='split'?'连续加一次':'保留 IRS-1',pulses:mode==='add'?[]:once,irs:1},
  {name:mode==='ko'?'去掉 IRS-1':mode==='split'?'分两次加':'加入胰岛素',pulses:mode==='split'?twice:once,irs:mode==='ko'?0:1}
 ];
}
