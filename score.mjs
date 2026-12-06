// Dependency-free procedural soundtrack, 48 kHz 16-bit stereo, locked to the beat sheet.
import fs from 'node:fs';
const SR = 48000, DUR = 18, N = SR * DUR;
const L = new Float32Array(N), R = new Float32Array(N);
let seed = 1234; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296) * 2 - 1;
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
const add = (i, v, pan = 0) => { if (i < 0 || i >= N) return; L[i] += v * (1 - pan) * .5 * 2 ** .5; R[i] += v * (1 + pan) * .5 * 2 ** .5; };
function pluck(t, f, { dur = 1.2, amp = .25, pan = 0, decay = 4, harm = [1, .35, .15] } = {}) {
  const s = Math.floor(t * SR), n = Math.floor(dur * SR);
  for (let k = 0; k < n; k++) { const tt = k / SR, env = Math.min(1, tt / .004) * Math.exp(-decay * tt); let v = 0;
    harm.forEach((h, j) => v += h * Math.sin(2 * Math.PI * f * (j + 1) * tt) * Math.exp(-j * 2 * tt)); add(s + k, v * env * amp, pan); }
}
function bell(t, f, { dur = 3, amp = .22, pan = 0 } = {}) {
  const parts = [[1, 1], [2.01, .5], [2.76, .35], [5.4, .18], [8.93, .08]];
  const s = Math.floor(t * SR), n = Math.floor(dur * SR);
  for (let k = 0; k < n; k++) { const tt = k / SR; let v = 0; parts.forEach(([r, a], j) => v += a * Math.sin(2 * Math.PI * f * r * tt) * Math.exp(-(1.2 + j * 1.1) * tt)); add(s + k, v * Math.min(1, tt / .002) * amp, pan); }
}
function pad(t0, t1, notes, amp = .07, att = .8, rel = 1.2) {
  let lp1 = 0, lp2 = 0; const s = Math.floor(t0 * SR), e = Math.floor((t1 + rel) * SR);
  for (let i = s; i < Math.min(e, N); i++) { const tt = i / SR, env = Math.min(1, (tt - t0) / att) * (tt > t1 ? Math.max(0, 1 - (tt - t1) / rel) : 1);
    let v = 0; notes.forEach((m, j) => { const f = mtof(m); v += Math.sin(2 * Math.PI * f * tt) + .5 * Math.sin(2 * Math.PI * f * 1.003 * tt + j) + .25 * Math.sin(2 * Math.PI * f * 2.004 * tt); });
    lp1 += .08 * (v - lp1); lp2 += .08 * (v - lp2); add(i, lp1 * env * amp / notes.length, Math.sin(tt * .7) * .3); }
}
function noise(t0, dur, { amp = .2, cut = .05, pan = 0, shape = 'swell' } = {}) {
  let lp = 0; const s = Math.floor(t0 * SR), n = Math.floor(dur * SR);
  for (let k = 0; k < n; k++) { const x = k / n; const env = shape === 'swell' ? Math.sin(Math.PI * x) ** 2 : shape === 'hit' ? Math.exp(-x * 12) : 1;
    const c = typeof cut === 'function' ? cut(x) : cut; lp += c * (rnd() - lp); add(s + k, lp * env * amp, pan); }
}
function thump(t, f = 60, amp = .7) { const s = Math.floor(t * SR), n = Math.floor(.25 * SR);
  for (let k = 0; k < n; k++) { const tt = k / SR, ff = f * (1 + 2 * Math.exp(-tt * 30)); add(s + k, Math.sin(2 * Math.PI * ff * tt) * Math.exp(-tt * 18) * amp); } }
function drop(t, f0 = 1400, f1 = 500, amp = .2, pan = 0) { const s = Math.floor(t * SR), n = Math.floor(.18 * SR); let ph = 0;
  for (let k = 0; k < n; k++) { const x = k / n, f = f0 * Math.pow(f1 / f0, x); ph += 2 * Math.PI * f / SR; add(s + k, Math.sin(ph) * Math.sin(Math.PI * x) * amp, pan); } }
function tick(t, amp = .25, pan = 0) { noise(t, .05, { amp, cut: .6, pan, shape: 'hit' }); }

