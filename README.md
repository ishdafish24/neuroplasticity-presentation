# Does repetition really rewire your brain?

A 3D, click-through presentation for a biology group project: a fact-check of the viral X article
"Neuroplasticity: How Repetition Quietly Decides Who You Become" against primary research.

- Claim 1 · adult hippocampal neurogenesis · Knoth et al. 2010, PLOS ONE
- Claim 2 · exercise and learning · Frith, Sng & Loprinzi 2017, Eur J Neurosci
- Claim 3 · willpower and the anterior midcingulate cortex · Parvizi et al. 2013, Neuron; Sun et al. 2016, J Neurosci

## Presenting

Click, Space or → to advance · ← to go back · N for speaker notes · F for full screen.
Each beat has its own address (for example `#fig3-3`), so a link can open on any slide.

## How it is built

A static site with no build step: `index.html` holds the slide text, `css/deck.css` the styles,
`js/app.js` the beats, speaker notes and navigation, and `js/world.js` the three.js particle brain
and camera moves. three.js loads from jsDelivr and the fonts from Google Fonts.

To preview locally: `python3 -m http.server` in this folder, then open http://localhost:8000.

## Deploying on Vercel

Import this repository at vercel.com/new. Framework preset: **Other**. Leave the build command
and output directory empty, then Deploy.

Figures 9 and 7H are from Knoth et al. 2010 (CC BY). Figure 3 is from Frith, Sng & Loprinzi 2017
and is shown with citation for educational commentary.
