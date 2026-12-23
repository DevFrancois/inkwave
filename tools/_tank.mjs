import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ protocolTimeout: 900000, executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
const p = await b.newPage(); await p.setViewport({ width: 560, height: 640 });
p.on('pageerror', e => console.log('ERR', e.message));
try {
await p.goto('http://localhost:8491/?autostart=300', { waitUntil: 'domcontentloaded', timeout: 300000 });
await p.waitForFunction('window.__inkwave && window.__inkwave.match && window.__inkwave.match.local', { timeout: 400000 });
console.log('match');
await new Promise(r => setTimeout(r, 6000));
console.log(await p.evaluate(() => Object.keys(window.__inkwave.debug || {}).join(',')));
await p.evaluate(() => { const d = window.__inkwave.debug; d && d.freeze && d.freeze(); });
for (const [name, az] of [['back', 3.14], ['side', 1.9]]) {
  await p.evaluate((azo) => {
    const iw = window.__inkwave, G = window.__G, a = iw.match.local, T = G.camera.constructor, ch = a.character;
    const pos = ch.root.getWorldPosition(new (ch.root.position.constructor)());
    const az = ch.root.rotation.y + azo;
    const cam = new T(30, 560 / 640, 0.05, 80);
    cam.position.set(pos.x + Math.sin(az) * 1.5, pos.y + 1.15, pos.z + Math.cos(az) * 1.5); cam.lookAt(pos.x, pos.y + 1.0, pos.z); cam.updateMatrixWorld();
    const R = G.renderer || iw.renderer; R.setRenderTarget(null); R.render(G.scene, cam);
  }, az);
  await p.screenshot({ path: `/tmp/nico/n_${name}.png` }); console.log('shot', name);
}
} catch (e) { console.log('FAIL', e.message); }
await b.close();
