import {readFile,writeFile} from 'node:fs/promises';
const read=name=>readFile(new URL('src/'+name,import.meta.url),'utf8');
const [page,css,...code]=await Promise.all(['template.html','styles.css','model.js','lessons.js','widgets.js','ui.js'].map(read));
const js="'use strict';\n"+code.join('\n');
new Function(js);
const html=page.replace('/*CSS*/',()=>css).replace('/*JS*/',()=>js);
if(/[A-Za-z]:\\Users|\.sbatch|\.xlsx|[\w.-]+@[\d.]+|[A-Za-z]:\/Users/.test(html))throw Error('unexpected local content');
const [guide,skin,actions]=await Promise.all(['overview.html','overview.css','overview.js'].map(read));
new Function(actions);
const home=guide.replace('/*CSS*/',()=>skin).replace('/*JS*/',()=>actions);
await writeFile(new URL('methods.html',import.meta.url),html);
await writeFile(new URL('guide.html',import.meta.url),home);
const [route,look,router,example,labStyle,model,viewer,useStyle,useData,useUI,atlas,labModels,labUI,labCSS,studioStyle,studioUI,viewerStyle,fluidView,stageUI,comparisonStyle,comparisonUI,comparisonPlot,archive,lessonData,lessons]=await Promise.all([
 'roadmap.html','roadmap.css','course.js','bench.html','bench.css','insulin.js','bench.js',
 'uses.css','uses-data.js','uses.js','atlas.js','lab-models.js','lab-ui.js','lab.css','studio.css','studio.js','glass.css','specimen.js','viewer.js','comparison.css','comparison.js','comparison-plot.js','archive.html','roadmap-data.js','roadmap.js'
].map(read));
const [lessonViews,lessonUI]=archive.split('<!--ARCHIVE-UI-->');
if(!lessonUI)throw Error('Missing archive markup');
const layout=route.replace('<!--LAB-->',()=>example).replace('/*CSS*/',()=>[look,labStyle,useStyle,labCSS,studioStyle,viewerStyle,comparisonStyle].join('\n'));
for(const file of ['index.html','roadmap.html']){
 const archived=file==='roadmap.html';
 const extra=archived?[lessonData,lessons].join('\n'):'';
 const course="'use strict';\n"+[model,viewer,useData,useUI,atlas,labModels,labUI,studioUI,fluidView,stageUI,comparisonUI,comparisonPlot,router.replace('/*ARCHIVE*/',()=>extra)].join('\n');
 new Function(course);
 const result=layout.replace('<!--ARCHIVE-->',()=>archived?lessonViews:'')
  .replace('<!--ARCHIVE-UI-->',()=>archived?lessonUI:'').replace('/*JS*/',()=>course);
 await writeFile(new URL(file,import.meta.url),result);
 console.log('Built',file,Buffer.byteLength(result),'bytes');
}
