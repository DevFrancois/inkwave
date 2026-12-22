import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader']});
const F=(o)=>encodeURIComponent(JSON.stringify(o));
const jobs=[
['c3','kid-c3-4.jpg','c3-4',{type:'wow',iris:0x3a2a1a,blush:1}],
['c3','kid-c3-5.jpg','c3-5',{type:'cool',glasses:1,iris:0x3a6ea5}],
['c3','kid-c3-6.jpg','c3-6',{type:'grumpy',freckles:1,iris:0x2a5a2a}],
['c3','kid-c3-7.jpg','c3-7',{type:'wink',tooth:1,iris:0x4a2a1a}],
['c8','kid-c8-4.jpg','c8-4',{type:'happy',freckles:1,blush:1,iris:0x2a5a8a}],
['c8','kid-c8-5.jpg','c8-5',{type:'wink',iris:0x1a1a1a}],
['c8','kid-c8-6.jpg','c8-6',{type:'wow',glasses:1,iris:0x5a3a1a}],
['c8','kid-c8-7.jpg','c8-7',{type:'sleepy',iris:0x2a2a2a}]];
for (const [k,t,o,f] of jobs){ const p=await b.newPage(); await p.setViewport({width:720,height:899}); await p.goto(`http://localhost:8492/bust3.html?k=${k}&t=${t}&f=${F(f)}&cy=3.5&cz=6.2`); await p.waitForFunction('window.done',{timeout:60000}); await p.screenshot({path:`/tmp/viewer/bust_${o}.png`,omitBackground:true}); await p.close(); }
await b.close();
