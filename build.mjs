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
const [route,look,content,logic,example,labStyle,model,viewer,useStyle,useData,useUI]=await Promise.all([
 'roadmap.html','roadmap.css','roadmap-data.js','roadmap.js',
 'bench.html','bench.css','insulin.js','bench.js','uses.css','uses-data.js','uses.js'
].map(read));
const course="'use strict';\n"+[content,model,viewer,useData,useUI,logic].join('\n');
new Function(course);
const dashboard=route.replace('<!--LAB-->',()=>example)
 .replace('/*CSS*/',()=>look+'\n'+labStyle+'\n'+useStyle).replace('/*JS*/',()=>course);
for(const name of ['index.html','roadmap.html'])await writeFile(new URL(name,import.meta.url),dashboard);
console.log('Built four uses, seminar and roadmap with simulation, overview and methods',Buffer.byteLength(dashboard),Buffer.byteLength(home),Buffer.byteLength(html),'bytes');
