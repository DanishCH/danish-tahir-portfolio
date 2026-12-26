import * as THREE from 'three';
import config from './config.js';

const root = document.documentElement;
const $ = s => document.querySelector(s);

// ---------- name, contact links, menu ----------
for (const el of document.querySelectorAll('[data-name]')) el.textContent = config.name;
if (config.name !== 'Your Name') document.title = config.name + ', AI engineer';

for (const el of document.querySelectorAll('[data-fact]')) el.textContent = config[el.dataset.fact] || '00+';

if (config.reviews === false) $('.voices').style.display = 'none';

const note = $('.note');
let noteTimer;
function say(text) {
  note.hidden = false; note.textContent = text;
  clearTimeout(noteTimer);
  noteTimer = setTimeout(() => { note.hidden = true; }, 4000);
}
const contacts = {
  whatsapp: ['WhatsApp', config.whatsapp && 'https://wa.me/' + config.whatsapp.replace(/\D/g, '')],
  email: ['Email', config.email && 'mailto:' + config.email],
  linkedin: ['LinkedIn', config.linkedin],
};
for (const a of document.querySelectorAll('[data-contact]')) {
  const [label, url] = contacts[a.dataset.contact];
  if (url) { a.href = url; if (a.dataset.contact !== 'email') { a.target = '_blank'; a.rel = 'noopener'; } }
  else a.addEventListener('click', e => { e.preventDefault(); say(label + ' link is coming soon.'); });
}
for (const a of document.querySelectorAll('[data-soon]')) a.addEventListener('click', e => { e.preventDefault(); say(a.dataset.soon + ' is coming soon.'); });
// ---------- letter mark: the eyes follow the pointer, and look around again after 2.5s of stillness ----------
{
  const logo = $('.logo'), look = $('.look'), still = matchMedia('(prefers-reduced-motion: reduce)');
  let idle;
  const follow = e => {
    if (still.matches) return;
    const b = logo.getBoundingClientRect(), dx = e.clientX - b.left - b.width / 2, dy = e.clientY - b.top - b.height / 2;
    const far = Math.hypot(dx, dy) || 1, pull = Math.min(1, far / 90);
    logo.classList.add('led');
    // the eyes rest right of centre, so their travel is centred at -9
    look.style.transform = `translate(${-9 + dx / far * pull * 15}px,${dy / far * pull * 13}px)`;
    clearTimeout(idle);
    idle = setTimeout(() => {
      look.style.transform = '';
      idle = setTimeout(() => logo.classList.remove('led'), 200);
    }, 2500);
  };
  addEventListener('pointermove', follow, { passive: true });
  addEventListener('pointerdown', follow, { passive: true });
}

const menu = $('.menu'), links = $('.links');
const toggle = open => { menu.setAttribute('aria-expanded', open); menu.textContent = open ? 'Close' : 'Menu'; links.classList.toggle('open', open); };
menu.addEventListener('click', () => toggle(menu.getAttribute('aria-expanded') !== 'true'));
addEventListener('keydown', e => { if (e.key === 'Escape' && links.classList.contains('open')) { toggle(false); menu.focus(); } });
links.addEventListener('click', e => {
  const a = e.target.closest('a');
  if (!a) return;
  toggle(false);
  if (!$(a.hash)) { e.preventDefault(); say(a.textContent + ' section is coming soon.'); }
});

// ---------- helpers ----------
const phys = o => new THREE.MeshPhysicalMaterial(o);
const mesh = (geo, mat, x = 0, y = 0, z = 0) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  return m;
};
const extrude = (shape, depth, bevel, seg = 10) => new THREE.ExtrudeGeometry(shape, {
  depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: seg, curveSegments: 48,
});
function archShape(w, h) {
  const s = new THREE.Shape(), r = w / 2;
  s.moveTo(-r, -2); s.lineTo(-r, h - r); s.absarc(0, h - r, r, Math.PI, 0, true); s.lineTo(r, -2); s.closePath();
  return s;
}
function sun(scene, color, power, x, y, z, size = 5) {
  const l = new THREE.DirectionalLight(color, power);
  l.position.set(x, y, z);
  l.castShadow = true;
  l.shadow.mapSize.set(1024, 1024);
  l.shadow.radius = 8; l.shadow.normalBias = 0.03;
  Object.assign(l.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: .1, far: 30 });
  scene.add(l);
}
// a studio of soft light panels, used only for reflections
function studio(renderer, base, panels) {
  const s = new THREE.Scene();
  s.background = new THREE.Color(base);
  for (const [color, power, x, y, z, w, h] of panels) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  }
  const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(s, .03).texture;
  p.dispose();
  return t;
}

