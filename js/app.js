// Deck controller: beats, HUD reveals, navigation, notes. The 3D world lives in world.js.

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// [scene, step, camera key, flight seconds]
const BEATS = [
  ['post', 0, 'post', 0], ['post', 1, 'post', 0],
  ['title', 0, 'title', 3],
  ['source', 0, 'source', 2.6], ['source', 1, 'source', 0], ['source', 2, 'source', 0], ['source', 3, 'source', 0],
  ['claims', 0, 'claims', 2.8], ['claims', 1, 'claims1', 2.4],
  ['hippo', 0, 'hippo', 3.8],
  ['paper', 0, 'paper', 2.6], ['paper', 1, 'paper', 1.4], ['paper', 2, 'paper', 0],
  ['fig9', 0, 'fig9', 4.6], ['fig9', 1, 'fig9', 0], ['fig9', 2, 'fig9', 0], ['fig9', 3, 'fig9', 0], ['fig9', 4, 'fig9', 0],
  ['fig7', 0, 'fig7', 3], ['fig7', 1, 'fig7', 0], ['fig7', 2, 'fig7', 0],
  ['verdict1', 0, 'verdict1', 2.8], ['verdict1', 1, 'verdict1', 0],
  ['next', 0, 'next', 2.6], ['next', 1, 'next', 0],
  ['c2', 0, 'c2a', 3.8], ['c2', 1, 'c2b', 3.4],
  ['frith', 0, 'frith', 2.6], ['frith', 1, 'frith', 0], ['frith', 2, 'frith', 0],
  ['fig3', 0, 'fig3', 2.6], ['fig3', 1, 'fig3', 0], ['fig3', 2, 'fig3', 0], ['fig3', 3, 'fig3', 0], ['fig3', 4, 'fig3', 0],
  ['score', 0, 'score', 2.6], ['score', 1, 'score', 0],
  ['verdict2', 0, 'verdict2', 2.6], ['verdict2', 1, 'verdict2', 0],
  ['next2', 0, 'next2', 2.6], ['next2', 1, 'next2', 0],
  ['c3', 0, 'c3a', 3.8], ['c3', 1, 'c3b', 2.6],
  ['parv', 0, 'parv', 2.6], ['parv', 1, 'parv', 0], ['parv', 2, 'parv', 0], ['parv', 3, 'parv', 0],
  ['sun', 0, 'sun', 2.6], ['sun', 1, 'sun', 0], ['sun', 2, 'sun', 0],
  ['leap', 0, 'leap', 2.6], ['leap', 1, 'leap', 0], ['leap', 2, 'leap', 0],
  ['verdict3', 0, 'verdict3', 2.6], ['verdict3', 1, 'verdict3', 0],
  ['next3', 0, 'next3', 2.8], ['next3', 1, 'next3', 0],
  ['verdict', 0, 'verdict', 3],
  ['end', 0, 'end', 3.4],
];
const ORDER = ['post', 'title', 'source', 'claims', 'hippo', 'paper', 'fig9', 'fig7', 'verdict1', 'next', 'c2', 'frith', 'fig3', 'score', 'verdict2', 'next2', 'c3', 'parv', 'sun', 'leap', 'verdict3', 'next3', 'verdict', 'end'];

