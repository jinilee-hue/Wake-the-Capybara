/* 시안 A — Golden Lagoon view: 3D 카피바라 프레임 크로스페이드 + 단계별 모션 */
window.WTC_AUDIO = { snore: 'untilFirst' };   // 코 고는 소리: 자는 동안 + 첫 터치까지만 (BGM·효과음은 기본값)
window.WTC_VIEW = (() => {
  const capy = document.getElementById('capy');
  const body = capy.querySelector('.c-body');
  const wrap = document.createElement('div'); wrap.className = 'c-wrap';
  capy.insertBefore(wrap, body); wrap.appendChild(body);
  wrap.appendChild(capy.querySelector('.zzz'));

  // [canvas w, h, bbox x0, y0, x1, y1] of the half-size webp frames
  const F = {
    asleep: [768, 512, 35, 24, 761, 487], earwiggle: [768, 512, 23, 4, 768, 496], earwiggle2: [768, 512, 31, 19, 763, 487],
    eyeopen: [768, 512, 10, 5, 768, 501], awake: [768, 512, 136, 5, 671, 508],
    stretch: [612, 642, 0, 7, 593, 631], stretch2: [604, 651, 39, 4, 584, 636],
  };
  const SC = 0.42;   // 카피바라 크기 (0.56 → 0.42)
  const LYING = { cx: (35 + 761) / 2, bottom: 487 };          // the lying frames share one canvas → one anchor
  const img = {};
  Object.entries(F).forEach(([name, [w, h, x0, , x1, y1]]) => {
    const im = new Image();
    im.src = `assets/img/capy_${name}.webp`; im.className = 'cf'; im.alt = ''; im.draggable = false;
    const shared = w === 768;
    const cx = shared ? LYING.cx : (x0 + x1) / 2, by = shared ? LYING.bottom : y1;
    Object.assign(im.style, { width: `${w * SC}px`, left: `${-cx * SC}px`, bottom: `${-(h - by) * SC}px` });
    body.appendChild(im); img[name] = im;
  });

  // closed-eye patch over the 'eyeopen' frame (same canvas): revealed top-down like a lid → blinks / dozes (CSS)
  const lid = new Image(); lid.src = 'assets/img/capy_blink.webp'; lid.className = 'blink'; lid.alt = ''; lid.draggable = false;
  Object.assign(lid.style, { width: `${768 * SC}px`, left: `${-LYING.cx * SC}px`, bottom: `${-(512 - LYING.bottom) * SC}px` });
  body.appendChild(lid);

  const LYING_SET = new Set(['asleep', 'earwiggle', 'earwiggle2', 'eyeopen']);
  let cur = null, loopT = 0, fadeT = 0;
  // crossfade without the see-through dip: the old frame stays opaque underneath while the new one fades in on top
  const show = (name, snap) => {
    if (cur === name) return;
    const prev = cur && img[cur], next = img[name];
    clearTimeout(fadeT);
    Object.values(img).forEach(im => { if (im !== prev && im !== next) im.classList.remove('on', 'fadein', 'fadeout'); });
    if (snap || !prev) {
      Object.values(img).forEach(im => im.classList.remove('fadein'));
      prev && prev.classList.remove('on'); next.classList.add('on');
    } else {
      // different silhouette (lying ↔ sitting, stretch ↔ stretch2, → awake): no crossfade (it shows two bodies at once) —
      // swap at once, masked by a quick squash; aligned lying frames (only ears/eyes differ) still crossfade
      const poseChange = !(LYING_SET.has(cur) && LYING_SET.has(name));
      if (poseChange) {
        Object.values(img).forEach(im => im.classList.remove('fadein', 'fadeout'));
        prev.classList.remove('on'); next.classList.add('on'); once('swap', 280);
      } else {
        next.classList.remove('on'); next.classList.add('fadein'); void next.offsetWidth; next.classList.add('on');
        fadeT = setTimeout(() => { if (cur === name) { prev.classList.remove('on'); next.classList.remove('fadein'); } }, 300);
      }
    }
    cur = name; capy.dataset.f = name;
  };
  const once = (cls, ms) => { capy.classList.remove(cls); void capy.offsetWidth; capy.classList.add(cls); setTimeout(() => capy.classList.remove(cls), ms); };
  // life: the frames are aligned to 'asleep', so swapping them only moves the ears/eyes (no body pop)
  let mode = 'sleep', lifeT = 0, seqT = [];
  const rnd = (a, b) => a + Math.random() * (b - a);
  const seq = steps => { seqT.forEach(clearTimeout); seqT = steps.map(([f, t]) => setTimeout(() => show(f, true), t)); };
  const TWITCH = [[['earwiggle2', 0], ['earwiggle', 110], ['earwiggle2', 220], ['asleep', 340]],
                  [['earwiggle2', 0], ['asleep', 140], ['earwiggle2', 300], ['asleep', 430]],
                  [['earwiggle', 0], ['earwiggle2', 120], ['asleep', 260]]];
  const life = () => {
    clearTimeout(lifeT);
    if (mode === 'sleep') { seq([['earwiggle2', 0], ['asleep', 150]]); lifeT = setTimeout(life, rnd(5500, 9000)); }          // 자다가 가끔 귀 한 번 쫑긋
    else if (mode === 'ears') { seq(TWITCH[Math.floor(Math.random() * TWITCH.length)]); lifeT = setTimeout(life, rnd(1300, 2500)); }   // 1단계: 귀가 자꾸 쫑긋쫑긋
  };
  const setMode = m => { mode = m; clearTimeout(lifeT); seqT.forEach(clearTimeout); seqT = []; };
  const sparks = (n, spread, sizes) => {
    const box = capy.querySelector('.sparks');
    for (let i = 0; i < n; i++) {
      const s = document.createElement('i'), a = (Math.PI * 2 * i) / n + Math.random() * .4, r = spread * (.6 + Math.random() * .5);
      s.style.setProperty('--dx', `${Math.cos(a) * r}px`); s.style.setProperty('--dy', `${Math.sin(a) * r - 30}px`);
      s.style.setProperty('--s', (sizes[0] + Math.random() * (sizes[1] - sizes[0])).toFixed(2));
      s.style.background = i % 3 ? 'var(--gold)' : '#FFFFFF';
      box.appendChild(s); setTimeout(() => s.remove(), 1000);
    }
  };
  const confetti = () => {
    const box = document.querySelector('#ending .confetti'); box.innerHTML = '';
    const C = ['#FFD24A', '#FF8A1F', '#59AE3D', '#9BDB5E', '#FFFFFF', '#1F8A92'];
    for (let i = 0; i < 46; i++) {
      const c = document.createElement('i');
      c.style.cssText = `--x:${Math.random() * 1280}px;--c:${C[i % C.length]};--w:${10 + Math.random() * 14}px;--t:${2.6 + Math.random() * 2.4}s;--dl:${-Math.random() * 4}s;--dx:${(Math.random() - .5) * 160}px`;
      box.appendChild(c);
    }
  };

  return {
    reset() {
      setMode('sleep'); ['wiggle', 'hop', 'perk', 'stretch', 'joy', 'flinch'].forEach(c => capy.classList.remove(c)); show('asleep', true);
      lifeT = setTimeout(life, rnd(3500, 6000));
    },
    intro() {}, start() {},
    tap() { sparks(7, 70, [.4, .8]); return 0; },
    flinch() { once('flinch', 220); },
    stage(n) {
      if (n === 1) { setMode('ears'); once('wiggle', 900); life(); return 900; }                                    // 눈은 감은 채 귀만 쫑긋
      if (n === 2) { setMode('eyes'); show('eyeopen'); once('perk', 700); return 700; }                              // 실눈 뜨고 고개 살짝 — 깜빡/꾸벅은 CSS
      if (n === 3) { setMode('stretch'); show('stretch'); once('stretch', 700); seqT.push(setTimeout(() => show('stretch2'), 650)); return 700; }   // 일어나 기지개
      return 0;
    },
    awake() { setMode('awake'); show('awake'); once('joy', 1200); sparks(16, 170, [.7, 1.4]); setTimeout(() => sparks(12, 140, [.5, 1.1]), 450); },
    ending() { confetti(); },
  };
})();
