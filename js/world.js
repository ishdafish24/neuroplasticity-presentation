// The 3D world, as an anatomical tour (stylised, not to scale):
//   1. a point-cloud brain at the origin (anterior = -x, up = +y, left hemisphere = +z)
//      with both hippocampi, the corpus callosum, the cingulate gyrus and the aMCC inside it
//   2. a slice through the hippocampus (entorhinal cortex -> dentate gyrus -> CA3 -> CA1),
//      whose dentate gyrus extends back as a long tunnel of granule cells: the "lifespan" flight
//   3. one synapse (axon terminal, cleft, dendritic spine), bathed in neuromodulators for claim 2
//   plus, on the brain: nucleus basalis and locus coeruleus (claim 2), and a depth electrode
//   stimulating the aMCC with the network it is wired to (claim 3)
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
function rng32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// Stains on a glass slide: each colour is the light a stain absorbs; shaders output what passes through.
const ink = (hex, k = 1) => [(1 - (hex >> 16 & 255) / 255) * k, (1 - (hex >> 8 & 255) / 255) * k, (1 - (hex & 255) / 255) * k];
const GREEN = ink(0x5a2a8c), RED = ink(0xb0126a), BLUE = ink(0x1d4f91), AMBER = ink(0x8a5300);   // Nissl violet, eosin, hematoxylin, DAB
const COOL = [ink(0x8d86ad, 0.55), ink(0x7f8fb0, 0.55), ink(0x9a88b0, 0.55), ink(0x8a9ab8, 0.55)];
const TISSUE = ink(0x6f6894), TISSUE2 = ink(0x6a5c96), DARK = ink(0x18162b), FIBRE = ink(0x3c3756);

// ---- layout
const SEC_O = V(21, 6, -160), SEC_K = 1.5;                 // hippocampal slice: local 2D -> world
const sec = (x, y, z = 0) => V(SEC_O.x + SEC_K * x, SEC_O.y + SEC_K * y, SEC_O.z + z);
const R_DG = 16.5, Z0 = -160, Z1 = -470, A0 = 50, A1 = 310; // dentate gyrus: a C-shaped tunnel around the z axis
const CELL = V(14.6 * Math.cos(75 * Math.PI / 180), 14.6 * Math.sin(75 * Math.PI / 180), Z1 - 6);
const SYN = V(160, 0, -160), PB = SYN.clone().add(V(-5.5, 4.5, 0)), PS = SYN.clone().add(V(2.5, -3.2, 0));
const BC = V(0, 1, 0), HIPPO_L = V(4, -7, 12), AMCC = V(-7.2, 11.5, 0);
const NB = V(-7, -4, 6), LC = V(9.6, -13, 1.3);                      // nucleus basalis, locus coeruleus (left side)
const E_TIP = V(-7.2, 11.5, -1.6), E_OUT = V(-10.5, 15.5, -25);        // depth electrode, inserted from the side
const NET = { fi: V(-12, 0, -15), fp: V(-27, 6, -6), sc: V(-3, -6, -5) }; // frontoinsular, frontal pole, subcortical

// Aim a camera at C so that world point P lands at screen fraction (u, v) of a 16:9 frame.
function aim(C, P, u, v, fov) {
  const L = P.clone(), up0 = V(0, 1, 0);
  for (let i = 0; i < 5; i++) {
    const f = L.clone().sub(C).normalize(), r = f.clone().cross(up0).normalize(), up = r.clone().cross(f);
    const rel = P.clone().sub(C), d = rel.dot(f), hh = Math.tan(fov * Math.PI / 360) * d, hw = hh * 16 / 9;
    L.addScaledVector(r, -((2 * u - 1) * hw - rel.dot(r))).addScaledVector(up, -((1 - 2 * v) * hh - rel.dot(up)));
  }
  return L;
}
const cam0 = (pos, P, u, v, fov, bg) => ({ pos, look: aim(pos, P, u, v, fov), fov, bg });
export const CAMS = {
  post:     cam0(V(-8, 8, 175),    BC, 0.74, 0.50, 50, 0xeef0f3),
  title:    cam0(V(-8, 6, 98),     BC, 0.74, 0.52, 50, 0xeef0f3),
  source:   cam0(V(64, 24, 88),    BC, 0.76, 0.56, 50, 0xeef0f3),
  claims:   cam0(V(-52, 34, 84),   BC, 0.69, 0.34, 50, 0xeef0f3),
  claims1:  cam0(V(-14, -3, 54),   HIPPO_L, 0.66, 0.36, 50, 0xeef0f3),
  hippo:    cam0(V(-2, 9, -54),    V(-2, 9, -160), 0.58, 0.56, 50, 0xefedf4),
  paper:    cam0(V(22, 10, -92),   V(0, 0, -160), 0.72, 0.54, 50, 0xefedf4),
  life0:    cam0(V(0, 0, -138),    V(0, 0, -420), 0.50, 0.50, 62, 0xefedf4),
  life1:    cam0(V(-3, -4, -444),  CELL, 0.66, 0.33, 62, 0xefedf4),
  fig9:     cam0(V(2, 1, -330),    V(0, 0, -600), 0.57, 0.50, 56, 0xefedf4),
  fig7:     cam0(CELL.clone().add(V(-3, -3.5, 12)), CELL, 0.88, 0.42, 46, 0xeef0f3),
  verdict1: cam0(V(110, 55, -210), V(0, 0, -300), 0.50, 0.55, 52, 0xefedf4),
  next:     cam0(V(-95, 50, -400), V(0, 0, -300), 0.50, 0.50, 52, 0xefedf4),
  c2a:      cam0(V(-38, -6, 104),  BC, 0.735, 0.52, 50, 0xf4eef1),
  c2b:      cam0(SYN.clone().add(V(-4, 3, 50)),   SYN.clone().add(V(-1.5, 0.6, 0)), 0.74, 0.48, 50, 0xf4eef1),
  frith:    cam0(SYN.clone().add(V(30, 16, 78)),  SYN.clone().add(V(-1.5, 0.6, 0)), 0.86, 0.26, 50, 0xf4eef1),
  fig3:     cam0(SYN.clone().add(V(48, -2, 52)),  SYN.clone().add(V(-1.5, 0.6, 0)), 0.88, 0.60, 50, 0xf4eef1),
  score:    cam0(SYN.clone().add(V(-18, 8, 46)),  SYN.clone().add(V(-1.5, 0.6, 0)), 0.83, 0.52, 50, 0xf4eef1),
  verdict2: cam0(SYN.clone().add(V(-44, 24, 74)), SYN.clone().add(V(-1.5, 0.6, 0)), 0.54, 0.90, 50, 0xf4eef1),
  next2:    cam0(SYN.clone().add(V(8, 36, 104)),  SYN.clone().add(V(-1.5, 0.6, 0)), 0.50, 0.62, 50, 0xf4eef1),
  c3a:      cam0(V(-62, 24, 78),   BC, 0.74, 0.50, 50, 0xedf0f5),
  c3b:      cam0(V(0, 4, 97),      BC, 0.735, 0.50, 50, 0xedf0f5),
  parv:     cam0(V(-32, 21, 96),   BC, 0.765, 0.50, 50, 0xedf0f5),
  sun:      cam0(V(-12, 16, 56),   AMCC, 0.70, 0.40, 50, 0xedf0f5),
  leap:     cam0(V(16, 8, 112),    BC, 0.80, 0.52, 50, 0xedf0f5),
  verdict3: cam0(V(36, 18, 118),   BC, 0.60, 0.97, 50, 0xedf0f5),
  next3:    cam0(V(-52, 34, 104),  BC, 0.50, 0.58, 50, 0xedf0f5),
  verdict:  cam0(V(52, 34, 122),   BC, 0.81, 0.54, 50, 0xeef0f3),
  end:      cam0(V(0, 2, 112),     V(0, 2, 0), 0.76, 0.33, 50, 0xeef0f3),
};
// Points that on-screen labels can attach to. brain:true means the point turns with the brain.
const ANCHORS = {
  hippocampus: { p: V(6, -7, 13), brain: true }, amcc: { p: AMCC, brain: true }, callosum: { p: V(9, 7, 0), brain: true },
  ec: { p: sec(-42, -4) }, dg: { p: V(0, R_DG + 1.5, Z0) }, ca3: { p: sec(11, -4) }, ca1: { p: sec(-1, 19.5) },
  nb: { p: NB, brain: true }, lc: { p: LC, brain: true }, elec: { p: E_TIP.clone().lerp(E_OUT, 0.55), brain: true },
  fi: { p: NET.fi, brain: true }, fp: { p: NET.fp, brain: true }, sc: { p: NET.sc, brain: true },
  sgz: { p: V(-13, 7.5, Z0 - 4) }, bouton: { p: PB.clone().add(V(-4, 6, 0)) }, spine: { p: PS.clone().add(V(4.5, -1, 0)) }, cleft: { p: PB.clone().lerp(PS, 0.56) },
};