// ---------- the figure in the arch ----------
function build(renderer) {
  const scene = new THREE.Scene(), g = new THREE.Group();
  scene.environment = studio(renderer, '#8e9cc8', [['#ffffff', 5, -5, 4, 5, 4, 6], ['#ffffff', 3, 6, 2, 3, 2, 7], ['#5c7cff', 3, 0, -4, 5, 8, 2]]);
  scene.environmentIntensity = .7;
  const arches = [];
  // nested arches, each step deeper and darker
  [[4.5, 6.3, 0, '#5b7dff'], [3.9, 5.95, -.45, '#3a5df5'], [3.3, 5.6, -.9, '#2242d6']].forEach(([w, h, z, c], i, all) => {
    let s = archShape(w, h); const next = all[i + 1];
    if (next) { // cut the opening from just below the shape's own foot, so it stays a clean frame
      const q = archShape(next[0] - .06, next[1] - .03);
      s = new THREE.Shape([...s.getPoints(48).slice(0, -1), ...q.getPoints(48).slice(0, -1).reverse()]);
    }
    const arch = mesh(extrude(s, .5, .02, 4), phys({ color: c, roughness: .38, clearcoat: .5, clearcoatRoughness: .3 }), 0, 0, z);
    arches.push(arch); g.add(arch);
  });
  // bust: a stand-in until the real portrait arrives
  const skin = phys({ color: '#f1f3fb', roughness: .42, clearcoat: .35, clearcoatRoughness: .4 });
  const dark = phys({ color: '#11162a', roughness: .3, clearcoat: 1, clearcoatRoughness: .15 });
  const bust = new THREE.Group();
  const curve = pts => new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(p => new THREE.Vector2(...p))).getPoints(80), 72);
  const head = new THREE.Group();
  const skull = mesh(curve([[.001, -1.02], [.34, -.97], [.58, -.76], [.73, -.36], [.79, .05], [.76, .45], [.58, .82], [.3, .99], [.001, 1.03]]), skin);
  skull.scale.set(.94, 1, 1.06);
  head.add(skull);
  const band = mesh(new THREE.TorusGeometry(.93, .075, 20, 80, Math.PI), dark, 0, .12, 0);
  band.scale.y = 1.08; head.add(band);
  for (const s of [-1, 1]) {
    const cup = mesh(new THREE.CapsuleGeometry(.27, .16, 12, 32), dark, s * .83, -.02, .02);
    cup.scale.set(.6, 1, 1); head.add(cup);
    const pad = mesh(new THREE.TorusGeometry(.2, .035, 14, 40), phys({ color: '#4a6bff', roughness: .25, clearcoat: 1 }), s * .995, -.02, .02);
    pad.rotation.y = Math.PI / 2; head.add(pad);
  }
  // visor with two lit eyes
  const visor = mesh(new THREE.SphereGeometry(.86, 64, 24, .3, Math.PI - .6, Math.PI / 2 - .27, .5), dark, 0, .06, 0);
  visor.scale.set(.97, 1, 1.12); visor.material.side = THREE.DoubleSide; head.add(visor);
  const eyes = new THREE.Group(), lit = new THREE.MeshBasicMaterial({ color: '#cfe0ff', toneMapped: false });
  for (const s of [-1, 1]) {
    const e = new THREE.Mesh(new THREE.CapsuleGeometry(.045, .12, 8, 20), lit);
    e.position.set(s * .24, 0, 0); e.scale.z = .35; e.rotation.y = s * .28; eyes.add(e);
  }
  eyes.position.set(0, .06, .945); head.add(eyes);
  head.position.y = 3.35; bust.add(head);
  const body = mesh(curve([[1.62, -1.5], [1.6, .6], [1.5, 1.2], [1.2, 1.6], [.75, 1.82], [.56, 2.0], [.5, 2.12], [.47, 2.16]]), phys({ color: '#141b3a', roughness: .62, clearcoat: .15 }));
  body.scale.z = .6; bust.add(body);
  bust.add(mesh(new THREE.CylinderGeometry(.35, .42, 1, 48), skin, 0, 2.4, 0));
  bust.position.z = .75; g.add(bust);
  g.position.y = -3.5; scene.add(g);
  sun(scene, '#ffffff', 2.4, -4, 5, 7);
  return { scene, g, arches, bust, head, eyes };
}