const NOTES = {
  post: 'Our media source was a social media post: a long article on X with about 7.6 million views. It makes big claims about how the brain changes, and gives no sources. So we checked it.',
  title: 'The post’s big idea is that repetition physically rewires your brain and so decides who you become. We each took one of its claims and tested it against primary research: Ishaan on new neurons, Chris on exercise and learning, Jerry on willpower.',
  source: 'The author goes by “alexei.” The bio just says “just a person” and tags a trading platform. No scientific credentials are listed, and X lets anyone post anything. The article names real scientists and real studies, like the London taxi drivers, but never cites or links one, and its willpower claim is retold secondhand from a conversation between Andrew Huberman and David Goggins. To be fair, the author knows some neuroscience: the post describes Hebbian plasticity and admits that rewiring takes weeks to months. But it is written to be shared, not to be rigorous, so we rated its reliability as low.',
  claims: 'Claim one, Ishaan: adults still grow new neurons in the hippocampus. Claim two, Chris: exercising before or during learning makes you retain more, because of acetylcholine and norepinephrine. Claim three, Jerry: willpower works like a muscle, and doing hard things physically grows the anterior midcingulate cortex. The labels show where each claim lives in the brain. Ishaan starts with claim one.',
  hippo: 'Before the research, a quick map of where we are. We have flown into the hippocampus, and this is a slice through it. It is the circuit we drew in class: signals come in from the entorhinal cortex to the dentate gyrus, then CA3, then CA1. If the adult brain makes new neurons, it happens here, in the dentate gyrus.',
  paper: 'I used a peer-reviewed paper by Knoth and colleagues in PLOS ONE. You cannot watch neurons being born in a living person, so they used hippocampus tissue from 54 people after death, aged newborn to 100. (Click.) The main method was immunofluorescence: antibodies with fluorescent labels that stick to specific proteins. The key one is doublecortin, or DCX, which developing neurons make. Those are the green cells on the inner edge of the layer. (Click.) A Western blot confirmed the antibody detects DCX protein, and in situ hybridization showed DCX mRNA is there too.',
  fig9: 'As we fly down the dentate gyrus, watch the green DCX cells thin out. That is the finding, and this is the data: Figure 9. (Click.) The x-axis is age, from one day old to 94 years, on a log scale. (Click.) The y-axis is the density of DCX-positive cells per square millimetre of the dentate gyrus, also on a log scale, so each grey band is a tenfold change. (Click.) Each green diamond is one person, 45 people in total, and the regression line falls steadily, with r of minus 0.95 and p of 0.0001, a very strong negative correlation. (Click.) So the takeaway: hundreds of cells per square millimetre in newborns, single digits in many older adults. The figure supports “it continues,” but what continues in adults is a small fraction of what a baby has.',
  fig7: 'Figure 7H is a single cell from a 100-year-old. Green is DCX. Red is calretinin, which marks neurons that have just stopped dividing and are maturing. Blue is Prox1, which is specific to granule cells of the dentate gyrus. All three overlap in one cell, which is what a newly maturing granule neuron should look like. (Click.) But here is the catch. DCX together with markers of actual cell division was not found after age 38 for Ki67, or after 65 for Mcm2. Those are detection limits in this sample, not proven stop dates, but the evidence for new cells being born in old age is weaker.',
  verdict1: 'Was the claim supported? Partly. The markers are there across the whole lifespan, in the hippocampus, as the post says. But the evidence is indirect: a stain suggests a developing neuron, it does not prove one was just born. Each person was sampled once, after death, so nobody was followed over time. The post says “research shows” as if it is settled, and the paper never tests memory, habits or personality, which is the post’s real point.',
  next: 'What remains unknown: whether these cells become working neurons, whether they matter for human memory, and whether they relate to habits, personality or the taxi drivers’ larger hippocampus. (Click.) An experiment: randomly assign adult rodents to a control group or a group with neurogenesis reduced by an inducible genetic switch in adulthood. Label dividing cells with BrdU. Train on a water maze for several days, then run a probe trial. Count BrdU-positive cells that also carry a neuronal marker, and control for movement, vision and motivation. If the reduced group remembers worse, new neurons contribute to spatial memory in rodents. It still would not prove it in humans. Over to Chris.',
  c2: 'CHRIS. The post says people who exercise before or during learning retain more, and that there is a learning window in the few hours after intense exercise. Its mechanism is a release of acetylcholine and norepinephrine. The post names the nucleus basalis as the source of acetylcholine; norepinephrine mainly comes from the locus coeruleus in the brainstem. (Click.) We fly to a single synapse, because this ties to class: both neuromodulators can influence long-term potentiation. The author credits Andrew Huberman but cites no research, so I looked for a study that actually tested the timing.',
  frith: 'CHRIS. I used a randomized controlled trial by Frith, Sng and Loprinzi in the European Journal of Neuroscience. 88 healthy young adults were randomly split into four groups of 22. The key comparison: one group ran on a treadmill for 15 minutes, building up to all-out effort, rested five minutes, then learned. The control group just sat for 20 minutes, then learned. (Click.) Two more groups tested the timing: one ran while learning, and one learned first and ran afterwards. (Click.) Everyone took the same word test, the RAVLT: hear 15 words and recall them, five times. Then a second list, and recall the first again. Then recall the first list after 20 minutes, which is Figure 3. The next day by phone they were asked whether they recognised each word and which list it came from.',
  fig3: 'CHRIS. This is Figure 3. One: across the bottom are the four groups: exercise before learning, control, exercise during, exercise after. Two: the y-axis is how many of the 15 words they recalled after the 20-minute delay. Three: every circle is one person, 22 in each group, and the thick bar is the group average. Four: the exercise-before group’s average is the highest, about 11 words, compared with about 9 for sitting and for exercising during. Those differences were significant: P of 0.01 against control and 0.004 against exercise-during, with P of 0.02 across all four groups. So this is the strongest support for the post, but look at how much the circles overlap: it is a modest edge.',
  score: 'CHRIS. Figure 3 is the best case. Here is every test in the paper. Immediate recall on the first try: no difference. How fast they learned over five rounds: no difference. Recall after a competing list: no difference. Recall after 20 minutes: exercise-first was better. Next day, recognising the words: no difference. Next day, remembering which list a word came from: exercise-first beat the other two exercise groups, but a win over sitting was not reported. And remembering to phone back at the agreed time, the prospective memory test: no difference. (Click.) So exercising first came out ahead on two of seven tests, and exercising during learning never beat sitting. In fact it tended to be the worst group.',
  verdict2: 'CHRIS. So the claim gets modest support for one part. What holds up: exercising before learning improved recall 20 minutes later in a randomized trial. What limits it: 88 young adults around 22 years old from a convenience sample, one session, word lists only, and many comparisons with no correction for multiple testing, so some results could be chance. Where the post overreaches: the “during learning” half of its claim showed no benefit. The study never measured acetylcholine or norepinephrine; it only cites earlier work suggesting exercise may raise norepinephrine. And the protocol was a 15-minute run and five minutes of rest, not “a few minutes” of movement and a window lasting hours.',
  next2: 'CHRIS. What we still do not know: whether a few minutes is enough, how long any window lasts, whether those two neurotransmitters are really responsible, and whether this helps real learning rather than word lists. (Click.) My experiment: randomly assign people to three minutes of heavy cycling, moderate cycling, or sitting. In each group, half watch a 10-minute lesson on an unfamiliar machine five minutes later, and half watch it two hours later. The next day, everyone explains how the machine works from memory. That tests the post’s actual advice: a short burst, focused learning, and a window of hours. Over to Jerry.',
  c3: 'JERRY. The post claims the anterior midcingulate cortex, the aMCC, physically grows when you do things you do not want to do, like resisting temptation or pushing through a workout you dread. It adds that the region is smaller in people who avoid discomfort and larger in athletes and in older adults who do exceptionally well on cognitive tests. It calls willpower a muscle with a name and a location. This links to class: repeated behaviour can physically remodel the brain, as in the taxi driver study. (Click.) Here is the region, on the inner surface of the brain just above the corpus callosum. But no study is cited. The claim is retold from a conversation between Andrew Huberman and David Goggins. So I went to the primary research.',
  parv: 'JERRY. First, Parvizi and colleagues, 2013, in Neuron. They asked what a person experiences when the aMCC is activated. Two patients with epilepsy already had electrodes implanted to find where their seizures started. The researchers delivered a mild current to the aMCC, compared it with sham trials at zero milliamps, and had the patients describe what they felt. (Click.) With real stimulation, both patients felt a challenge coming and a determination to overcome it. One said “push harder, push harder.” No such response was reported in sham trials or when other sites nearby were stimulated. (Click.) Their bodies responded too. This chart is ours, drawn from the numbers in the paper. Each row is a patient, and each dot is their average heart rate after one kind of trial. It climbs from sham trials, to low current, to real stimulation. But it rests on a handful of trials with no statistical test. (Click.) Resting-state fMRI then showed the site sits at a hub of the emotional salience network, reaching the frontoinsular cortex, the frontal pole and subcortical regions. So the aMCC is tied to perseverance. But nothing here measures its size, or shows that perseverance makes it grow.',
  sun: 'JERRY. Second, Sun and colleagues, 2016, in the Journal of Neuroscience. They studied superagers: adults aged 60 to 80 whose memory matches young adults. 17 superagers, 23 typical older adults, and 41 young adults aged 18 to 35 each had one structural MRI scan, and the researchers measured cortical thickness. (Click.) The superagers’ aMCC was as thick as the young adults’, while typical older adults’ was thinner. (Click.) Across the older adults, a thicker aMCC went with better memory. That supports the post’s line about sharp older adults. But the real finding is that the aMCC thins less with age in superagers, not that it is “measurably larger.” And the study never measured persistence or tolerance of discomfort, and scanned each person only once.',
  leap: 'JERRY. Put side by side. Parvizi shows function: stimulate the aMCC and people feel the will to persevere, in two patients. (Click.) Sun shows structure: a thicker aMCC goes with better memory in old age, as a correlation. (Click.) The post’s claim is a third thing: that doing hard things causes the aMCC to grow. It combines a function study and a structure study into a causal claim that neither one tested.',
  verdict3: 'JERRY. So the claim is overstated rather than refuted. What holds up: the aMCC is tied to perseverance, and older adults with excellent memory keep a thicker one. What limits it: Parvizi had only two patients, both with epilepsy, so they may not represent a healthy brain, and the current spreads along the network, so the effect cannot be pinned on the aMCC alone. Sun scanned each person once, so it cannot show growth or cause and effect. Where the post overreaches: neither study measured persistence, discomfort avoidance or growth. Neither study confirms or contradicts the growth claim, because no study has tested it.',
  next3: 'JERRY. Open questions, some raised by Parvizi’s own paper: does persistence change the aMCC at all? Are these differences innate, or can behaviour or training change them? Does a thicker aMCC cause better memory or just accompany it? And were superagers always this way, since nobody followed them over time? (Click.) An experiment that would test the claim directly: scan healthy adults and measure aMCC thickness and persistence on a hard task. Randomly assign them to weeks of deliberately hard, unwanted tasks or equally long easy ones. Then rescan and retest. If the aMCC thickens and persistence rises only in the hard-task group, that would be the first direct evidence for the post. (This experiment is a suggested draft. Jerry, swap in your own if you prefer.)',
  verdict: 'Putting it together: the post tells a compelling story but gives no sources, and the primary research is more cautious every time. New neurons: suggestive, but overstated. Exercise: modest support, and only for exercising before learning. Willpower as a muscle: overstated, because nobody has tested whether effort grows the aMCC. In all three, the post turns a narrow or indirect finding into a confident rule.',
  end: 'Likely questions. Ishaan: why not study living people? New neurons cannot be imaged directly in a living human brain, and DCX is indirect evidence, not proof. Chris: did the study measure acetylcholine? No, no neurotransmitter was measured, and exercising during learning did not help. Jerry: so is the willpower claim false? Not shown to be false, just untested: one study is about function in two patients, the other is a one-time scan.',
};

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
const paper = $('#paper'), bar = $('#bar'), count = $('#count'), hint = $('#hint'), notes = $('#notes');
let idx = -1, enterTimer = 0;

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
    case 'claims': return step === 0 ? { brain: 0.7, spin: 0.7, h1: 1.4, h2: 1.4, am: 1.5, nb: 1.5, med: 0.12 } : { brain: 0.5, h1: 2, h2: 0.15, am: 0.15, med: 0.05 };
    case 'hippo': return { sec: 1 };
    case 'paper': return { sec: 1, dcx: step >= 1 ? 1 : 0 };
    case 'fig9': case 'fig7': case 'verdict1': case 'next': return { sec: 1, dcx: 1 };
    // claim 2: the two sources of the neuromodulators, then one synapse bathed in them
    case 'c2': return step === 0 ? { brain: 0.72, spin: 0.3, nb: 2.2, med: 0.06 } : { syn: 1, mod: 1 };
    case 'frith': return { syn: 0.55, mod: 0.6 };
    case 'fig3': return { syn: 0.5, mod: 0.5 };
    case 'score': return step === 0 ? { syn: 1, mod: 1 } : { syn: 0.5, mod: 0.5 };
    case 'verdict2': return { syn: 0.45, mod: 0.5 };
    case 'next2': return { syn: 0.5, mod: 0.6 };
    // claim 3: whole brain, the midline cut, the electrode and its network, then a close-up
    case 'c3': return step === 0 ? { brain: 0.8, spin: 0.35, am: 1.7, med: 0.15 } : { brain: 0.8, am: 1.9, med: 1, cut: 1 };
    // the electrode sits there first, then the current comes on, then (at rest) the network it is wired to
    case 'parv': return { brain: 0.7, am: 1.7, med: 0.9, cut: 1, elec: 1, stim: step === 1 || step === 2 ? 1 : 0, net: step === 3 ? 1 : 0 };
    case 'sun': return { brain: 0.75, am: 2.3, med: 1.1, cut: 1 };
    case 'leap': return { brain: 0.7, am: step === 1 ? 2.7 : 1.8, med: 0.9, cut: 1, elec: step === 0 ? 1 : 0, stim: step === 0 ? 1 : 0 };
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
    el._t = setInterval(() => { out.textContent = text.slice(0, ++n); if (n >= text.length) clearInterval(el._t); }, 34);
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
  notes.innerHTML = '<b>SPEAKER NOTES · N TO HIDE</b>' + (NOTES[scene] || '');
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
