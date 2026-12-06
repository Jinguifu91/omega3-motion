import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';
const dir = path.dirname(new URL(import.meta.url).pathname);
const preview = process.argv.includes('--preview');
const tArg = process.argv.find(a => a.startsWith('--t='));
const url = 'file://' + path.join(dir, 'piece.html') + '?t=0';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
await page.goto(url);
await page.evaluate(() => window.ready);
const shot = async t => { await page.evaluate(t => window.seekTo(t), t); return page.locator('#c').screenshot({ type: 'png' }); };
if (preview) {
  const times = tArg ? tArg.slice(4).split(',').map(Number) : [0.3, 2.6, 4.0, 5.8, 6.8, 8.2, 9.7, 11.2, 13.2, 17.0];
  fs.mkdirSync(path.join(dir, 'preview'), { recursive: true });
  for (const t of times) { fs.writeFileSync(path.join(dir, 'preview', `t_${t.toFixed(1)}.png`), await shot(t)); console.log('still', t); }
} else {
  const { DURATION, FPS } = await page.evaluate(() => ({ DURATION: window.DURATION, FPS: window.FPS }));
  const n = Math.round(DURATION * FPS);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '16', '-preset', 'medium', path.join(dir, 'video_only.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = 0; f < n; f++) {
    const buf = await shot(f / FPS);
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 60 === 0) console.log(`frame ${f}/${n}`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  console.log('video_only.mp4 done');
}
await browser.close();