// ---- HOOK 0-3: ocean ambience, bubbles, title bell, bottle whoosh
noise(0, 3.4, { amp: .35, cut: .02, shape: 'swell' });
for (let i = 0; i < 9; i++) drop(.3 + i * .3 + (i % 3) * .07, 1200 + i * 90, 450, .1, (i % 2 ? .4 : -.4));
noise(.5, 1.7, { amp: .5, cut: x => .01 + .08 * x, shape: 'swell' });       // camera dive
pad(0, 3, [45, 52, 57], .10, 1.0, 1.0);
bell(1.3, mtof(81), { amp: .22 }); bell(1.5, mtof(88), { amp: .14, pan: .3 });   // "95% 고순도 Omega-3"
noise(1.8, .9, { amp: .45, cut: x => .02 + .2 * x, shape: 'swell' });             // bottle rise whoosh
bell(2.7, mtof(76), { amp: .18 });
// ---- BUILD A 3-6: capsule pop + callout plucks (120 bpm)
thump(3.0, 70, .5); bell(3.05, mtof(84), { amp: .16 });
pad(3, 6, [41, 48, 57, 60], .09);
for (let b = 0; b < 6; b++) pluck(3 + b * .5, mtof([57, 60, 64, 67, 64, 60][b]), { amp: .12, pan: b % 2 ? .3 : -.3 });
[3.5, 4.3, 5.1].forEach((t, i) => { pluck(t, mtof(72 + i * 4), { amp: .22, harm: [1, .5, .25, .1] }); tick(t, .15); });
for (let i = 0; i < 5; i++) pluck(5.3 + i * .08, mtof(84 + [0, 2, 4, 7, 9][i]), { amp: .12, dur: .8 });   // stars
// ---- BENEFITS 6-12
pad(6, 12, [43, 50, 59, 62], .09);
for (let b = 0; b < 12; b++) { pluck(6 + b * .5, mtof([43, 50, 55, 50][b % 4]), { amp: .16, decay: 5, harm: [1, .2] }); if (b % 2) tick(6 + b * .5 + .25, .08, .5); }
// 01 coat: sparkle arpeggio
bell(6.0, mtof(79), { amp: .14 }); for (let i = 0; i < 8; i++) pluck(6.15 + i * .12, mtof(84 + [0, 4, 7, 11, 12, 16, 19, 24][i]), { amp: .09, dur: .6, pan: -.6 + i * .15 });
// 02 heart: lub-dub at 96 bpm
bell(7.5, mtof(79), { amp: .14 }); [7.6, 8.225].forEach(t => { thump(t, 55, .75); thump(t + .17, 50, .5); });
// 03 joints: footsteps + soft clicks
bell(9.0, mtof(79), { amp: .14 }); for (let i = 0; i < 7; i++) { tick(9.05 + i * .214, .22, i % 2 ? .4 : -.4); pluck(9.05 + i * .214, mtof(67 + (i % 2) * 5), { amp: .06, dur: .3 }); }
// 04 brain: bloop + shimmer + ball bounces
bell(10.5, mtof(79), { amp: .14 }); drop(10.55, 300, 900, .2); for (let i = 0; i < 6; i++) bell(10.7 + i * .18, mtof(88 + [0, 3, 7, 10, 12, 15][i]), { amp: .05, dur: 1 });
for (let i = 0; i < 3; i++) thump(10.5 + .3 + i * .6, 140, .25);
// ---- BREATH 12-14: near silence, sustained soft pad
pad(12, 13.8, [48, 55, 64], .05, .8, .6); drop(12.6, 900, 500, .05); drop(13.3, 1000, 550, .04, .3);
// ---- PAYOFF 14-18: full warm chord + bell + badge pops
noise(13.6, .55, { amp: .3, cut: x => .02 + .2 * x, shape: 'swell' });
thump(14.1, 60, .6);
pad(14.1, 16.8, [36, 48, 55, 60, 64, 67, 71], .16, .15, 1.2);
bell(14.1, mtof(72), { amp: .25 }); bell(14.12, mtof(79), { amp: .16, pan: .3 });
[15.0, 15.25, 15.5].forEach((t, i) => { pluck(t, mtof(76 + i * 3), { amp: .2, harm: [1, .5, .25] }); tick(t, .12); });
for (let i = 0; i < 8; i++) drop(14.5 + i * .06, 1600, 700, .06, (i % 2 ? .5 : -.5));
bell(16.0, mtof(84), { amp: .14, dur: 2 });

// ---- master: arc envelope, normalize peak, write WAV
let pk = 0; for (let i = 0; i < N; i++) { const t = i / SR; const g = Math.min(1, t / .3) * Math.min(1, (18 - t) / .6) * (t > 11.9 && t < 13.9 ? .55 : 1);
  L[i] = Math.tanh(L[i] * g * 1.2); R[i] = Math.tanh(R[i] * g * 1.2); pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i])); }
const gain = (+process.argv[2] || 1) * .89 / pk;
const buf = Buffer.alloc(44 + N * 4);
buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) { buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i] * gain)) * 32767), 44 + i * 4); buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i] * gain)) * 32767), 46 + i * 4); }
fs.writeFileSync(new URL('./score.wav', import.meta.url), buf); console.log('score.wav written, peak gain', gain.toFixed(3));
