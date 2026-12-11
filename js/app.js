// Deck controller: beats, HUD reveals, navigation, notes. The 3D world lives in world.js.

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// [scene, step, camera key, flight seconds]
const BEATS = [
  ['post', 0, 'post', 0],
  ['title', 0, 'title', 3],
  ['source', 0, 'source', 2.6], ['source', 1, 'source', 0],
  ['claims', 0, 'claims', 2.8],
  ['hippo', 0, 'hippo', 3.8],
  ['paper', 0, 'paper', 2.6],
  ['fig9', 0, 'fig9', 4.6], ['fig9', 1, 'fig9', 0], ['fig9', 2, 'fig9', 0], ['fig9', 3, 'fig9', 0],
  ['fig7', 0, 'fig7', 3], ['fig7', 1, 'fig7', 0],
  ['verdict1', 0, 'verdict1', 2.8],
  ['next', 0, 'next', 2.6], ['next', 1, 'next', 0],
  ['c2', 0, 'c2a', 3.8],
  ['frith', 0, 'frith', 3.2], ['frith', 1, 'frith', 0],
  ['fig3', 0, 'fig3', 2.6], ['fig3', 1, 'fig3', 0], ['fig3', 2, 'fig3', 0], ['fig3', 3, 'fig3', 0],
  ['score', 0, 'score', 2.6],
  ['verdict2', 0, 'verdict2', 2.6],
  ['next2', 0, 'next2', 2.6], ['next2', 1, 'next2', 0],
  ['c3', 0, 'c3a', 3.8], ['c3', 1, 'c3b', 2.6],
  ['parv', 0, 'parv', 2.6], ['parv', 1, 'parv', 0],
  ['sun', 0, 'sun', 2.6], ['sun', 1, 'sun', 0],
  ['leap', 0, 'leap', 2.6], ['leap', 1, 'leap', 0],
  ['verdict3', 0, 'verdict3', 2.6],
  ['next3', 0, 'next3', 2.8], ['next3', 1, 'next3', 0],
  ['verdict', 0, 'verdict', 3],
  ['end', 0, 'end', 3.4],
];
const ORDER = ['post', 'title', 'source', 'claims', 'hippo', 'paper', 'fig9', 'fig7', 'verdict1', 'next', 'c2', 'frith', 'fig3', 'score', 'verdict2', 'next2', 'c3', 'parv', 'sun', 'leap', 'verdict3', 'next3', 'verdict', 'end'];

