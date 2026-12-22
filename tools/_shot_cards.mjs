import puppeteer from 'puppeteer-core'; import fs from 'fs';
const jobs=JSON.parse(fs.readFileSync('/tmp/v3/jobs.json'));
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader']});
for (const [id,t,f] of jobs){ const k=id.slice(0,2); const p=await b.newPage(); await p.setViewport({width:720,height:899}); await p.goto(`http://localhost:8492/bust3.html?k=${k}&t=${t}&f=${encodeURIComponent(JSON.stringify(f))}&cy=3.5&cz=6.2`); await p.waitForFunction('window.done',{timeout:60000}); await p.screenshot({path:`/tmp/viewer/bust_${id}.png`,omitBackground:true}); await p.close(); }
await b.close();