// ---------- stage ----------
const stage = $('.stage'), calm = matchMedia('(prefers-reduced-motion: reduce)');
const BOX = [4.7, 5.7], FOOT = -2.35; // area that must always fit, and the height where the figure is cropped
const camera = new THREE.PerspectiveCamera(26, 1, .1, 100);
const aim = { x: 0, y: 0 }, now = { x: 0, y: 0 };
let renderer, fig, seen = true;

function draw(ms = 0) {
  const t = calm.matches ? 0 : ms / 1000;
  now.x += (aim.x - now.x) * .07; now.y += (aim.y - now.y) * .07;
  const { g, head, eyes } = fig;
  const p = fly ? journey(t) : 0;
  if (p > 0 && p < 1) shoot(p, t);
  fig.bust.visible = p <= 0;
  if (!seen) return;
  g.rotation.y = now.x * .14;
  head.rotation.set(now.y * .2, now.x * .55 + Math.sin(t * .6) * .1, Math.sin(t * .6 + 1) * .03);
  eyes.position.x = now.x * .07; eyes.position.y = .06 - now.y * .04;
  renderer.render(fig.scene, camera);
}
function run() { renderer.setAnimationLoop((seen || away) && !calm.matches ? draw : null); }

// ---------- the journey: on scroll the figure leaves the arch and settles in the About card ----------
const wide = matchMedia('(min-width: 961px)'), card = $('.portrait'), about = $('.about');
const flyer = document.createElement('canvas'), ink = flyer.getContext('2d'), shot = new THREE.PerspectiveCamera(26, 1, .1, 100);
flyer.className = 'flyer'; flyer.setAttribute('aria-hidden', 'true');
let fly = false, away = false;
const mix = (a, b, p) => a + (b - a) * p, ease = p => p * p * (3 - 2 * p), part = (p, a, b) => ease(Math.min(1, Math.max(0, (p - a) / (b - a))));

