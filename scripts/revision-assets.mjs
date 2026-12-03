import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const root=new URL('../',import.meta.url);
let html=await readFile(new URL('index.html',root),'utf8');
for(const file of ['style.css','app.bundle.js']){
 const bytes=await readFile(new URL('assets/'+file,root));
 const revision=createHash('sha256').update(bytes).digest('hex').slice(0,12);
 const pattern=new RegExp('(\\./assets/'+file.replaceAll('.','\\.')+')(?:\\?[^"\\s]*)?','g');
 html=html.replace(pattern,`$1?v=${revision}`);
}
await writeFile(new URL('index.html',root),html);
