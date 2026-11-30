// The hurt episode, measured: how often a man is dazed, how long, what the chaser throws and lands, how it ends, and how
// often the hurt man fires back (RULES hurt…, README round 110). usage: node tools/hurt.mjs [fights=1000] [firstSeed=1]   RULES='{…}' for a what-if
import { simulate } from '../src/sim.js';
import { RULES } from '../src/data.js';
if (process.env.RULES) Object.assign(RULES, JSON.parse(process.env.RULES));
const N = +(process.argv[2] || 1000), S0 = +(process.argv[3] || 1);
let fights = 0, ep = 0, dur = 0, thrown = 0, landed = 0, blocked = 0, kd = 0, ko = 0, cFire = 0, cLand = 0, cTurn = 0, cKd = 0, clinch = 0, bell = 0, recovered = 0;
const hist = {}, how = {};
for (let s = S0; s < S0 + N; s++) {
  const f = simulate({seed: s}), ev = f.events; fights++; let n = 0;
  for (let i = 0; i < ev.length; i++) { const e = ev[i]; if (e.type !== 'stun') continue; ep++; n++;
    let end = null, endT = e.t + e.dur, fired = false;
    for (let j = i + 1; j < ev.length; j++) { const x = ev[j];
      if (!end) {
        if (x.t > endT + .05) { end = 'time'; }
        else if (x.type === 'move' && x.by === e.by) thrown++;
        else if (x.type === 'hit' && x.by === e.by) { if (x.res === 'hit') landed++; else if (x.res === 'block') blocked++; }
        if (x.type === 'kd' && x.on === e.on) { end = 'kd'; kd++; }
        else if (x.type === 'ko' && x.l === e.on || (x.type === 'ko' && x.by === e.by)) { end = 'ko'; ko++; }
        else if (x.type === 'stun_end' && x.on === e.on) { end = x.fight ? 'fight' : x.bell ? 'bell' : 'end'; endT = x.t; if (x.fight) { fired = true; cFire++; } }
        else if (x.type === 'clinch' && x.by === e.by) { end = 'clinch'; }
        if (end) { dur += Math.min(x.t, endT) - e.t; how[end] = (how[end] || 0) + 1; if (!fired) break; }
      } else if (fired) { // what the counter did, within 1.6 s
        if (x.t > endT + 1.6) break;
        if (x.type === 'hit' && x.by === e.on && x.res === 'hit') { cLand++; }
        if ((x.type === 'kd' || x.type === 'stun') && x.on === e.by) { cTurn++; if (x.type === 'kd') cKd++; break; }
      }
    }
    if (!end) how.over = (how.over || 0) + 1;
  }
  hist[Math.min(n, 7)] = (hist[Math.min(n, 7)] || 0) + 1;
}
const p = (a, b) => (100 * a / b).toFixed(1) + '%';
console.log(`episodes ${(ep / fights).toFixed(2)} a fight · spread ${Object.keys(hist).map(k => k + ':' + p(hist[k], fights)).join(' ')}`);
console.log(`lasts ${(dur / ep).toFixed(1)} s · chaser throws ${(thrown / ep).toFixed(1)}, lands ${(landed / ep).toFixed(1)}, blocked ${(blocked / ep).toFixed(1)}`);
console.log(`ends: ${Object.keys(how).map(k => k + ' ' + p(how[k], ep)).join(' · ')}`);
console.log(`hurt man put down or out ${p(kd + ko, ep)} · fires back ${p(cFire, ep)}, lands ${p(cLand, ep)}, turns it (chaser hurt or down) ${p(cTurn, ep)}, chaser down ${p(cKd, ep)}`);
