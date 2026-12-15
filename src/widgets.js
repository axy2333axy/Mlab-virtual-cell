const num=(v,d=2)=>v===null?'无定义':String(Number(v.toFixed(d)));
const signed=(v,d=2)=>(v>1e-7?'+':'')+num(v,d).replace('-','−');
const span=(a,b)=>a===b?String(a):a+'–'+b;
const colors=['#3c59d7','#ee8a31','#0b917e'];
function cards(data){
 return '<div class="stats">'+data.map(([k,v,tag])=>'<div class="'+(tag||'')+'"><small>'+k+'</small><strong>'+v+'</strong></div>').join('')+'</div>';
}
function table(head,body){
 return '<div class="tablebox"><table><thead><tr>'+head.map(t=>'<th scope="col">'+t+'</th>').join('')+'</tr></thead><tbody>'+body.map(row=>'<tr>'+row.map((c,k)=>k?'<td>'+c+'</td>':'<th scope="row">'+c+'</th>').join('')+'</tr>').join('')+'</tbody></table></div>';
}
const note=str=>'<p class="note">'+str+'</p>';
const verdict=str=>'<div class="verdict"><span class="spark">✦</span><div>'+str+'</div></div>';
const pairs=data=>'<dl>'+data.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join('')+'</dl>';
const linkline=keys=>'<div class="refs">'+keys.map(k=>'<a target="_blank" rel="noopener noreferrer" href="'+papers[k][1]+'">'+papers[k][0]+'</a>').join('')+'</div>';
function profilePlot(a,b,delta){
 const top=delta?8:420,bottom=delta?-8:0,x=i=>54+(i+.5)*78,y=v=>22+186*(top-v)/(top-bottom);
 const ticks=delta?[-8,-4,0,4,8]:[0,100,200,300,400];
 let s='<svg class="chart" viewBox="0 0 700 252" role="img" aria-label="'+(delta?'基因变化量':'基因处理后读数')+'，蓝色是观测，橙色是预测。具体数值见下方数据表。">';
 for(const v of ticks)s+='<line x1="46" x2="684" y1="'+y(v)+'" y2="'+y(v)+'" stroke="'+(v===0?'#8b9cba':'#e3eaf4')+'" stroke-width="'+(v===0?1.6:1)+'"/><text x="35" y="'+(y(v)+5)+'" text-anchor="end">'+v+'</text>';
 for(let i=0;i<8;i++){
  for(let [v,c] of [[a[i],0],[b[i],1]]){
   const h=Math.abs(y(v)-y(0)),l=x(i)+(c?2:-22);
   s+='<rect rx="3" fill="'+colors[c]+'" x="'+l+'" y="'+Math.min(y(0),y(v))+'" width="20" height="'+Math.max(h,1.5)+'"><title>G'+(i+1)+(c?' 预测 ':' 观测 ')+v+'</title></rect>';
  }
  s+='<text x="'+x(i)+'" y="234" text-anchor="middle">G'+(i+1)+'</text>';
 }
 return '<div class="legend"><b>'+(delta?'变化量':'处理后读数')+' · 教学分</b><i></i>观测<i class="peach"></i>预测</div>'+s+'</svg>';
}
function compare([view,mode]){
 const r=profile(mode);
 return cards([['处理后相关 r',num(r.r,4)],['变化相关 r',num(r.dr,3)],['方向命中',r.hit+' / 8',r.hit?'ok':'hot'],['平均绝对误差',num(r.mae,2)]])+
 profilePlot(view?r.actual:r.observed,view?r.estimate:r.predicted,view)+
 verdict(['处理后的相关为 <b>'+num(r.r,4)+'</b>，8 个方向却全部相反。'+(view?'减掉对照后，橙柱正好翻到零线另一侧。':'这是原有表达差异掩盖了处理效果。'),'预测变化全是零，缺少变异，所以变化相关无定义。不要把无定义强行填成 0。','变化相关等于 1，方向也都对，但预测幅度缩小了 75%。','这是人为放入的全对答案，方便检查评分程序。真实实验中的重复测量也会有波动。'][mode])+
 '<details><summary>展开 8 个基因的逐项读数</summary>'+table(['基因','对照','处理','预测','实测变化','预测变化'],controls.map((c,i)=>['G'+(i+1),c,r.observed[i],r.predicted[i],signed(r.actual[i]),signed(r.estimate[i])]))+'</details>';
}
function mixture(_,s){
 const p=s[0],m=mix(p);
 const bar=(label,n)=>'<div class="mixline"><span>'+label+'</span><div><i style="width:'+n+'%">'+n+'</i><i style="width:'+(100-n)+'%">'+(100-n)+'</i></div></div>';
 return cards([['对照混合均值',num(m.ctrl)],['处理混合均值',num(m.treated)],['混合后变化',signed(m.pooled),m.pooled<0?'hot':''],['供体等权变化','+2','ok']])+
 '<div class="legend"><b>每组抽到的 100 个细胞</b><i></i>供体 A<i class="peach"></i>供体 B</div>'+bar('对照',20)+bar('处理',p)+
 table(['供体','对照细胞数','处理细胞数','对照均值','处理均值','组内变化'],[['A',20,p,2,4,'+2'],['B',80,100-p,10,12,'+2']])+
 verdict('处理混合均值 = (4 × '+p+' + 12 × '+(100-p)+') ÷ 100 = <b>'+num(m.treated)+'</b>。'+(m.pooled<0?'低表达来源 A 的比例增加，混在一起看，方向反过来了。':p===20?'两组来源比例相同，本题两个估计重合。':'每个供体内仍然是 +2，混合结果受来源比例影响。'));
}
function population([m]){
 const d=distribution(m);
 const bands=(l,data)=>'<div class="pop"><b>'+l+'</b><div>'+data.map(v=>'<span class="orb o'+Math.round(v*10)+'">'+v+'</span>').join('')+'</div></div>';
 return cards([['观测均值',num(d.a)],['预测均值',num(d.b)],['预测强反应占比',d.active+'%',d.active?'ok':'hot'],['分布距离 W₁',num(d.w1)]])+
 bands('实测',d.obs)+bands('预测',d.pred)+note('每个圆代表一个细胞，圆内是读数。实测强反应占比为 1 / 10。')+
 verdict('平均值的误差都是 0。'+(m===2?'本例的预测分布也完全重合，但没有验证每个细胞的转变过程。':'强反应占比却低估了 10 个百分点，预测漏掉了这一小群。'));
}
function regression([s,r]){
 const lambda=[.1,1,20,100][r],v=validate(s,lambda);
 const bars=['只用训练均值','按剂量预测','剂量和供体编号'].map((name,i)=>'<div class="hbar"><span>'+name+'</span><div><i style="background:'+colors[i]+';width:'+v.errors[i]/1.9*100+'%"></i></div><strong>'+v.errors[i].toFixed(3)+'</strong></div>').join('');
 const matrix=Array.from({length:12},(_,j)=>'<div><small>'+(j+1)+'</small>'+[1,2,3,4,5].map(d=>'<span>'+[1,2,3].map(k=>'<i class="'+(splitRule(s,{j,d,k})?'test':'')+'"></i>').join('')+'</span>').join('')+'</div>').join('');
 return cards([['训练孔对',v.train.length],['测试孔对',v.test.length],['测试供体中已见过',v.repeat+' / '+v.numTest],['惩罚强度 λ',lambda]])+
 '<div class="legend"><b>测试集平均绝对误差 · 越小越好</b></div>'+bars+
 verdict(['同一供体同时出现在训练和测试中。模型能记住该供体一贯偏高还是偏低。','4 位测试供体全是新来源。模型不能提前知道他们的偏移量，加入编号的优势在本题消失了。','剂量 3 被完整留出，剂量 2 和 4 都有记录。考的是相邻剂量之间的预测。','从较低剂量推到最高剂量，直线可能错过真实的弯曲。此时仍然用的是旧供体。'][s])+
 '<details><summary>查看拆分图与逐条预测</summary><div class="legend"><b>供体 1–12，每行从左到右为剂量 1–5</b><i></i>训练<i class="peach"></i>测试</div><div class="matrix">'+matrix+'</div>'+
 table(['供体','剂量','孔对','已知差值','均值法','剂量','剂量和供体'],v.test.slice(0,6).map(row=>[row.j+1,row.d,row.k,row.value,...v.models.map(f=>num(f(row),3))]))+note('表中展示前 6 条测试记录。每个小格对应 1 对孔。')+'</details>'+
 '<button id="csv" class="linkbtn">下载全部 180 条记录、分组和测试预测（CSV）</button>';
}
function giveCSV(cfg){
 const s=cfg[0],v=validate(s,[.1,1,20,100][cfg[1]]);
 const lines=rows.map(row=>{const test=splitRule(s,row);return [row.j+1,row.d,row.k,row.value,cfg[0]+1,[.1,1,20,100][cfg[1]],test?'test':'train',...v.models.map(f=>test?f(row).toFixed(6):'')].join(',')});
 saveFile('synthetic-split-'+(s+1)+'.csv','text/csv','donor,dose,pair,synthetic_delta,scenario_id,ridge_lambda,split,mean_pred,dose_pred,donor_pred\n'+lines.join('\n'));
}
function combination([h],[a,b]){
 const z=combine(a,b,h-1);
 return cards([['仅 A 的变化',signed(z.aloneA)],['仅 B 的变化',signed(z.aloneB)],['简单相加',signed(z.naive)],['组合观测',signed(z.observed)]])+
 '<div class="equation"><span>交互残差</span><b>'+num(z.observed)+' − ('+num(z.naive)+') = <em>'+signed(z.residual)+'</em></b></div>'+
 verdict(!a||!b?'此时 a × b 为零。无论交互项怎么选，单独的观测都一样。':z.residual===0?'在当前模拟规则下，简单相加恰好成立。':'简单相加漏掉了 '+Math.abs(z.residual)+' 分。仅凭单独处理的记录，连这个偏差朝哪个方向都分不出来。');
}