const NOTES = {
  post: 'Our media source is a social media post: an article on X with 7.6 million views. It makes big claims about the brain, and cites nothing.',
  title: 'Its big idea: repetition physically rewires your brain. We each tested one of its claims against primary research.',
  source: 'The author, “alexei,” lists no scientific credentials, and the post links no studies. (Click.) So we rated its reliability as low.',
  claims: 'Ishaan: adults keep making new neurons in the hippocampus. Chris: exercising before or during learning boosts retention. Jerry: doing hard things grows a willpower region. Ishaan first.',
  hippo: 'ISHAAN. The post says new neurons keep being born in the adult hippocampus. If so, it happens here, in the dentate gyrus.',
  paper: 'ISHAAN. Knoth and colleagues studied hippocampus tissue from 54 people after death, aged zero to 100, stained for doublecortin, or DCX: a protein made by newly developing neurons.',
  fig9: 'ISHAAN. This is Figure 9. (Click.) Across is age, one day to 94 years. Up is the density of DCX cells. Both are log scales. (Click.) Each diamond is one person. (Click.) The line falls steadily, r of minus 0.95: hundreds per square millimetre in newborns, single digits in older adults. The authors conclude DCX cells decline exponentially with age, but that their data cannot prove or disprove neurogenesis.',
  fig7: 'ISHAAN. Figure 7H: one cell from a 100-year-old, with DCX plus two other markers of a maturing neuron. (Click.) But DCX alongside markers of actual cell division was not found past age 65.',
  verdict1: 'ISHAAN. So: suggestive, not settled. The markers are in the hippocampus at every age, as the post says. But a marker is indirect evidence, and the authors are more cautious than “research shows it continues.”',
  next: 'ISHAAN. The open question: are an old adult’s DCX cells newly born, or have they lingered for years? (Click.) My experiment: give young and old rodents one dose of BrdU, which tags only cells dividing that day, then track how long those cells stay DCX-positive. Over to Chris.',
  c2: 'CHRIS. The post says exercising before or during learning helps you retain more, by releasing acetylcholine and norepinephrine from these nuclei. No study is cited, so I found one that tested the timing.',
  frith: 'CHRIS. Frith and colleagues randomly assigned 88 young adults to four groups: run then learn, sit then learn, run while learning, or learn then run. (Click.) Everyone took the same 15-word memory test, including recall after a 20-minute delay.',
  fig3: 'CHRIS. That delayed recall is Figure 3. (Click.) Across are the four groups. Up is words recalled, out of 15. (Click.) Each circle is one person, each bar a group average. (Click.) Exercise-first averaged about 11 words, against about 9 for sitting or exercising during: a significant but modest gap. The authors conclude that exercise before learning, not during or after, enhanced long-term memory.',
  score: 'CHRIS. But that is the best case. Of seven memory tests, exercising first came out ahead on two, and exercising during learning never beat sitting.',
  verdict2: 'CHRIS. So: modest support, for one part. Exercising first helped in a randomized trial. But it was one session of word lists, the “during learning” half failed, and no neurotransmitter was measured.',
  next2: 'CHRIS. We still do not know whether a few minutes is enough, or how long any window lasts. (Click.) My experiment: three minutes of cycling or sitting, then a real lesson five minutes or two hours later, tested the next day. Over to Jerry.',
  c3: 'JERRY. The post says the anterior midcingulate cortex, the aMCC, physically grows when you do things you do not want to do. (Click.) It sits here, on the inner surface of the brain. No study is cited.',
  parv: 'JERRY. Parvizi and colleagues stimulated the aMCC in two epilepsy patients with implanted electrodes. (Click.) Both felt a challenge coming and a determination to overcome it. The authors conclude the aMCC evokes a “will to persevere.” But nobody measured its size.',
  sun: 'JERRY. Sun and colleagues scanned 17 superagers: older adults with young-adult memory. (Click.) Their aMCC was as thick as young adults’, and a thicker aMCC went with better memory. But each person was scanned once, and persistence was never measured.',
  leap: 'JERRY. So one study shows function, the other a correlation with structure. (Click.) The post’s claim, that doing hard things makes the aMCC grow, is a third thing neither study tested.',
  verdict3: 'JERRY. So: overstated, not refuted. The aMCC is tied to perseverance. But two patients and one-time scans cannot show growth, or cause.',
  next3: 'JERRY. The open question: does effort change the aMCC at all? (Click.) An experiment: scan adults, randomly assign weeks of hard or easy tasks, then rescan. If only the hard-task group’s aMCC thickens, that is the first direct evidence. (This experiment is a suggested draft. Jerry, swap in your own if you prefer.)',
  verdict: 'Overall: a compelling story with no citations. New neurons: suggestive, but overstated. Exercise: modest support, for one part. Willpower: never tested. In all three cases, the studies claim less than the post does.',
  end: 'Thank you. Questions? LIKELY QUESTIONS. Ishaan, why rodents if the claim is about humans? BrdU cannot be given to healthy people, so the experiment tests whether the marker the human data rely on really means a new neuron. Ishaan, did the authors say neurogenesis declines? They say DCX cells decline exponentially with age, and that their data alone cannot prove or disprove neurogenesis. Chris, did the study measure acetylcholine or norepinephrine? No. No neurotransmitter was measured, and exercising during learning did not help. Jerry, is the willpower claim false? Not shown false, just untested: one study is about function in two patients, the other is a one-time scan.',
};

// Pacing: where the talk should be when each slide starts, for a 6-minute limit (questions start by 5:45).
const fmtClock = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
const DUE = (() => {
  const words = k => NOTES[k].replace(/\((?:Click|This experiment)[^)]*\)|^[A-Z]+\. /g, '').trim().split(/\s+/).length;
  const spoken = ORDER.filter(k => k !== 'end'), total = spoken.reduce((n, k) => n + words(k), 0), due = {}; let acc = 0;
  spoken.forEach(k => { due[k] = acc / total * 345; acc += words(k); });
  due.end = 345;
  return due;
})();