// 0 in the hero, 1 once the About heading has reached the top of the screen
function journey() {
  const end = about.getBoundingClientRect().top + scrollY + 50;
  return Math.min(1, Math.max(0, scrollY / end));
}
function track() {
  const p = fly ? journey() : 0, was = away;
  away = p > 0 && p < 1;
  root.classList.toggle('away', away);
  root.classList.toggle('home', p >= 1);
  if (!away) veil(null);
  if (away !== was && renderer) { run(); if (!away) draw(performance.now()); }
}
// the heading appears line by line as the figure drops past it
function veil(y) {
  for (const el of about.children) {
    if (el === card || el.className === 'cells') continue;
    const m = y === null ? '' : `linear-gradient(#000 ${y - el.getBoundingClientRect().top - 50}px, transparent ${y - el.getBoundingClientRect().top + 10}px)`;
    el.style.webkitMaskImage = el.style.maskImage = m;
  }
}
function shoot(p, t) {
  const { g, head, eyes, bust, arches, scene } = fig, S = stage.getBoundingClientRect(), C = card.getBoundingClientRect();
  const k = part(p, .1, 1), ratio = C.width / C.height, w0 = S.height * ratio, x0 = S.left + (S.width - w0) / 2;
  const full = mix(S.height, C.height, k), h = full * (1 - .16 * Math.sin(Math.PI * p)), w = h * ratio; // a little smaller in mid-air, so it clears the text
  const x = mix(x0, C.left, part(p, .42, .95)) + (full - h) * ratio / 2, y = mix(S.top, C.top, mix(p, k, .5));
  // one camera that starts as the hero's view of the figure and ends as the portrait's
  camera.setViewOffset(S.width, S.height, x0 - S.left, 0, w0, S.height);
  shot.position.lerpVectors(camera.position, { x: -.2, y: -1.05, z: 10.6 }, k);
  shot.aspect = ratio; shot.updateProjectionMatrix();
  shot.projectionMatrix.elements.forEach((e, i, all) => { all[i] = mix(camera.projectionMatrix.elements[i], e, k); });
  shot.projectionMatrixInverse.copy(shot.projectionMatrix).invert();
  camera.clearViewOffset();
  g.rotation.y = mix(now.x * .14, -.3, k);
  head.rotation.set(mix(now.y * .2, .02, k), mix(now.x * .55 + Math.sin(t * .6) * .1, .5, k), mix(Math.sin(t * .6 + 1) * .03, -.03, k));
  eyes.position.x = mix(now.x * .07, .05, k); eyes.position.y = mix(.06 - now.y * .04, .06, k);
  // drawn in a corner of the one WebGL canvas, then copied out
  const cv = renderer.domElement, r = renderer.getPixelRatio(), vh = Math.min(S.height, h), vw = vh * ratio, pw = Math.round(vw * r), ph = Math.round(vh * r);
  arches.forEach(a => { a.visible = false; }); bust.visible = true;
  renderer.setViewport(0, 0, vw, vh); renderer.setScissor(0, 0, vw, vh); renderer.setScissorTest(true);
  renderer.render(scene, shot);
  if (flyer.width !== pw || flyer.height !== ph) { flyer.width = pw; flyer.height = ph; } else ink.clearRect(0, 0, pw, ph);
  ink.drawImage(cv, 0, cv.height - ph, pw, ph, 0, 0, pw, ph);
  renderer.setScissorTest(false); renderer.setViewport(0, 0, S.width, S.height);
  arches.forEach(a => { a.visible = true; });
  const solid = part(p, .8, 1), at = [[1, 56], [.82, 65.7], [.4, 78], [.08, 89.4], [0, 97.4]].map(([a, s]) => `rgba(0,0,0,${mix(a, 1, solid)}) ${s}%`);
  flyer.style.cssText = `width:${w}px;height:${h}px;transform:translate(${x}px,${y}px);border-radius:${26 * solid}px;`
    + `-webkit-mask-image:linear-gradient(${at});mask-image:linear-gradient(${at})`;
  veil(y + h * .06);
}
function fit() {
  const w = stage.clientWidth, h = stage.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  const half = Math.max(BOX[1] / 2, BOX[0] / 2 / camera.aspect);
  camera.position.set(0, FOOT + half, half / Math.tan(camera.fov * Math.PI / 360) + 1);
  camera.updateProjectionMatrix();
  draw(performance.now());
}
// opening: the arches rise one by one, the figure follows, the two words slide out from behind
function intro() {
  const { arches, bust, eyes } = fig, tl = gsap.timeline({ defaults: { duration: .9, ease: 'power3.out' } });
  tl.from(arches.map(a => a.position), { y: -7, stagger: .1 }, 0)
    .from(bust.position, { y: -5 }, .35)
    .from('.tag', { x: i => i < 3 ? 150 : -150, y: 70, scale: .2, opacity: 0, stagger: { each: .09, from: 'random' }, duration: .95, ease: 'back.out(1.7)' }, .7)
    .from('.name span', { xPercent: i => i ? -90 : 90, opacity: 0 }, .5)
    .from(eyes.scale, { y: .05, duration: .3, ease: 'power2.out' }, 1.15);
  gsap.timeline({ repeat: -1, repeatDelay: 3.6, delay: 3 }).to(eyes.scale, { y: .08, duration: .08, repeat: 1, yoyo: true });
}
function start() {
  if (navigator.connection?.saveData) return root.classList.add('still');
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.shadowMap.enabled = true;
    fig = build(renderer);
  } catch { return root.classList.add('still'); }
  const cv = renderer.domElement;
  cv.setAttribute('role', 'img');
  cv.setAttribute('aria-label', $('.stage img').alt);
  cv.addEventListener('webglcontextlost', () => { renderer.setAnimationLoop(null); cv.remove(); fly = away = false; root.classList.remove('fly', 'away'); veil(null); root.classList.add('still'); });
  if (!calm.matches && window.gsap) intro();
  stage.append(cv);
  const sizes = new ResizeObserver(fit), sight = new IntersectionObserver(e => { seen = e.at(-1).isIntersecting; run(); });
  sizes.observe(stage); sight.observe(stage);
  document.body.append(flyer);
  const plan = () => { fly = wide.matches && !calm.matches; root.classList.toggle('fly', fly); track(); };
  wide.addEventListener('change', plan); calm.addEventListener('change', plan);
  addEventListener('scroll', track, { passive: true });
  fit(); plan(); run();
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { aim.x = e.clientX / innerWidth * 2 - 1; aim.y = e.clientY / innerHeight * 2 - 1; } });
  calm.addEventListener('change', run);
}
start();