const POINT_VS = `
uniform float uTime,uPx,uFog,uGain,uTwinkle,uMorph,uCut,uWave,uWaveAmp,uPhase; uniform vec3 uCam;
attribute float aSize,aSeed; attribute vec3 aCol;
#if defined(MORPH) || defined(FLOW)
attribute vec3 aTarget;
#endif
#ifdef MORPH
attribute float aKeep;
#endif
#ifdef SIDE
attribute float aSide;
#endif
#ifdef WAVE
attribute float aW;
#endif
varying float vA; varying vec3 vC;
void main(){
  vec3 p=position; float g=1.;
  #ifdef MORPH
  float m=smoothstep(0.,1.,clamp(uMorph*1.7-aSeed*.7,0.,1.));
  // points on the far side of the brain are dimmed, so the folds on the near side read clearly
  vec3 nrm=normalize((position-vec3(0.,3.,0.))/vec3(30.,19.,23.));
  float facing=dot(nrm,normalize(uCam-position));
  g*=mix(mix(mix(.1,.36,uCut),1.,smoothstep(-.2,.35,facing)),1.,m);
  p=mix(p,aTarget,m); g*=mix(1.,aKeep,m);
  #endif
  #ifdef SIDE
  g*=1.-uCut*step(0.,aSide);
  #endif
  #ifdef WAVE
  g*=1.+uWaveAmp*exp(-pow((aW-uWave)*.2,2.));
  #endif
  #ifdef FLOW
  float ph=clamp((uPhase-aSeed*.3)*1.6,0.,1.);
  p=mix(position,aTarget,ph)+sin(ph*3.1416)*vec3(sin(aSeed*90.),cos(aSeed*70.),sin(aSeed*50.))*.8;
  g*=sin(ph*3.1416);
  #endif
  #ifdef DRIFT
  p+=.5*vec3(sin(uTime*.31+aSeed*40.),cos(uTime*.23+aSeed*31.),sin(uTime*.19+aSeed*17.));
  #endif
  vec4 mv=modelViewMatrix*vec4(p,1.);
  gl_Position=projectionMatrix*mv;
  float d=max(-mv.z,.001);
  float s=aSize*uPx/d;
  gl_PointSize=min(s,300.);
  float tw=1.-uTwinkle+uTwinkle*(.5+.5*sin(uTime*1.7+aSeed*60.));
  vA=g*uGain*tw*exp(-d*uFog)*smoothstep(.5,5.,d)*min(1.,s/1.6);
  vA*=mix(1.,.22,smoothstep(28.,110.,s));   // points right in front of the lens are out of focus: keep them faint
  vC=aCol;
}`;
const POINT_FS = `
varying float vA; varying vec3 vC;
void main(){
  vec2 q=gl_PointCoord-.5; float r2=dot(q,q)*4.;
  float a=((1.-smoothstep(.35,1.,r2))*.5+exp(-r2*12.)*.4)*vA*1.3;
  if(a<.004)discard;
  gl_FragColor=vec4(1.-vC*min(a,1.),1.);
}`;
const LINE_VS = `
uniform float uTime,uFog,uGain;
attribute float aDist,aSeed; attribute vec3 aCol;
varying float vA; varying vec3 vC;
void main(){
  vec4 mv=modelViewMatrix*vec4(position,1.);
  gl_Position=projectionMatrix*mv;
  float d=-mv.z;
  float pulse=pow(max(0.,sin(aDist*.32-uTime*(1.4+aSeed*1.6)+aSeed*40.)),14.);
  vA=uGain*(.5*exp(-aDist*.03)+.14+pulse)*exp(-d*uFog);
  vC=mix(aCol,vec3(1.),pulse*.55);
}`;
const LINE_FS = `varying float vA; varying vec3 vC; void main(){ gl_FragColor=vec4(1.-vC*clamp(vA,0.,1.),1.); }`;
const TUBE_VS = `
uniform float uFog; varying vec2 vUv; varying float vF;
void main(){ vUv=uv; vec4 mv=modelViewMatrix*vec4(position,1.); vF=exp(mv.z*uFog); gl_Position=projectionMatrix*mv; }`;
// one bright pulse travels along the tube; uPh is its position (0 = start, 1 = end)
const TUBE_FS = `
uniform vec3 uCol; uniform float uGain,uPh; varying vec2 vUv; varying float vF;
void main(){
  float pulse=exp(-pow((vUv.x-uPh)*9.,2.));
  float a=(.32+pulse*1.5)*uGain*vF;
  gl_FragColor=vec4(1.-mix(uCol,vec3(1.),pulse*.65)*clamp(a,0.,1.),1.);
}`;
const STREAK_VS = `
uniform vec3 uVel; uniform float uFog; attribute float aEnd; varying float vA;
void main(){
  vec3 p=position+aEnd*uVel;
  vec4 mv=modelViewMatrix*vec4(p,1.);
  gl_Position=projectionMatrix*mv;
  float d=-mv.z;
  vA=(1.-aEnd*.85)*exp(-d*uFog)*smoothstep(1.,10.,d);
}`;
const STREAK_FS = `uniform float uAmt; varying float vA; void main(){ gl_FragColor=vec4(1.-vec3(.32,.34,.24)*clamp(vA*uAmt,0.,1.),1.); }`;
const SKY_VS = `varying vec3 vDir; void main(){ vDir=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
const SKY_FS = `
uniform float uTime; uniform vec3 uTint; varying vec3 vDir;
float hash(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
  return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*noise(p);p*=2.03;a*=.5;}return s;}