// Diamond centres in Fig. 9, as % of the image (measured from the figure file).
const DIAMONDS = [[14.1,16.8],[18.5,15.5],[28.8,21.3],[39.6,23.7],[40.0,17.7],[40.9,21.7],[49.7,24.0],[51.8,23.7],[54.1,34.2],[55.8,34.8],[58.8,47.3],[60.4,43.5],[62.1,40.2],[63.2,43.8],[64.1,40.0],[64.2,49.8],[65.6,41.7],[69.8,48.7],[71.2,45.7],[71.6,52.8],[72.8,47.7],[73.0,50.8],[73.4,45.0],[74.0,56.7],[74.8,54.2],[75.1,49.3],[75.9,44.5],[76.6,46.5],[77.4,54.3],[77.6,57.8],[78.2,50.8],[79.9,56.0],[80.7,62.0],[81.0,50.0],[82.3,51.8],[82.5,57.5],[83.1,62.0]];

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

// ---- build small pieces of DOM
$('#rings').innerHTML = DIAMONDS.map((d, i) => `<i class="ring" style="left:${d[0]}%;top:${d[1]}%;--i:${i}"></i>`).join('');
$$('[data-words]').forEach(el => {
  let i = 0;
  [...el.childNodes].forEach(n => {
    if (n.nodeType === 3) {
      const frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(part => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
        const s = document.createElement('span'); s.className = 'w'; s.style.setProperty('--i', i++); s.textContent = part; frag.appendChild(s);
      });
      n.replaceWith(frag);
    } else if (n.nodeType === 1) { n.classList.add('w'); n.style.setProperty('--i', i++); }
  });
});

// ---- world (the deck still works as flat slides if WebGL is unavailable)
let world = { go() {}, progress: () => 0, pointer() {}, project: () => null };
import('./world.js').then(m => {
  world = m.createWorld($('#world'), { reducedMotion });
  if (idx >= 0) world.go(BEATS[idx][2], worldParams(idx), 0);
}).catch(e => console.warn('3D world unavailable', e));

const scenes = $$('[data-scene]');
const paper = $('#paper'), bar = $('#bar'), count = $('#count'), hint = $('#hint'), notes = $('#notes'), clock = $('#clock');
let idx = -1, enterTimer = 0;

// Talk timer: starts on the first click, stops on the questions slide, resets on the first slide. T hides it.
let t0 = 0, tStop = 0;
function tick() {
  const s = t0 ? ((tStop || performance.now()) - t0) / 1000 : 0;
  clock.textContent = fmtClock(s) + ' / 6:00';
  clock.classList.toggle('warn', s >= 330 && s < 360);
  clock.classList.toggle('over', s >= 360);
}
setInterval(tick, 250);

let S = 1;
function fit() {
  const s = S = Math.min(innerWidth / 1600, innerHeight / 900);
  document.documentElement.style.setProperty('--s', s.toFixed(4));
}
addEventListener('resize', fit); fit();

