import {readFile,writeFile} from 'node:fs/promises';
const read=name=>readFile(new URL('src/'+name,import.meta.url),'utf8');
const [page,css,...code]=await Promise.all(['template.html','styles.css','model.js','lessons.js','widgets.js','ui.js'].map(read));
const js="'use strict';\n"+code.join('\n');
new Function(js);
const html=page.replace('/*CSS*/',()=>css).replace('/*JS*/',()=>js);
if(/[A-Za-z]:\\Users|\.sbatch|\.xlsx|[\w.-]+@[\d.]+|[A-Za-z]:\/Users/.test(html))throw Error('unexpected local content');
await writeFile(new URL('index.html',import.meta.url),html);
console.log('Built',Buffer.byteLength(html),'bytes');
