import { chromium } from '/usr/local/lib/pnpm/5/.pnpm/playwright-core@1.59.1/node_modules/playwright-core/index.mjs';
import fs from 'node:fs';
const dir=new URL('../exercises/svg/',import.meta.url);
const files=fs.readdirSync(dir).filter(f=>f.endsWith('.svg')).sort();
const html='<body style="margin:0;background:#efe6d8;display:grid;grid-template-columns:repeat(6,210px);gap:4px;font:12px sans-serif">'+files.map(f=>'<div>'+fs.readFileSync(new URL(f,dir),'utf8').replace('<svg ','<svg width="210" ')+f.replace('.svg','')+'</div>').join('')+'</body>';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const p=await b.newPage({viewport:{width:1282,height:900}});
await p.setContent(html);await p.screenshot({path:process.argv[2],fullPage:true});await b.close();