void main(){
  vec3 d=normalize(vDir);
  float n=fbm(d*2.1+vec3(0.,uTime*.012,0.)), n2=fbm(d*4.3+7.3), n3=fbm(d*3.1-4.+vec3(uTime*.008,0.,0.));
  vec3 c=uTint;                                       // out-of-focus tissue on the slide
  c-=vec3(.03,.055,.018)*smoothstep(.45,.9,n);
  c-=vec3(.045,.03,.0)*smoothstep(.55,.95,n2);
  c-=vec3(.0,.04,.022)*smoothstep(.6,.97,n3);
  gl_FragColor=vec4(c,1.);
}`;

export function createWorld(canvas, { reducedMotion = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(50, 16 / 9, 0.1, 1600);
  const R = rng32(20101);
  const rand = (a, b) => a + (b - a) * R();
  const gauss = () => (R() + R() + R() + R() - 2) * 0.87;
  const unit = () => { const u = R() * 2 - 1, t = R() * 6.2832, s = Math.sqrt(1 - u * u); return V(s * Math.cos(t), u, s * Math.sin(t)); };
  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const hash3 = (a, b, c) => { const n = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return n - Math.floor(n); };
  const vnoise = (x, y, z) => {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), s = t => t * t * (3 - 2 * t), l = (a, b, t) => a + (b - a) * t;
    const u = s(x - xi), v = s(y - yi), w = s(z - zi);
    return l(l(l(hash3(xi, yi, zi), hash3(xi + 1, yi, zi), u), l(hash3(xi, yi + 1, zi), hash3(xi + 1, yi + 1, zi), u), v),
             l(l(hash3(xi, yi, zi + 1), hash3(xi + 1, yi, zi + 1), u), l(hash3(xi, yi + 1, zi + 1), hash3(xi + 1, yi + 1, zi + 1), u), v), w);
  };
  // multiply: the slide keeps (1 - stain x density) of the light, so ink only ever darkens it
  const common = { transparent: true, depthWrite: false, depthTest: false, blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
  const U = { uTime: { value: 0 }, uPx: { value: 1000 } };
  const pointMat = (fog, twinkle, defines = {}) => new THREE.ShaderMaterial({ ...common, defines, vertexShader: POINT_VS, fragmentShader: POINT_FS,
    uniforms: { uTime: U.uTime, uPx: U.uPx, uFog: { value: fog }, uGain: { value: 0 }, uTwinkle: { value: twinkle }, uMorph: { value: 0 }, uCut: { value: 0 }, uWave: { value: 0 }, uWaveAmp: { value: 0 }, uPhase: { value: 0 }, uCam: { value: new THREE.Vector3() } } });
  // a little collector for point clouds
  const cloud = () => ({ pos: [], size: [], seed: [], col: [], side: [], target: [], keep: [], w: [],
    add(p, size, col, extra = {}) { this.pos.push(p.x, p.y, p.z); this.size.push(size); this.seed.push(R()); this.col.push(col[0], col[1], col[2]);
      this.side.push(extra.side === undefined ? (p.z >= 0.3 ? 1 : -1) : extra.side); this.w.push(extra.w || 0);
      const t = extra.target || p; this.target.push(t.x, t.y, t.z); this.keep.push(extra.keep === undefined ? 1 : extra.keep); } });
  const build = (c, mat, parent = scene) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(c.pos, 3));
    g.setAttribute('aSize', new THREE.Float32BufferAttribute(c.size, 1));
    g.setAttribute('aSeed', new THREE.Float32BufferAttribute(c.seed, 1));
    g.setAttribute('aCol', new THREE.Float32BufferAttribute(c.col, 3));
    const d = mat.defines || {};
    if (d.SIDE) g.setAttribute('aSide', new THREE.Float32BufferAttribute(c.side, 1));
    if (d.WAVE) g.setAttribute('aW', new THREE.Float32BufferAttribute(c.w, 1));
    if (d.MORPH || d.FLOW) g.setAttribute('aTarget', new THREE.Float32BufferAttribute(c.target, 3));
    if (d.MORPH) g.setAttribute('aKeep', new THREE.Float32BufferAttribute(c.keep, 1));
    const p = new THREE.Points(g, mat); p.frustumCulled = false; parent.add(p); return p;
  };
  const tubes = [];
  const tube = (pts, col, radius, fog, parent = scene) => {
    const m = new THREE.ShaderMaterial({ ...common, vertexShader: TUBE_VS, fragmentShader: TUBE_FS,
      uniforms: { uFog: { value: fog }, uGain: { value: 0 }, uPh: { value: -1 }, uCol: { value: new THREE.Color(col[0], col[1], col[2]) } } });
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, radius, 6, false), m); mesh.frustumCulled = false; parent.add(mesh); tubes.push(m); return m;
  };
  const tint = (c, k, add = 0) => [c[0] * k + add, c[1] * k + add, c[2] * k + add];

  // ---- sky
  const skyMat = new THREE.ShaderMaterial({ vertexShader: SKY_VS, fragmentShader: SKY_FS, side: THREE.BackSide, depthTest: false, depthWrite: false,
    uniforms: { uTime: U.uTime, uTint: { value: new THREE.Color().setHex(0xeef0f3, THREE.LinearSRGBColorSpace) } } });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), skyMat); sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);

  // =====================================================================
  // 1. THE BRAIN
  // =====================================================================
  const brainG = new THREE.Group(); scene.add(brainG);
  const unflat = y => y < -8 ? -8 + (y + 8) / 0.45 : y;
  const COMPS = [
    { c: [0, 3, 0], r: [30, 19, 23], n: 23000, main: true },
    { c: [-5, -9, 13], r: [16, 7, 8.5], n: 2700 }, { c: [-5, -9, -13], r: [16, 7, 8.5], n: 2700 },
    { c: [20, -14, 0], r: [11, 7.5, 16], n: 4600, cbl: true },
  ];
  const inside = (p, k) => { const y = k.main ? unflat(p.y) : p.y; return ((p.x - k.c[0]) / k.r[0]) ** 2 + ((y - k.c[1]) / k.r[1]) ** 2 + ((p.z - k.c[2]) / k.r[2]) ** 2 < 0.985; };
  const SHELL = TISSUE;
  let glyph = [];
  try {
    const c = document.createElement('canvas'); c.width = 220; c.height = 280;
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = '900 300px Arial, Helvetica, sans-serif'; x.fillText('?', 110, 150);
    const d = x.getImageData(0, 0, 220, 280).data;
    for (let yy = 0; yy < 280; yy += 2) for (let xx = 0; xx < 220; xx += 2) if (d[(yy * 220 + xx) * 4 + 3] > 128) glyph.push([xx, yy]);
  } catch (e) { glyph = []; }
  const toGlyph = () => { const g = glyph[Math.floor(R() * glyph.length)], S = 40 / 280; return V((g[0] + R() * 2 - 110) * S, (140 - g[1] - R() * 2) * S + 2, rand(-0.8, 0.8)); };
  const shell = cloud();
  COMPS.forEach((k, ki) => {
    for (let i = 0; i < k.n; i++) {
      const d = unit(), p = V(k.c[0] + k.r[0] * d.x, k.c[1] + k.r[1] * d.y, k.c[2] + k.r[2] * d.z);
      let bright = 1;
      if (k.main) {
        if (p.y < -8) p.y = -8 + (p.y + 8) * 0.45;
        const fz = Math.exp(-((p.z / 2.4) ** 2));                       // longitudinal fissure
        if (p.y > 0) { p.y -= 6.5 * fz * smooth(0, 8, p.y); bright *= 1 - 0.55 * fz; }
        p.z += Math.sign(p.z || 1) * 1.1 * Math.exp(-((p.z / 3) ** 2));
      }
      if (COMPS.some((o, oi) => oi !== ki && inside(p, o))) continue;
      if (k.cbl) bright *= 0.35 + 0.65 * smooth(-0.2, 0.5, Math.sin(p.y * 3.4 + p.x * 0.5));   // cerebellar folia
      else {                                                           // gyri and sulci
        const wx = 3.2 * vnoise(p.x * 0.05, p.y * 0.05, p.z * 0.05);
        const q = vnoise(p.x * 0.15 + wx, p.y * 0.15 + wx * 0.7, p.z * 0.15);
        const m = smooth(0.02, 0.2, Math.abs(q - 0.5) * 2);
        bright *= 0.16 + 0.84 * m; p.addScaledVector(d, -(1 - m) * 1.1);
      }
      const keep = glyph.length && R() < 0.36;
      shell.add(p, rand(0.34, 0.52), tint(k.cbl ? TISSUE2 : SHELL, bright), { keep: keep ? 1 : 0, target: keep ? toGlyph() : p.clone().multiplyScalar(1.6) });
    }
  });
  for (let i = 0; i < 1000; i++) {                                       // brainstem
    const t = R(), a = R() * 6.2832, rad = 3.7 - 1.2 * t;
    const p = V(7 + 3.5 * t + rad * Math.cos(a), -10 - 17 * t, rad * Math.sin(a));
    if (COMPS.some(o => inside(p, o))) continue;
    shell.add(p, rand(0.3, 0.42), tint(TISSUE2, 0.55 + 0.3 * Math.sin(p.y * 2.2)), { keep: 0, target: p.clone().multiplyScalar(1.6) });
  }
  const shellMat = pointMat(0.004, 0.25, { MORPH: 1, SIDE: 1 });
  build(shell, shellMat, brainG);

  // structures on the midline: corpus callosum, cingulate gyrus, and the aMCC within it
  const arc = (rx, ry, th) => V(rx * Math.cos(th), 1.5 + ry * Math.sin(th), 0);
  const medial = cloud(), amcc = cloud();
  for (const zs of [1, -1]) {
    for (let i = 0; i < 1000; i++) {                                     // corpus callosum
      const th = rand(0.04, 1.13) * Math.PI, p = arc(13.5 + gauss() * 0.8, 7.5 + gauss() * 0.8, th); p.z = zs * rand(0.5, 1.6);
      medial.add(p, rand(0.34, 0.5), FIBRE, { side: zs });
    }
    for (let i = 0; i < 1300; i++) {                                     // cingulate gyrus
      const th = rand(0.06, 1.12) * Math.PI, isA = th > 0.55 * Math.PI && th < 0.72 * Math.PI;
      const p = arc(17.5 + gauss() * 1.4, 11 + gauss() * 1.4, th); p.z = zs * rand(0.5, 2.6);
      if (isA) continue;
      medial.add(p, rand(0.3, 0.44), tint(ink(0x6a5f99), 0.8), { side: zs });
    }
    for (let i = 0; i < 520; i++) {                                      // anterior midcingulate cortex
      const th = rand(0.55, 0.72) * Math.PI, p = arc(17.5 + gauss() * 1.5, 11 + gauss() * 1.5, th); p.z = zs * rand(0.5, 3);
      amcc.add(p, rand(0.4, 0.62), tint(BLUE, rand(0.75, 1), 0.08), { side: zs });
    }
  }
  const medMat = pointMat(0.004, 0.2, { SIDE: 1 }), amccMat = pointMat(0.004, 0.45, { SIDE: 1 });
  build(medial, medMat, brainG); build(amcc, amccMat, brainG);
  // the cut face you see once the left half is removed: the medial surface of the right hemisphere
  const face = cloud();
  const rrMain = (x, y) => Math.hypot(x / 30, (unflat(y) - 3) / 19);
  for (let i = 0; i < 9000; i++) {                                      // cortex ribbon with folds, dim white matter inside
    const p = V(rand(-30, 30), rand(-12, 22), -rand(0.5, 1.1)), rr = rrMain(p.x, p.y);
    if (rr > 0.985) continue;
    const wx = 3.2 * vnoise(p.x * 0.05 + 4, p.y * 0.05, 1.7), q = vnoise(p.x * 0.16 + wx, p.y * 0.16 + wx * 0.7, 2.9);
    const fold = smooth(0.02, 0.2, Math.abs(q - 0.5) * 2), rib = smooth(0.6, 0.86, rr);
    if (rr < 0.6 && R() < 0.55) continue;
    face.add(p, rand(0.28, 0.42), tint(SHELL, 0.13 + rib * (0.16 + 0.8 * fold)));
  }
  for (let i = 0; i < 1500; i++) {                                      // outline of the hemisphere
    const a = R() * 6.2832, r = 0.975 + gauss() * 0.008; let y = 3 + 19 * r * Math.sin(a); if (y < -8) y = -8 + (y + 8) * 0.45;
    face.add(V(30 * r * Math.cos(a), y, -rand(0.5, 1.1)), rand(0.3, 0.44), tint(SHELL, 0.8));
  }
  for (let i = 0; i < 1500; i++) {                                      // cerebellum, cut through its folia
    const p = V(rand(9, 31), rand(-21.5, -6.5), -rand(0.5, 1.1)), rr = Math.hypot((p.x - 20) / 11, (p.y + 14) / 7.5);
    if (rr > 0.985 || rrMain(p.x, p.y) < 0.985) continue;
    face.add(p, rand(0.26, 0.4), tint(TISSUE2, 0.14 + 0.5 * smooth(-0.2, 0.5, Math.sin(p.y * 3.4 + p.x * 0.5)) * smooth(0.25, 0.8, rr)));
  }
  for (let i = 0; i < 600; i++) {                                       // brainstem
    const t = R(), p = V(7 + 3.5 * t + rand(-1, 1) * (3.7 - 1.2 * t), -10 - 17 * t, -rand(0.5, 1.1));
    face.add(p, rand(0.26, 0.38), tint(TISSUE2, 0.3));
  }
  const faceMat = pointMat(0.004, 0.15); build(face, faceMat, brainG);
  // hippocampi: a curved body in each medial temporal lobe
  const hipMats = [1, -1].map(zs => {
    const curve = new THREE.CatmullRomCurve3([V(-7, -9, zs * 10), V(0, -8.5, zs * 12.5), V(8, -6.5, zs * 12), V(13.5, -2.5, zs * 8.5), V(15, 2, zs * 6)]);
    const c = cloud(), col = GREEN;
    for (let i = 0; i < 950; i++) { const s = R(), p = curve.getPoint(s).add(unit().multiplyScalar((2.5 - 1.3 * s) * Math.cbrt(R()))); c.add(p, rand(0.36, 0.56), tint(col, rand(0.7, 1), 0.06), { side: zs }); }
    const m = pointMat(0.004, 0.45, { SIDE: 1 }); build(c, m, brainG); return m;
  });

  // claim 2: where the two neuromodulators come from. Nucleus basalis (acetylcholine) in the basal
  // forebrain, locus coeruleus (norepinephrine) in the pons. Both sides.
  const CYAN = AMBER;   // locus coeruleus and norepinephrine in DAB brown; nucleus basalis and acetylcholine in eosin
  const nuc = cloud();
  for (const zs of [1, -1]) {
    for (let i = 0; i < 300; i++) nuc.add(V(NB.x, NB.y, zs * NB.z).add(unit().multiply(V(3, 1.8, 2.4)).multiplyScalar(Math.cbrt(R()))), rand(0.4, 0.62), tint(RED, rand(0.75, 1), 0.05));
    for (let i = 0; i < 150; i++) nuc.add(V(LC.x, LC.y, zs * LC.z).add(unit().multiply(V(0.8, 2.2, 0.7)).multiplyScalar(Math.cbrt(R()))), rand(0.4, 0.6), tint(CYAN, rand(0.75, 1), 0.05));
  }
  const nucMat = pointMat(0.004, 0.55); build(nuc, nucMat, brainG);
  // claim 3: a depth electrode reaching the aMCC from the side, the stimulation itself,
  // and the network the stimulated site is wired to (Parvizi et al. 2013)
  const elecDir = E_OUT.clone().sub(E_TIP), elec = cloud(), spark = cloud(), nodes = cloud();
  for (let k = 0; k < 9; k++) for (let i = 0; i < 14; i++) elec.add(E_TIP.clone().addScaledVector(elecDir, k / 9.5).add(unit().multiplyScalar(0.28)), rand(0.4, 0.6), k < 2 ? DARK : ink(0x4a4760));
  for (let i = 0; i < 260; i++) spark.add(AMCC.clone().add(V(0, 0, -1.5)).add(unit().multiplyScalar(3.4 * Math.cbrt(R()))), rand(0.3, 0.7), ink(0x3d6fb5));
  for (const k of Object.keys(NET)) for (let i = 0; i < 170; i++) nodes.add(NET[k].clone().add(unit().multiplyScalar(2.5 * Math.cbrt(R()))), rand(0.4, 0.62), tint(BLUE, rand(0.8, 1.1), 0.12));
  const elecMat = pointMat(0.004, 0.2), sparkMat = pointMat(0.004, 0.9), nodeMat = pointMat(0.004, 0.5);
  build(elec, elecMat, brainG); build(spark, sparkMat, brainG); build(nodes, nodeMat, brainG);
  const elecTube = tube([E_OUT, E_TIP.clone().lerp(E_OUT, 0.5), E_TIP], ink(0x2c2a40), 0.2, 0.004, brainG);
  const netTubes = Object.values(NET).map(n => {
    const mid = AMCC.clone().lerp(n, 0.5).add(V(0, 0, -5)).addScaledVector(V(0, 1, 0), 2.5);
    return tube([AMCC.clone().add(V(0, 0, -1.5)), mid, n], BLUE, 0.3, 0.004, brainG);
  });

  // =====================================================================
  // 2. THE HIPPOCAMPAL SLICE AND THE DENTATE GYRUS TUNNEL
  // =====================================================================
  const rad = a => a * Math.PI / 180;
  const gcl = cloud();
  const GC = ink(0x4a5a9a);                                               // granule cells, hematoxylin counterstain
  for (let i = 0; i < 19000; i++) {
    const front = i < 3600, th = rad(rand(A0, A1)), rr = R_DG + gauss() * 1.15;
    gcl.add(V(rr * Math.cos(th), rr * Math.sin(th), front ? Z0 - R() * R() * 9 : rand(Z0, Z1 - 12)), rand(0.5, 0.82), tint(GC, rand(0.45, 1), 0.04));
  }
  const slice = cloud();
  const caCurve = new THREE.CatmullRomCurve3([sec(-12, -4), sec(-2, -6), sec(9, -3), sec(13, 6), sec(6, 15), sec(-8, 18), sec(-22, 16), sec(-33, 8)]);
  for (let i = 0; i < 3400; i++) {                                         // CA3 -> CA1 -> subiculum: pyramidal cells
    const s = R(), p = caCurve.getPoint(s); p.x += gauss() * 1.5; p.y += gauss() * 1.5; p.z = Z0 - R() * R() * 16;
    const col = s < 0.4 ? ink(0xb04a8a) : s < 0.8 ? ink(0x7c6fb0) : ink(0x5d6396);
    slice.add(p, rand(0.7, 1.15), tint(col, rand(0.5, 1)));
  }
  for (let i = 0; i < 700; i++) { const p = sec(-42, -10); p.x += gauss() * 5; p.y += gauss() * 6.5; p.z = Z0 - R() * R() * 14; slice.add(p, rand(0.7, 1.1), tint(AMBER, rand(0.5, 1))); }   // entorhinal cortex
  const gclMat = pointMat(0.0065, 0.3), sliceMat = pointMat(0.0065, 0.3);
  build(gcl, gclMat); build(slice, sliceMat);
  const zf = Z0 - 1.5;
  const circuit = [
    tube([sec(-42, -10, -1.5), sec(-36, -15, -1.5), sec(-28, -14.5, -1.5), sec(-23.5, -11, -1.5)], AMBER, 0.5, 0.0065),           // perforant path: EC -> DG
    tube([sec(-9, -4, -1.5), sec(-3, -6.6, -1.5), sec(4, -5.6, -1.5), sec(9, -3, -1.5)], GREEN, 0.5, 0.0065),                      // mossy fibres: DG -> CA3
    tube([sec(9, -3, -1.5), sec(8.5, 5, -1.5), sec(3.5, 11, -1.5), sec(-3, 15, -1.5)], ink(0x7a4fb0), 0.5, 0.0065),             // Schaffer collaterals: CA3 -> CA1
    tube([sec(-8, 18, -1.5), sec(-24, 18.5, -1.5), sec(-36, 9, -1.5), sec(-42, -5, -1.5)], ink(0x5d6a9e), 0.36, 0.0065),        // back out to the cortex
  ];
  // DCX+ cells sit on the inner edge of the granule layer (the subgranular zone), dendrites pointing outward
  const dcx = cloud(), dl = { pos: [], dist: [], seed: [], col: [] };
  const K = 6.2, LEN = Z1 - Z0;
  const addDcx = (t, size) => {
    const th = rad(rand(A0 + 4, A1 - 4)), r0 = R_DG - 2.1 + gauss() * 0.4, z = Z0 - 2 + LEN * t;
    const p = V(r0 * Math.cos(th), r0 * Math.sin(th), z); dcx.add(p, size || rand(0.75, 1.25), GREEN);
    const seed = R(), l1 = rand(2.6, 3.8), fork = V((r0 + l1) * Math.cos(th), (r0 + l1) * Math.sin(th), z + gauss());
    const seg = (a, b, d0) => { dl.pos.push(a.x, a.y, a.z, b.x, b.y, b.z); dl.dist.push(d0, d0 + a.distanceTo(b)); dl.seed.push(seed, seed); dl.col.push(...GREEN, ...GREEN); };
    seg(p, fork, 0);
    for (const da of [-0.14, 0.12]) { const l2 = rand(2.4, 3.6); seg(fork, V((r0 + l1 + l2) * Math.cos(th + da), (r0 + l1 + l2) * Math.sin(th + da), z + gauss() * 1.5), l1); }
  };
  for (let i = 0; i < 2600; i++) addDcx(-Math.log(1 - R() * (1 - Math.exp(-K))) / K);
  for (let i = 0; i < 9; i++) addDcx(rand(0.55, 0.97), 1.3);
  const dcxMat = pointMat(0.0045, 0.35); build(dcx, dcxMat);
  const dg = new THREE.BufferGeometry();
  dg.setAttribute('position', new THREE.Float32BufferAttribute(dl.pos, 3)); dg.setAttribute('aDist', new THREE.Float32BufferAttribute(dl.dist, 1));
  dg.setAttribute('aSeed', new THREE.Float32BufferAttribute(dl.seed, 1)); dg.setAttribute('aCol', new THREE.Float32BufferAttribute(dl.col, 3));
  const dcxLineMat = new THREE.ShaderMaterial({ ...common, vertexShader: LINE_VS, fragmentShader: LINE_FS, uniforms: { uTime: U.uTime, uFog: { value: 0.006 }, uGain: { value: 0 } } });
  const dcxLines = new THREE.LineSegments(dg, dcxLineMat); dcxLines.frustumCulled = false; scene.add(dcxLines);
  // the 100-year-old cell of Fig. 7H: DCX, calretinin and Prox1 signals in one cell
  const cell = cloud();
  [[ink(0x127a43), -0.35, 0.1], [ink(0xc0262d), 0.3, 0.15], [BLUE, 0, -0.3]].forEach(([c, dx, dy]) => cell.add(V(CELL.x + dx, CELL.y + dy, CELL.z), 3.4, c));
  const cellMat = pointMat(0.004, 0.3); build(cell, cellMat);

  // =====================================================================
  // 3. ONE SYNAPSE
  // =====================================================================
  const syn = cloud(), flow = cloud(), dend = cloud();
  const dir = PS.clone().sub(PB).normalize(), perpA = V(-dir.y, dir.x, 0), perpB = V(0, 0, 1);
  const disc = r => { const a = R() * 6.2832, q = r * Math.sqrt(R()); return perpA.clone().multiplyScalar(q * Math.cos(a)).addScaledVector(perpB, q * Math.sin(a)); };
  for (let i = 0; i < 1700; i++) syn.add(PB.clone().addScaledVector(unit(), 6 + gauss() * 0.15), rand(0.34, 0.5), tint(RED, rand(0.35, 0.8), 0.05));           // axon terminal
  for (let i = 0; i < 230; i++) syn.add(PB.clone().addScaledVector(dir, 2.6).addScaledVector(unit(), 3 * Math.cbrt(R())), rand(0.5, 0.8), ink(0x8a1f55));   // vesicles
  for (let i = 0; i < 1250; i++) syn.add(PS.clone().addScaledVector(unit(), 4.2 + gauss() * 0.12), rand(0.34, 0.5), tint(ink(0x5d6396), rand(0.4, 0.9), 0.04)); // spine head
  for (let i = 0; i < 130; i++) syn.add(PS.clone().addScaledVector(dir, -4.25).add(disc(2.3)), rand(0.4, 0.6), DARK);                                     // receptors
  const PD = SYN.clone().add(V(8, -12, 0));
  for (let i = 0; i < 380; i++) { const t = R(), a = R() * 6.2832, c = PS.clone().lerp(PD, 0.25 + 0.75 * t); syn.add(c.add(V(1.4 * Math.cos(a), 0, 1.4 * Math.sin(a))), rand(0.3, 0.44), tint(ink(0x5d6396), 0.6)); }  // spine neck
  const D0 = SYN.clone().add(V(-40, -21.6, 6)), D1 = SYN.clone().add(V(52, -11.9, -6)), dAxis = D1.clone().sub(D0), dLen = dAxis.length(); dAxis.normalize();
  const dN1 = V(-dAxis.y, dAxis.x, 0).normalize(), dN2 = dAxis.clone().cross(dN1), sJ = PD.clone().sub(D0).dot(dAxis);
  for (let i = 0; i < 3600; i++) { const s = R() * dLen, a = R() * 6.2832, r = 4.6 + gauss() * 0.12;
    dend.add(D0.clone().addScaledVector(dAxis, s).addScaledVector(dN1, r * Math.cos(a)).addScaledVector(dN2, r * Math.sin(a)), rand(0.34, 0.5), tint(ink(0x5d6396), rand(0.3, 0.75), 0.03), { w: Math.abs(s - sJ) }); }
  for (let i = 0; i < 300; i++) flow.add(PB.clone().addScaledVector(dir, 5.6).add(disc(2.4)), rand(0.4, 0.62), ink(0x6b1d4a), { target: PS.clone().addScaledVector(dir, -4.4).add(disc(2.2)) });
  const synMat = pointMat(0.006, 0.3), dendMat = pointMat(0.006, 0.3, { WAVE: 1 }), flowMat = pointMat(0.006, 0, { FLOW: 1 });
  build(syn, synMat); build(dend, dendMat); build(flow, flowMat);
  // claim 2: neuromodulators drifting around the synapse (eosin = acetylcholine, brown = norepinephrine)
  const haze = cloud();
  for (let i = 0; i < 520; i++) { const p = SYN.clone().add(V(-1.5, 0.6, 0)).add(unit().multiply(V(1, 0.8, 0.7)).multiplyScalar(rand(7, 24)));
    if (p.distanceTo(PB) < 6.6 || p.distanceTo(PS) < 4.8) continue;
    haze.add(p, rand(0.3, 0.6), i % 5 < 3 ? tint(RED, rand(0.7, 1), 0.04) : tint(CYAN, rand(0.7, 1), 0.04)); }
  const hazeMat = pointMat(0.006, 0.85, { DRIFT: 1 }); build(haze, hazeMat);
  const axon = tube([SYN.clone().add(V(-52, 34, -12)), SYN.clone().add(V(-32, 23, -6)), SYN.clone().add(V(-17, 13.5, -2)), PB.clone().addScaledVector(dir, -5)], RED, 0.9, 0.006);

  // =====================================================================
  // ambience: dust, far-off neurons, speed streaks
  // =====================================================================
  const dust = cloud();
  for (let i = 0; i < 9000; i++) { const c = COOL[i % 4], w = rand(0.5, 1); dust.add(V(rand(-150, 240), rand(-70, 70), rand(-500, 190)), rand(0.1, 0.42), [c[0] * w, c[1] * w, c[2] * w]); }
  const dustMat = pointMat(0.012, 0.5, { DRIFT: 1 }); dustMat.uniforms.uGain.value = 0.85; build(dust, dustMat);
  const lPos = [], lDist = [], lSeed = [], lCol = [], beads = cloud();
  function grow(p, dirv, len, depth, dist, seed, col) {
    const steps = 3 + Math.floor(R() * 3);
    for (let s = 0; s < steps; s++) {
      dirv = dirv.clone().add(unit().multiplyScalar(0.42)).normalize();
      const q = p.clone().add(dirv.clone().multiplyScalar(len / steps)), sg = p.distanceTo(q);
      lPos.push(p.x, p.y, p.z, q.x, q.y, q.z); lDist.push(dist, dist + sg); lSeed.push(seed, seed); lCol.push(...col, ...col);
      beads.add(q, rand(0.14, 0.3), col); p = q; dist += sg;
    }
    if (depth < 3) { const nb = R() < 0.72 ? 2 : 1; for (let b = 0; b < nb; b++) grow(p, dirv.clone().add(unit().multiplyScalar(0.95)).normalize(), len * 0.74, depth + 1, dist, seed, col); }
  }
  const somas = cloud();
  const clear = o => o.length() > 52 && !(Math.hypot(o.x - 0, o.y - 5) < 62 && o.z < -110) && o.distanceTo(SYN) > 46 && !Object.values(CAMS).some(k => k.pos.distanceTo(o) < 12);
  for (let i = 0, n = 0; n < 46 && i < 4000; i++) {
    const o = V(rand(-140, 230), rand(-58, 58), rand(-490, 120)); if (!clear(o)) continue;
    const seed = R(), col = COOL[n % 4], prim = 4 + Math.floor(R() * 3), sc = rand(0.8, 1.5);
    for (let k = 0; k < prim; k++) grow(o.clone(), unit(), sc * rand(3.2, 5.2), 0, 0, seed, col);
    somas.add(o, rand(1.6, 3), col); n++;
  }
  const lg = new THREE.BufferGeometry();
  lg.setAttribute('position', new THREE.Float32BufferAttribute(lPos, 3)); lg.setAttribute('aDist', new THREE.Float32BufferAttribute(lDist, 1));
  lg.setAttribute('aSeed', new THREE.Float32BufferAttribute(lSeed, 1)); lg.setAttribute('aCol', new THREE.Float32BufferAttribute(lCol, 3));
  const lineMat = new THREE.ShaderMaterial({ ...common, vertexShader: LINE_VS, fragmentShader: LINE_FS, uniforms: { uTime: U.uTime, uFog: { value: 0.013 }, uGain: { value: 0.8 } } });
  const lines = new THREE.LineSegments(lg, lineMat); lines.frustumCulled = false; scene.add(lines);
  const somaMat = pointMat(0.011, 0.25), beadMat = pointMat(0.013, 0.7); somaMat.uniforms.uGain.value = 0.8; beadMat.uniforms.uGain.value = 0.6;
  build(somas, somaMat); build(beads, beadMat);
  const kPos = [], kEnd = [];
  for (let i = 0; i < 1700; i++) { const p = [rand(-150, 240), rand(-70, 70), rand(-500, 190)]; kPos.push(...p, ...p); kEnd.push(0, 1); }
  const kg = new THREE.BufferGeometry();
  kg.setAttribute('position', new THREE.Float32BufferAttribute(kPos, 3)); kg.setAttribute('aEnd', new THREE.Float32BufferAttribute(kEnd, 1));
  const streakMat = new THREE.ShaderMaterial({ ...common, vertexShader: STREAK_VS, fragmentShader: STREAK_FS, uniforms: { uVel: { value: V(0, 0, 0) }, uFog: { value: 0.012 }, uAmt: { value: 0 } } });
  const streaks = new THREE.LineSegments(kg, streakMat); streaks.frustumCulled = false; scene.add(streaks);

  // =====================================================================
  // state, tweening, render loop
  // =====================================================================
  const PARAMS = ['brain', 'h1', 'h2', 'am', 'med', 'cut', 'spin', 'sec', 'dcx', 'syn', 'morph', 'nb', 'mod', 'stim', 'net', 'elec'];
  const mk = (k, p) => { const s = { pos: CAMS[k].pos.clone(), look: CAMS[k].look.clone(), fov: CAMS[k].fov, bg: new THREE.Color().setHex(CAMS[k].bg, THREE.LinearSRGBColorSpace) }; for (const n of PARAMS) s[n] = (p && p[n]) || 0; return s; };
  let cur = mk('post', { brain: 1, spin: 1 }), from = mk('post', { brain: 1, spin: 1 }), to = mk('post', { brain: 1, spin: 1 });
  const tw = { t0: 0, dur: 0, kick: 0, sine: false };
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const easeSine = t => -(Math.cos(Math.PI * t) - 1) / 2;
  function go(key, params = {}, dur = 2) {
    from = { ...cur, pos: cur.pos.clone(), look: cur.look.clone(), bg: cur.bg.clone() };
    to = mk(key, params);
    tw.t0 = performance.now() / 1000; tw.dur = reducedMotion ? 0 : dur;
    tw.kick = reducedMotion ? 0 : Math.min(18, from.pos.distanceTo(to.pos) * 0.11);
    tw.sine = key === 'life1';
  }
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const prev = V(0, 0, 0), vel = V(0, 0, 0), tmp = V(0, 0, 0);
  let last = 0, w = 0, h = 0, fAcc = 0, fN = 0, lowQ = false;
  function resize() {
    const nw = canvas.clientWidth, nh = canvas.clientHeight;
    if (nw === w && nh === h) return; w = nw; h = nh;
    renderer.setSize(w, h, false); cam.aspect = w / Math.max(1, h);
  }
  function frame(ms) {
    requestAnimationFrame(frame);
    const t = ms / 1000, dt = Math.min(0.05, Math.max(0.001, t - last)); last = t;
    resize();
    const p = tw.dur <= 0 ? 1 : Math.min(1, Math.max(0, (performance.now() / 1000 - tw.t0) / tw.dur));
    const e = tw.sine ? easeSine(p) : ease(p);
    cur.pos.lerpVectors(from.pos, to.pos, e); cur.look.lerpVectors(from.look, to.look, e);
    cur.fov = lerp(from.fov, to.fov, e); cur.bg.copy(from.bg).lerp(to.bg, e);
    for (const k of PARAMS) cur[k] = lerp(from[k], to[k], e);
    pointer.x += (pointer.tx - pointer.x) * 0.05; pointer.y += (pointer.ty - pointer.y) * 0.05;
    const m = reducedMotion ? 0 : 1;
    cam.position.copy(cur.pos);
    cam.position.x += m * (Math.sin(t * 0.21) * 0.5 + pointer.x * 1.2);
    cam.position.y += m * (Math.cos(t * 0.17) * 0.35 - pointer.y * 0.8);
    // keep the composition lined up with the 16:9 stage on narrower screens
    const fit = Math.max(1, (16 / 9) / cam.aspect), fv = cur.fov + tw.kick * Math.sin(Math.PI * p);
    cam.fov = 2 * Math.atan(Math.tan(fv * Math.PI / 360) * fit) * 180 / Math.PI;
    cam.lookAt(cur.look); cam.updateProjectionMatrix();
    tmp.copy(cur.pos).sub(prev).divideScalar(dt); prev.copy(cur.pos);
    vel.lerp(tmp, 0.25);
    streakMat.uniforms.uVel.value.copy(vel).multiplyScalar(0.07).clampLength(0, 16);
    streakMat.uniforms.uAmt.value = Math.min(1, vel.length() / 45) * 0.75;
    U.uTime.value = t;
    U.uPx.value = renderer.domElement.height / (2 * Math.tan(cam.fov * Math.PI / 360));

    // the brain
    brainG.rotation.y = m * Math.sin(t * 0.2) * 0.34 * cur.spin * (1 - cur.morph);
    shellMat.uniforms.uGain.value = cur.brain * (1.15 + cur.morph * 0.4);
    brainG.updateMatrixWorld(); shellMat.uniforms.uCam.value.copy(cam.position); brainG.worldToLocal(shellMat.uniforms.uCam.value); shellMat.uniforms.uMorph.value = cur.morph; shellMat.uniforms.uCut.value = cur.cut;
    medMat.uniforms.uGain.value = cur.med * (1 - cur.morph); medMat.uniforms.uCut.value = cur.cut;
    faceMat.uniforms.uGain.value = cur.cut * 1.15 * (1 - cur.morph);
    const zap = 0.5 + 0.5 * Math.sin(t * 15);                            // the stimulation flicker
    amccMat.uniforms.uGain.value = cur.am * (1 + cur.stim * 0.55 * zap) * (1 - cur.morph); amccMat.uniforms.uCut.value = cur.cut;
    nucMat.uniforms.uGain.value = cur.nb * (0.8 + 0.2 * Math.sin(t * 2.2)) * (1 - cur.morph);
    const eOn = Math.max(cur.elec, cur.stim);                             // the electrode is visible before the current is on
    elecMat.uniforms.uGain.value = eOn * 1.3; elecTube.uniforms.uGain.value = eOn * 0.9; elecTube.uniforms.uPh.value = cur.stim > 0.05 ? (t * 1.3) % 1.3 : -1;
    sparkMat.uniforms.uGain.value = cur.stim * (0.35 + 0.9 * zap);
    nodeMat.uniforms.uGain.value = cur.net * 1.5;
    netTubes.forEach((mat, i) => { mat.uniforms.uGain.value = cur.net * 0.85; mat.uniforms.uPh.value = ((t * 0.55 + i * 0.13) % 1.5) - 0.1; });
    hipMats[0].uniforms.uGain.value = cur.h1 * (1 - cur.morph); hipMats[0].uniforms.uCut.value = cur.cut;
    hipMats[1].uniforms.uGain.value = cur.h2 * (1 - cur.morph);
    // the hippocampal slice: one signal runs EC -> DG -> CA3 -> CA1 -> out, again and again
    gclMat.uniforms.uGain.value = cur.sec * 0.95; sliceMat.uniforms.uGain.value = cur.sec;
    const cyc = (t * 0.2) % 1;
    circuit.forEach((mat, i) => { mat.uniforms.uGain.value = cur.sec * (i === 3 ? 0.7 : 1.25); mat.uniforms.uPh.value = (cyc - i * 0.25) * 4; });
    dcxMat.uniforms.uGain.value = cur.dcx * 1.15; dcxLineMat.uniforms.uGain.value = cur.dcx * 0.26; cellMat.uniforms.uGain.value = cur.dcx;
    // the synapse: a signal arrives, transmitter crosses the cleft, the spine and dendrite answer
    const ph = (t / 2.8) % 1;
    synMat.uniforms.uGain.value = cur.syn * (1 + 0.5 * Math.exp(-(((ph - 0.6) / 0.08) ** 2)));
    axon.uniforms.uGain.value = cur.syn * 0.8; axon.uniforms.uPh.value = ph / 0.3;
    flowMat.uniforms.uGain.value = cur.syn * 1.6; flowMat.uniforms.uPhase.value = Math.min(1.4, Math.max(0, (ph - 0.28) / 0.26));
    hazeMat.uniforms.uGain.value = cur.mod * 1.25;
    dendMat.uniforms.uGain.value = cur.syn; dendMat.uniforms.uWave.value = (ph - 0.58) / 0.42 * 46; dendMat.uniforms.uWaveAmp.value = ph > 0.58 ? 3.2 * (1 - (ph - 0.58) / 0.42) : 0;

    sky.position.copy(cam.position); skyMat.uniforms.uTint.value.copy(cur.bg);
    fAcc += dt; fN++;
    if (fAcc > 2.5) { if (!lowQ && fN / fAcc < 26) { lowQ = true; renderer.setPixelRatio(1); w = 0; } fAcc = 0; fN = 0; }
    renderer.render(scene, cam);
  }
  resize(); cam.position.copy(cur.pos); prev.copy(cur.pos);
  requestAnimationFrame(frame);
  const out = V(0, 0, 0);
  return {
    go,
    // 0..1 along the dentate gyrus tunnel
    progress: () => Math.min(1, Math.max(0, (CAMS.life0.pos.z - cur.pos.z) / (CAMS.life0.pos.z - CAMS.life1.pos.z))),
    pointer: (x, y) => { pointer.tx = x; pointer.ty = y; },
    // where a named anatomical point sits on screen, as fractions of the viewport
    project(name) {
      const a = ANCHORS[name]; if (!a) return null;
      out.copy(a.p); if (a.brain) brainG.localToWorld(out);
      out.project(cam);
      return { x: (out.x + 1) / 2, y: (1 - out.y) / 2, front: out.z < 1 };
    },
  };
}