// What the 3D world shows on each beat: which structures are lit, and how.
function worldParams(i) {
  const [scene, step] = BEATS[i];
  switch (scene) {
    case 'post': case 'title': case 'source': return { brain: 1, spin: 1, med: 0.1 };
    case 'claims': return { brain: 0.7, spin: 0.7, h1: 1.4, h2: 1.4, am: 1.5, nb: 1.5, med: 0.12 };
    case 'hippo': return { sec: 1 };
    case 'paper': return { sec: 1, dcx: 1 };
    case 'fig9': case 'fig7': return { sec: 1, dcx: 1 };
    case 'verdict1': case 'next': return { sec: 0.5, dcx: 0.45 };
    // claim 2: the two sources of the neuromodulators, then (for the trial) one synapse bathed in them
    case 'c2': return { brain: 0.72, spin: 0.3, nb: 2.2, med: 0.06 };
    case 'frith': return { syn: 0.7, mod: 0.75 };
    case 'fig3': return { syn: 0.5, mod: 0.5 };
    case 'score': return { syn: 0.5, mod: 0.5 };
    case 'verdict2': return { syn: 0.45, mod: 0.5 };
    case 'next2': return { syn: 0.5, mod: 0.6 };
    // claim 3: whole brain, the midline cut, the electrode and its network, then a close-up
    case 'c3': return step === 0 ? { brain: 0.8, spin: 0.35, am: 1.7, med: 0.15 } : { brain: 0.8, am: 1.9, med: 1, cut: 1 };
    // the electrode sits there first, then the current comes on
    case 'parv': return { brain: 0.7, am: 1.7, med: 0.9, cut: 1, elec: 1, stim: step === 1 ? 1 : 0 };
    case 'sun': return { brain: 0.75, am: 2.3, med: 1.1, cut: 1 };
    case 'leap': return { brain: 0.7, am: step === 1 ? 2.5 : 1.8, med: 0.9, cut: 1, elec: step === 0 ? 1 : 0, stim: step === 0 ? 1 : 0 };
    case 'verdict3': return { brain: 0.55, am: 1.5, med: 0.7, cut: 1 };
    case 'next3': return { brain: 0.75, spin: 0.6, am: 1.7, med: 0.15 };
    case 'verdict': return { brain: 0.75, spin: 0.8, h1: 1.3, h2: 1.3, am: 1.4, nb: 1.3, med: 0.12 };
    case 'end': return { brain: 1, morph: 1 };
  }
  return {};
}

function countUp(c) {
  const target = parseFloat(c.dataset.count), suf = c.dataset.suffix || '', t0 = performance.now(), dur = reducedMotion ? 1 : 1500;
  (function tick() { const p = Math.min(1, (performance.now() - t0) / dur), e = 1 - Math.pow(1 - p, 3); c.textContent = (target * e).toFixed(1) + suf; if (p < 1) requestAnimationFrame(tick); })();
}
function runEffects(el) {
  (el.matches('[data-count]') ? [el] : $$('[data-count]', el)).forEach(countUp);
  if (el.dataset.type !== undefined) {
    $$('[data-count]', el.closest('[data-scene]')).forEach(countUp);
    const text = el.dataset.type; let n = 0; el.innerHTML = '<span></span><i class="caret"></i>';
    const out = el.firstChild; clearInterval(el._t);
    if (reducedMotion) { out.textContent = text; return; }
    const start = performance.now();   // paced by the clock, so a slow machine still finishes the line on time
    el._t = setInterval(() => { n = Math.min(text.length, Math.floor((performance.now() - start) / 34) + 1); out.textContent = text.slice(0, n); if (n >= text.length) clearInterval(el._t); }, 34);
  }
}

function applyHud(scene, step) {
  scenes.forEach(sc => {
    const on = sc.dataset.scene === scene;
    sc.classList.toggle('active', on);
    if (on) sc.dataset.step = step;
    $$('[data-in]', sc).forEach(el => {
      const a = +el.dataset.in, o = el.dataset.out === undefined ? Infinity : +el.dataset.out;
      const show = on && step >= a && step < o, was = el.classList.contains('on');
      el.classList.toggle('on', show);
      el.classList.toggle('off', on && step >= o);
      el.classList.toggle('now', on && step === a);
      if (show && !was) runEffects(el);
    });
  });
}