function network([k,w]){
 const weak=[1,.5,0][w],data=propagate(k,weak),loc=[[53,125],[294,48],[294,202],[592,48],[592,202]];
 let links='<svg class="chart graph" viewBox="0 0 650 252" role="img" aria-label="五节点教学网络，权重和传播后的值见下方数据"><defs><marker id="end" viewBox="0 0 10 10" markerWidth="6" markerHeight="6" refX="9" refY="5" orient="auto"><path d="M0 0L10 5 0 10Z" fill="#6675ac"/></marker></defs>';
 for(const [i,j,base] of edges){
   const v=i===2&&j===3?base*weak:base;
   const [x,y]=loc[i],[xx,yy]=loc[j],off=i===k||v===0,L=Math.hypot(xx-x,yy-y),t=i===0&&j===3?.35:(i===2&&j===3?.7:.29);
   const curve=i===0&&j===3;
   const d=curve?'M53 98Q345 -67 571 29':'M'+x+' '+y+'L'+(xx-29*(xx-x)/L)+' '+(yy-29*(yy-y)/L);
   const cx=curve?320:x+t*(xx-x),cy=curve?12:y+t*(yy-y);
   links+='<path d="'+d+'" fill="none" stroke="'+(off?'#bac4d6':v<0?'#d5692a':'#5364d7')+'" stroke-width="2.7" '+(off?'stroke-dasharray="6 6"':'marker-end="url(#end)"')+'/><text class="edgeNum" x="'+cx+'" y="'+(cy+6)+'" text-anchor="middle">'+(off?'断开':signed(v))+'</text>';
 }
 data.forEach((e,i)=>{const [x,y]=loc[i];links+='<circle cx="'+x+'" cy="'+y+'" r="25" fill="'+(i===k?'#e2e6f1':'#e9edff')+'" stroke="'+(i===k?'#8c95ad':'#5370e5')+'" stroke-width="2"/><text class="node" x="'+x+'" y="'+(y+7)+'" text-anchor="middle">'+e.name+'</text>'});
 links+='</svg>';
 return links+note('实线标有带符号的权重。虚线表示已移除的输出或权重为零。')+
 table(['节点','原始分数','移除后','有方向的变化','变化大小'],data.slice(1).map(g=>[g.name,signed(g.ori),signed(g.after),signed(g.change),num(Math.abs(g.change))]))+
 verdict('D 的变化为 <b>'+signed(data[3].change)+'</b>，E 的变化为 <b>'+signed(data[4].change)+'</b>。只看最后一列，无法还原方向。这里做的是教学网络运算。');
}
function metabolism([m],[u]){
 const sol=flux(u,m);
 if(!sol)return '<div class="equation warn"><span>约束冲突</span><b>要求 B ≥ 9，却规定了 B ≤ 7</b></div>'+verdict('没有可行解。无法报告可行通量，更不能把无解写成通量为零。');
 const {opt,bmin,bmax,amin,amax}=sol;
 const bar=(label,min,max)=>'<div class="hbar"><span>'+label+'</span><div class="interval"><i style="left:'+100*min/8+'%;width:'+100*(max-min)/8+'%"></i></div><strong>'+span(min,max)+'</strong></div>';
 return cards([['最大总产量',opt],['A 可行范围',span(amin,amax)],['B 可行范围',span(bmin,bmax)],['未用满的供给',u-opt]])+
 '<div class="legend"><b>保持总产量为 '+opt+' 时的通量区间</b></div>'+bar('路径 A',amin,amax)+bar('路径 B',bmin,bmax)+
 note('横向标尺从 0 到 8，深色区间是允许的连续值。')+
 table(['可行分配','路径 A','路径 B','总量'],[['A 最少',amin,bmax,opt],['A 最多',amax,bmin,opt]])+
 verdict(amin===amax?'在当前假设下，只有一种最优分配。目标或限制一变，答案也可能改变。':'两行给出不同的分配，产量却完全相同。仅报告其中一行，会让人误以为路径已经确定。');
}
function toolsPanel([i]){
 const [name,task,inputs,method,out,hold,keys]=methods[i];
 return '<div class="modelname">'+name+' <small>'+task+'</small></div>'+pairs([['需要什么',inputs],['怎样计算',method],['可以得出',out],['如何验证',hold]])+linkline(keys);
}
function plan([goal,kind,hold]){
 const [g,k,h]=lessons[8].sets.map((list,i)=>list[[goal,kind,hold][i]]);
 const match=hold===goal+1;
 const missing=[];
 if(!match)missing.push('考题与目标不一致。请完整留出“'+lessons[8].sets[2][goal+1]+'”。');
 if(kind===0)missing.push('缺少处理后的实测答案。先找配对干预资料。');
 if(goal===3&&kind===1)missing.push('整体样本未标明分细胞类型的读数。需要分选后测量或带类型标注的数据。');
 const more=['供体编号、相同处理条件、每位供体可比的对照。','A、B、A+B 和载体对照，剂量与时间匹配。','多个剂量、载体对照及一致的时间点。','多种细胞类型、对齐的基因和处理，以及目标类型的未处理对照。'][goal];
 const baseline=['用其他供体在相同处理下的平均变化。','把 A 和 B 各自相对对照的变化相加。','沿用训练集中临近最高剂量的响应。','沿用其他细胞类型在相同处理下的平均变化。'][goal];
 const model=['用处理前状态和剂量做正则化回归。','比较单独效应相加与带交互项的模型。另有足量其他组合时再比较 CPA。','在训练范围内拟合剂量曲线，明确最高剂量属于外推。','用处理前的细胞信息做跨类型迁移，核对 State 模型的基因、物种和处理覆盖。'][goal];
 const status=missing.length?'有 '+missing.length+' 项待解决':'初步匹配，仍需核对实测资料';
 const lines=[['研究目标','预测'+g+'中预先指定基因集合的平均表达变化。'],['输入资料',k+'。还需要'+more],['验证拆分',h+'。所有关联孔、重复及其处理后数据按目标成组分配。对照只按事先约定提供，不能利用测试处理结果筛基因或调参。'],['简单参照',baseline],['拟比较模型',model],['主指标','每个独立测试单位先计算预设基因变化量的平均绝对误差，再按独立来源等权汇总。辅报方向和大效应基因恢复率。'],['通过标准','在匹配测试集上优于简单参照，事先填定最小改善幅度和容许的不确定性。'],['尚需填写','物种、细胞状态、时间、单位、对照、基因集、独立来源数、外部验证来源和模型版本。']];
 return {lines,status,missing};
}
function planner(opts){
 const z=plan(opts);
 return verdict('<b>'+z.status+'</b>'+z.missing.map(m=>'<p>'+m+'</p>').join(''))+pairs(z.lines)+'<button class="action" id="saveplan">下载当前方案草稿</button>';
}
function exportPlan(opts){
 const z=plan(opts);
 saveFile('Mlab-plan.md','text/markdown','# 虚拟细胞预测方案草稿\n\n'+z.status+'\n\n'+z.missing.map(m=>'- '+m+'\n').join('')+z.lines.map(([a,b])=>'\n## '+a+'\n\n'+b+'\n').join('')+'\n本草稿根据课堂选项生成，尚未经实际数据审查。\n');
}
const widgets=[compare,mixture,population,regression,combination,network,metabolism,toolsPanel,planner];
