import puppeteer from 'puppeteer-core';
const tag=process.argv[2]||'a';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader']});
const F=(o)=>encodeURIComponent(JSON.stringify(o));
const jobs=[['c3','kid-c3-4.jpg',{type:'wow',blush:1,iris:0x3a2a1a},3.75],['c3','kid-c3-5.jpg',{type:'cool',glasses:1,iris:0x3a6ea5},3.75],['c8','kid-c8-4.jpg',{type:'happy',freckles:1,blush:1,iris:0x2a5a8a},3.62],['c8','kid-c8-5.jpg',{type:'wink',iris:0x1a1a1a},3.62]];
let i=0;for (const [k,t,f,cy] of jobs){ const p=await b.newPage(); await p.setViewport({width:720,height:720}); await p.goto(`http://localhost:8492/bust3.html?k=${k}&t=${t}&f=${F(f)}&cy=${cy}&cz=3.4&h=720`); await p.waitForFunction('window.done',{timeout:60000}); await p.screenshot({path:`/tmp/viewer/face_${tag}_${i++}.png`,omitBackground:true}); await p.close(); }
await b.close();