function go(i, instant) {
  i = Math.max(0, Math.min(BEATS.length - 1, i));
  if (i === idx) return;
  const prevScene = idx >= 0 ? BEATS[idx][0] : null;
  const back = i < idx;
  idx = i;
  if (i === 0) { t0 = 0; tStop = 0; }
  else if (!instant) { if (!t0) t0 = performance.now(); tStop = i === BEATS.length - 1 ? (tStop || performance.now()) : 0; }
  tick();
  const [scene, step, camKey, dur] = BEATS[i];
  const changed = scene !== prevScene;
  let flight = dur;
  if (back) flight = changed ? 2.2 : Math.min(Math.max(dur, 0.8), 2.2);
  else if (changed) flight = Math.max(dur, 1.6);
  else if (dur === 0) flight = 0.8;
  if (instant) flight = 0;
  world.go(camKey, worldParams(i), flight);
  paper.classList.toggle('gone', scene !== 'post');
  clearTimeout(enterTimer);
  if (changed && !instant && !reducedMotion) {
    applyHud('__none__', 0);
    enterTimer = setTimeout(() => applyHud(scene, step), Math.min(1500, flight * 420));
  } else applyHud(scene, step);
  bar.style.width = (i / (BEATS.length - 1) * 100) + '%';
  count.textContent = String(i + 1).padStart(2, '0') + ' / ' + BEATS.length;
  hint.classList.toggle('hide', i > 1);
  notes.innerHTML = '<b>Speaker notes · ' + (scene === 'end' ? 'questions by ' : 'start this slide by ') + fmtClock(DUE[scene] || 0) + ' · N to hide</b>' + (NOTES[scene] || '');
  const name = step ? scene + '-' + (step + 1) : scene;
  if (location.hash !== '#' + name) { try { location.replace('#' + name); } catch (e) { /* hash routing unavailable */ } }
}
const next = () => go(idx + 1), back = () => go(idx - 1);

function fromHash() {
  const m = /^#?([a-z0-9]+?)(?:-(\d+))?$/.exec(location.hash || '');
  if (!m) return 0;
  const step = m[2] ? +m[2] - 1 : 0;
  const i = BEATS.findIndex(b => b[0] === m[1] && b[1] === step);
  return i < 0 ? Math.max(0, BEATS.findIndex(b => b[0] === m[1])) : i;
}

addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const k = e.key;
  if (k === 'ArrowRight' || k === 'ArrowDown' || k === 'PageDown' || k === ' ' || k === 'Enter') { e.preventDefault(); next(); }
  else if (k === 'ArrowLeft' || k === 'ArrowUp' || k === 'PageUp' || k === 'Backspace') { e.preventDefault(); back(); }
  else if (k === 'Home') go(0);
  else if (k === 'End') go(BEATS.length - 1);
  else if (k === 'n' || k === 'N') notes.classList.toggle('show');
  else if (k === 't' || k === 'T') clock.classList.toggle('hide');
  else if (k === 'f' || k === 'F') {
    try { (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {}); } catch (err) { /* not allowed here */ }
  }
});
addEventListener('click', e => {
  if (e.target.closest('a, #notes')) return;
  next();
});
addEventListener('pointermove', e => world.pointer(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1));
addEventListener('hashchange', () => go(fromHash(), true));

// Age readout follows the camera down the lifespan corridor (log scale, like Fig. 9).
function fmtAge(p) {
  const lo = Math.log10(1 / 365), hi = Math.log10(94), y = Math.pow(10, lo + (hi - lo) * p);
  if (y < 1 / 12) { const d = Math.max(1, Math.round(y * 365)); return d + (d === 1 ? ' day' : ' days'); }
  if (y < 1) { const m = Math.max(1, Math.round(y * 12)); return m + (m === 1 ? ' month' : ' months'); }
  const n = Math.round(y); return n + (n === 1 ? ' year' : ' years');
}
(function ageLoop() {
  requestAnimationFrame(ageLoop);
})();

// Anatomy labels follow their structure on screen.
const tags = $$('.tag').map(el => ({ el, scene: el.closest('[data-scene]').dataset.scene, anchor: el.dataset.anchor }));
(function tagLoop() {
  requestAnimationFrame(tagLoop);
  if (idx < 0) return;
  const scene = BEATS[idx][0], ox = (innerWidth - 1600 * S) / 2, oy = (innerHeight - 900 * S) / 2;
  for (const t of tags) {
    if (t.scene !== scene) continue;
    const q = world.project(t.anchor); if (!q) continue;
    t.el.style.transform = `translate(${((q.x * innerWidth - ox) / S).toFixed(1)}px,${((q.y * innerHeight - oy) / S).toFixed(1)}px)`;
    t.el.style.visibility = q.front ? 'visible' : 'hidden';
  }
})();

go(fromHash(), true);
// expose for testing
window.__deck = { go, count: BEATS.length, beats: BEATS };
