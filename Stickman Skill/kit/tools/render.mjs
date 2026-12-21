// usage: node render.mjs <outdir> <frames: "a-b" or "1,2,3"> [step] [quality]
// Env flags:
//   CPU_WEBGL=1   force SwiftShader CPU WebGL fallback (default: hardware GPU WebGL)
//   RESUME=1      skip frames that already exist in outdir
//   WEB=<dir>     override web/ root folder
//   HASH=#nd|#e   debug render pass hash
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
let driver;
try { driver = require.resolve('playwright'); }
catch { driver = require.resolve('playwright-core'); }
const { chromium } = require(driver);
import http from 'http';
import fs from 'fs';
import path from 'path';

const [, , outdir, spec, step = '1', qual = '0.96'] = process.argv;
if (!outdir || !spec) {
  console.error('usage: node render.mjs <outdir> <frames: "a-b" or "1,2,3"> [step] [quality]');
  process.exit(1);
}
fs.mkdirSync(outdir, { recursive: true });

const frames = [];
for (const part of spec.split(',')) {
  if (part.includes('-')) {
    const [a, b] = part.split('-').map(Number);
    for (let f = a; f <= b; f += +step) frames.push(f);
  } else {
    frames.push(+part);
  }
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
};

const visual = fs.existsSync('visual.json') ? JSON.parse(fs.readFileSync('visual.json','utf8').replace(/^\uFEFF/,'')) : {};
if (!visual || typeof visual!=='object'||Array.isArray(visual)||(fs.existsSync('visual.json')&&!('visualEngine' in visual))) throw Error('Invalid visual.json: visualEngine required');
if (['camera','quality','visualEngine'].some(k=>k in visual && typeof visual[k]!=='string')) throw Error('Invalid visual.json type');
const cameraPreset=visual.camera??'cinematic';
if (!['cinematic','locked'].includes(cameraPreset)) throw Error('Invalid visual.json camera');
const engine = visual.visualEngine ?? 'v1', quality = visual.quality ?? 'balanced';
if (!['v1','v2'].includes(engine) || !['balanced','quality'].includes(quality)) throw Error('Invalid visual.json');
const root = path.resolve(engine==='v2' ? 'web-v2' : (process.env.WEB || 'web'));
if (!fs.existsSync(path.join(root,'index.html'))) throw Error('Missing web entry '+root);
const srv = http.createServer((req, res) => {
  const rel = decodeURIComponent((req.url || '/').split('?')[0]).replace(/^\/+/, '');
  if(rel==='favicon.ico'){res.writeHead(204);return res.end()}
  if(engine==='v2' && rel==='quality.js'){
    res.writeHead(200,{'Content-Type':MIME['.js']});
    return res.end("export const quality='"+(quality==='balanced'?'Balanced':'Quality')+"';export const cameraPreset='"+cameraPreset+"'");
  }
  const p = path.resolve(root, rel || 'index.html');
  if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) {
    res.writeHead(404);
    return res.end();
  }
  const ext = path.extname(p).toLowerCase();
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
}).listen(0, '127.0.0.1');
await new Promise(r => srv.on('listening', r));

const useCpu = process.env.CPU_WEBGL === '1';
const gpuArgs = useCpu
  ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  : [
      '--ignore-gpu-blocklist',
      '--enable-webgl',
      '--enable-gpu-rasterization',
      ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : []),
    ];

const channel = fs.existsSync(chromium.executablePath()) ? undefined : 'chrome';
const browser = await chromium.launch({ headless: true, args: gpuArgs, channel });
const pg = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
pg.on('console', m => console.log('PAGE', m.text()));
pg.on('pageerror', e => console.log('ERR', e.message));

const port = srv.address().port;
const failed=[];
pg.on('response',r=>{if(!r.ok())failed.push(r.url())})
await pg.goto(`http://127.0.0.1:${port}/index.html${process.env.HASH || ''}`);
if(failed.length)throw Error('Missing asset: '+failed.join(', '));
if(engine==='v2'&&!await pg.evaluate(()=>window.probe?.opt?.bodyRigV2))throw Error('V2 engine failed to initialize');
await pg.waitForFunction(() => window.ready || window.err, null, { timeout: 180000 });
if (await pg.evaluate(() => window.err)) {
  console.log('page error');
  await browser.close();
  srv.close();
  process.exit(1);
}

const rendererInfo = await pg.evaluate(() => {
  const c = document.getElementById('c');
  const gl = c && (c.getContext('webgl2') || c.getContext('webgl'));
  if (!gl) return 'unknown';
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
});
console.log(`WebGL mode=${useCpu ? 'CPU' : 'GPU'} renderer="${rendererInfo}"`);

const t0 = Date.now();
for (const f of frames) {
  const fp = path.join(outdir, `f${String(f).padStart(4, '0')}.jpg`);
  if (process.env.RESUME && fs.existsSync(fp)) continue;
  const d = await pg.evaluate(([frame, q]) => {
    if (window.location.hash === '#nd') window.DEBUG_ND = 1;
    if (window.location.hash === '#e') window.DEBUG_E = 1;
    window.renderFrame(frame);
    return document.getElementById('c').toDataURL('image/jpeg', q);
  }, [f, +qual]);
  fs.writeFileSync(fp, Buffer.from(d.split(',')[1], 'base64'));
}
console.log(`done ${frames.length} frames, ${((Date.now() - t0) / Math.max(1, frames.length) / 1000).toFixed(2)} s/frame`);
await browser.close();
srv.close();