// ---------- project cards: they arrive one by one, each new card covering the last ----------
{
  const pile = $('.pile'), cards = [...pile.querySelectorAll('.project')], sheets = cards.map(c => c.firstElementChild);
  let stops = [], vh = 0;
  const clamp = v => Math.min(1, Math.max(0, v));

  // A card taller than the screen sticks once its bottom edge is visible, so all of it can be read first.
  const measure = () => {
    vh = innerHeight;
    let y = pile.getBoundingClientRect().top + scrollY;
    stops = cards.map((card, i) => {
      const h = card.offsetHeight, top = h + 72 > vh ? vh - h - 20 : (vh - h) / 2 + 12;
      const gap = Math.max(28, vh - h - top + vh * .18); // keeps the next card off screen until this one has settled
      card.style.setProperty('--top', top + 'px');
      cards[i + 1]?.style.setProperty('--gap', gap + 'px');
      const stop = { y, top };
      y += h + gap;
      return stop;
    });
  };
  const paint = () => {
    const come = stops.map(s => clamp((scrollY - (s.y - vh)) / (vh - s.top)));
    sheets.forEach((sheet, i) => {
      const depth = come.slice(i + 1).reduce((a, b) => a + b, 0), rise = i ? 0 : 1 - clamp(come[0] * 1.6);
      gsap.set(sheet, { scale: 1 - .045 * depth - .08 * rise, y: -15 * depth + 90 * rise });
    });
  };
  pile.classList.add('stack');
  measure();
  // Tabbing to a button under another card brings its card back on top.
  pile.addEventListener('focusin', e => {
    const i = cards.indexOf(e.target.closest('.project'));
    if (i >= 0 && e.target.matches(':focus-visible')) scrollTo({ top: stops[i].y - stops[i].top, behavior: 'instant' });
  });
  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.addEventListener('refreshInit', measure);
    gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
      ScrollTrigger.create({ trigger: pile, start: 'top bottom', end: 'bottom top', onUpdate: paint, onRefresh: paint });
      return () => gsap.set(sheets, { clearProps: 'transform' });
    });
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
  } else addEventListener('resize', measure);
}

// ---------- About cards: badges pop in and tags drop in, then keep moving while on screen ----------
{
  const seen = new IntersectionObserver(list => list.forEach(e => e.target.classList.toggle('rest', !e.isIntersecting)));
  document.querySelectorAll('.count, .tilt, .crew, .reel, .doc, .flow, .strip, .stage, .talks, .chat').forEach(el => seen.observe(el));
  if (window.gsap && window.ScrollTrigger) gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    gsap.from('.orbs li', {
      scale: 0, y: 90, duration: 1, ease: 'back.out(1.8)', stagger: .14,
      scrollTrigger: { trigger: '.orbs', start: 'top 85%' },
    });
    gsap.from('.tilt li', {
      y: -420, rotation: i => [-24, 18, -14, 60][i], duration: 1.3, ease: 'bounce.out', stagger: { each: .16, from: 2 },
      scrollTrigger: { trigger: '.tilt', start: 'top 85%' },
    });
  });
  if (window.gsap && window.ScrollTrigger) gsap.matchMedia().add('(max-width: 960px) and (prefers-reduced-motion: no-preference)', () => {
    gsap.from('.portrait img', { scale: .55, transformOrigin: '50% 100%', ease: 'none', scrollTrigger: { trigger: '.portrait', start: 'top bottom', end: 'center 55%', scrub: true } });
  });
}

// ---------- testimonials: the bar under the arrows fills, then the next review comes in ----------
{
  const box = $('.talks'), slides = [...box.querySelectorAll('.slide')], bars = [...box.querySelectorAll('.bars i')], list = $('.slides');
  let at = 0;
  const show = n => {
    at = (n + slides.length) % slides.length;
    slides.forEach((s, i) => { s.classList.toggle('on', i === at); s.inert = i !== at; });
    bars.forEach((b, i) => b.classList.toggle('on', i === at));
  };
  // once someone uses the arrows, the reviews stop moving by themselves and changes are read aloud
  const turn = step => { box.classList.add('held'); list.setAttribute('aria-live', 'polite'); show(at + step); };
  $('.prev').onclick = () => turn(-1);
  $('.next').onclick = () => turn(1);
  $('.bars').addEventListener('animationend', () => show(at + 1));
  show(0);
}
