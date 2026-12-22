import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader']});
const F=(o)=>encodeURIComponent(JSON.stringify(o));
const jobs=[
['c3','kid-c3-8.jpg','c3-8',{type:'happy',iris:0x4a2f1e,freckles:1}],
['c3','kid-c3-9.jpg','c3-9',{type:'cool',iris:0x3a6ea5}],
['c3','kid-c3-10.jpg','c3-10',{type:'wink',iris:0x2a5a2a,tooth:1}],
['c3','kid-c3-11.jpg','c3-11',{type:'grumpy',iris:0x4a2a1a}],
['c8','kid-c8-8.jpg','c8-8',{type:'cool',iris:0x2a2a2a}],
['c8','kid-c8-9.jpg','c8-9',{type:'happy',iris:0x2a5a8a,blush:1}],
['c8','kid-c8-10.jpg','c8-10',{type:'wow',iris:0x5a3a1a}],
['c8','kid-c8-11.jpg','c8-11',{type:'sleepy',iris:0x2a2a2a}]];
for (const [k,t,o,f] of jobs){ const p=await b.newPage(); await p.setViewport({width:720,height:899}); await p.goto(`http://localhost:8492/bust3.html?k=${k}&t=${t}&f=${F(f)}&cy=3.5&cz=6.2`); await p.waitForFunction('window.done',{timeout:60000}); await p.screenshot({path:`/tmp/viewer/bust_${o}.png`,omitBackground:true}); await p.close(); }
await b.close();
