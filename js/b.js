/* 시안 B — Onsen Night (페인팅 버전) view
 * 캐릭터 = capybara.png 시트 포즈 (sleeping → earstwitch → halfopen → surprised → finish), 모두 정면
 * 터치마다 나무의 초록 유자 하나가 노랗게 익어 머리로 '콩' — 1·2번째는 물로 튕기고 3번째는 수건 위에 올라앉는다 */
// 시안 B 음악·효과음 (tools/make_audio.py 로 합성): core.js 보다 먼저 읽힌다
window.WTC_AUDIO = { snore: 'first', bgm: 'assets/audio/b/bgm.mp3', bgmVol: .22,
  sfx: { ripen: ['assets/audio/b/ripen.mp3', .55], splash: ['assets/audio/b/splash.mp3', .5], plop: ['assets/audio/b/plop.mp3', .5],
    flick: ['assets/audio/b/flick.mp3', .25], yawn: ['assets/audio/b/yawn.mp3', .45] } };
window.WTC_VIEW = (() => {
  const sfx = n => window.WTC && window.WTC.sfx && window.WTC.sfx(n);
  const $ = s => document.querySelector(s);
  const world = $('.world'), capy = $('#capy'), wrap = capy.querySelector('.c-wrap'), spr = capy.querySelector('.c-spr');
  const towel = capy.querySelector('.towel'), fx = $('.fx');
  const IMG = 'assets/img/b/';

  /* ---------------------------------------------------------------- the painting covers the whole screen */
  const IMW = 1286, IMH = 800;
  // 온천 돌담의 바깥 윤곽(밤·아침 그림을 합친 것, 그림 좌표) — 플레이어 테두리 선은 이 윤곽 바로 앞에서 부드럽게 사라진다
  // (피드백 ⑥ '겹치지 않게': 선이 돌 밑으로 파고들지 않음)
  const POOL = [[539.4,793.1],[545.0,799.4],[1284.1,799.4],[1285.4,598.4],[1274.1,587.7],[1257.7,581.5],[1250.8,567.6],[1238.3,555.1],[1225.1,546.3],[1224.5,542.5],[1230.7,536.3],[1220.7,526.2],[1073.1,526.2],[1068.7,530.6],[1060.6,529.3],[1057.4,526.2],[1045.5,526.2],[1043.0,528.7],[1031.7,527.5],[1029.2,530.0],[1024.2,526.2],[1016.0,526.2],[1012.9,529.3],[1009.7,526.2],[938.8,526.2],[935.0,530.0],[931.2,526.2],[887.9,526.2],[884.8,529.3],[881.6,526.2],[811.9,526.2],[809.4,528.7],[806.9,526.2],[784.9,526.2],[782.4,528.7],[779.3,526.2],[752.9,526.2],[725.3,553.8],[735.3,563.9],[778.0,562.6],[782.4,558.2],[786.8,562.0],[806.9,561.4],[810.0,558.2],[813.2,561.4],[823.2,561.4],[821.3,563.9],[796.8,568.3],[780.5,573.9],[757.3,594.0],[747.9,619.8],[747.2,630.4],[736.6,638.0],[722.7,651.8],[715.2,681.3],[717.1,698.9],[688.2,711.4],[670.0,715.8],[664.3,720.9],[639.2,718.4],[622.3,725.3],[603.4,743.5],[592.8,742.8],[585.2,745.4],[570.8,759.8],[565.1,772.4],[555.1,775.5]];
  const vf = $('.vp-frame');
  const fitWorld = () => {
    const s = Math.min(innerWidth / 1280, innerHeight / 800);
    const bx = Math.max(0, (innerWidth / s - 1280) / 2) + 1, by = Math.max(0, (innerHeight / s - 800) / 2) + 1;
    const W = 1280 + 2 * bx, H = 800 + 2 * by, k = Math.max(W / IMW, H / IMH);
    const tx = -bx + (W - IMW * k) / 2, ty = -by + (H - IMH * k) / 2;
    world.style.transform = `translate(${tx}px, ${ty}px) scale(${k})`;
    // frame-local mask: white everywhere, the pool outline blurred out (layout offsets ignore the entrance transform)
    let fx = 0, fy = 0, e = vf; while (e && e.id !== 'app') { fx += e.offsetLeft; fy += e.offsetTop; e = e.offsetParent; }
    const fw = vf.offsetWidth, fh = vf.offsetHeight;
    const d = 'M' + POOL.map(([x, y]) => `${(x * k + tx - fx).toFixed(1)} ${(y * k + ty - fy).toFixed(1)}`).join('L') + 'Z';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${fw}" height="${fh}"><defs><filter id="b" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6"/></filter>`
      + `<mask id="m"><rect x="-60" y="-60" width="${fw + 120}" height="${fh + 120}" fill="#fff"/><path d="${d}" fill="#000" filter="url(#b)"/></mask></defs>`
      + `<rect width="${fw}" height="${fh}" fill="#fff" mask="url(#m)"/></svg>`;
    vf.style.setProperty('--fmask', `url("data:image/svg+xml,${encodeURIComponent(svg)}")`);
  };
  addEventListener('resize', fitWorld); fitWorld();

  // twinkles in the painted sky
  const tw = $('.twinkle');
  for (let i = 0; i < 26; i++) {
    const t = document.createElement('i');
    t.style.cssText = `left:${Math.random() * 1286}px;top:${10 + Math.random() * 320}px;--t:${2.4 + Math.random() * 3}s;--dl:${-Math.random() * 5}s`;
    tw.appendChild(t);
  }

  /* ---------------------------------------------------------------- capybara
   * 정면 얼굴(sleeping·halfopen·open·surprised + 만든 하품 yawn)은 같은 자리에 정합해 겹쳐 두고 눈·입만 바꿔 깜빡인다.
   * 귀는 얼굴에서 떼어 낸 레이어(parts/sleeping_ear*)를 공유해 따로 살랑인다. 만세(finish)는 기지개 포즈.
   * d = [w, h, ax, ay] webp 크기 + 몸 아래 중앙, k = 표시 배율, depth = 수면 아래로 잠기는 깊이, towel = [x, y, rot, scale] */
  const WL = 330;                                     // water line inside #capy
  const S = {
    front:  { d: [253, 199, 126, 198], k: .86, depth: 30, towel: [.5, .03, -5, 1] },
    finish: { d: [313, 276, 157, 274], k: 1.16, depth: 118, towel: [.5, .03, -4, .82] },
  };
  Object.values(S).forEach(c => { const [w, h, ax, ay] = c.d; c.W = w * c.k; c.H = h * c.k; c.x = 200 - ax * c.k; c.y = WL + c.depth - ay * c.k; });
  const FACES = { sleeping: [253, 0, 0], halfopen: [254, .85, .91], open: [254, .85, .26], surprised: [255, 1.17, 1.74], yawn: [254, .85, .91] };  // [w, reg dx, dy]
  const K = S.front.k;
  const front = document.createElement('div'); front.className = 'c-front';
  Object.assign(front.style, { left: `${S.front.x}px`, top: `${S.front.y}px`, width: `${S.front.W}px`, height: `${S.front.H}px` });
  const face = {};
  Object.entries(FACES).forEach(([n, [w, dx, dy]]) => {
    const im = new Image(); im.src = `${IMG}parts/${n}_base.webp?v=e2`; im.alt = ''; im.draggable = false; im.className = 'fb';
    Object.assign(im.style, { width: `${w * K}px`, left: `${-dx * K}px`, top: `${-dy * K}px` });
    front.appendChild(im); face[n] = im;
  });
  // 귀 = 시트의 손그림 귀 프레임(보통·쫑긋·늘어짐)을 머리 윗부분째 겹쳐 바꿔 끼운다 — 회전하지 않아 면이 깨지지 않는다
  const cap = {};
  [['n', 'sleeping'], ['up', 'earsup'], ['down', 'earsdown']].forEach(([k, src]) => {
    const im = new Image(); im.src = `${IMG}parts/cap_${src}.webp?v=c2`; im.alt = ''; im.draggable = false; im.className = 'cap';
    Object.assign(im.style, { width: `${(253 + 60) * K}px`, left: `${-30 * K}px`, top: `${-34 * K}px` });   // 30·34px 여백: 귀 끝이 잘리지 않게
    front.appendChild(im); cap[k] = im;
  });
  cap.n.classList.add('on');
  spr.appendChild(front);
  const fin = new Image(); fin.src = `${IMG}finish.webp`; fin.alt = ''; fin.draggable = false; fin.className = 'c-finish';
  Object.assign(fin.style, { width: `${S.finish.W}px`, left: `${S.finish.x}px`, top: `${S.finish.y}px` });
  spr.appendChild(fin);

  // the third yuzu ends up sitting on the towel
  const hat = document.createElement('img'); hat.src = `${IMG}yuzu.webp`; hat.alt = ''; hat.className = 'yz-hat';
  Object.assign(hat.style, { position: 'absolute', left: 0, top: 0, width: '56px', zIndex: 4, opacity: 0, pointerEvents: 'none', transition: 'transform .3s cubic-bezier(.3,1.3,.5,1)' });
  wrap.appendChild(hat);
  let cur = null, body = 'front';
  const headAt = () => { const c = S[body], [tx, ty, rot, sc] = c.towel; return { x: c.x + c.W * tx, y: c.y + c.H * ty, rot, sc }; };
  const place = () => {
    const h = headAt(), tw = 120 * h.sc;
    towel.style.width = `${tw}px`;
    towel.style.transform = `translate(${h.x - tw / 2}px, ${h.y - tw * .42}px) rotate(${h.rot}deg)`;
    hat.style.transform = `translate(${h.x - 28}px, ${h.y - tw * .42 - 44}px) rotate(${h.rot}deg)`;
  };
  const setFace = n => { Object.entries(face).forEach(([k, im]) => im.classList.toggle('on', k === n)); cur = n; };
  const show = name => {                             // name = a face, or 'finish' (whole body)
    const b = name === 'finish' ? 'finish' : 'front';
    if (b !== body) { body = b; capy.classList.toggle('stretching', b === 'finish'); place(); }
    if (b === 'front') setFace(name); else cur = 'finish';
  };
  const once = (cls, ms) => { capy.classList.remove(cls); void capy.offsetWidth; capy.classList.add(cls); setTimeout(() => capy.classList.remove(cls), ms); };

  /* ---------------------------------------------------------------- life: ears flutter, eyes blink (by stage) */
  let earMode = 'rare', eyeMode = 'shut', earT = 0, eyeT = 0;
  const rnd = (a, b) => a + Math.random() * (b - a);
  let earT2 = [];
  const earFrame = k => Object.entries(cap).forEach(([n, im]) => im.classList.toggle('on', n === k));
  const flick = (side, big) => {                       // 쫑긋 ↔ 늘어짐을 손그림 프레임으로 (side: 시작 방향만 바꿈)
    earT2.forEach(clearTimeout); earT2 = [];
    const seq = big ? (side === 'L' ? ['up', 'n', 'down', 'n', 'up', 'n'] : ['down', 'n', 'up', 'n', 'down', 'n']) : (side === 'L' ? ['up', 'n'] : ['down', 'n']);
    const step = big ? 95 : 150;
    seq.forEach((k, i) => earT2.push(setTimeout(() => earFrame(k), i * step)));
  };
  const earLoop = () => {
    clearTimeout(earT);
    if (body === 'front') {
      if (earMode === 'busy') {                       // 1단계: 귀만 쫑긋쫑긋 — 양쪽 번갈아, 가끔 두 번
        const side = Math.random() < .5 ? 'L' : 'R'; flick(side, true); sfx('flick');
        if (Math.random() < .35) setTimeout(() => flick(side === 'L' ? 'R' : 'L', true), 640);
      } else if (earMode === 'calm') {
        flick(Math.random() < .5 ? 'L' : 'R', Math.random() < .5);
      } else if (earMode === 'rare' && Math.random() < .5) {
        flick(Math.random() < .5 ? 'L' : 'R', false);
      }
    }
    earT = setTimeout(earLoop, earMode === 'busy' ? rnd(900, 1700) : earMode === 'calm' ? rnd(2200, 4200) : rnd(4000, 7000));
  };
  const seq = (frames) => frames.forEach(([n, t]) => setTimeout(() => { if (body === 'front') setFace(n); }, t));
  const eyeLoop = () => {
    clearTimeout(eyeT);
    let next = 3000;
    if (body === 'front' && eyeMode === 'drowsy') {   // 2단계: 실눈 — 스르르 감겼다 다시 실눈
      const slow = Math.random() < .35;
      seq([['sleeping', 0], ['halfopen', slow ? 900 : 230]]);
      next = rnd(1500, 2800) + (slow ? 700 : 0);
    } else if (body === 'front' && eyeMode === 'awake') {   // 깸: 또렷한 눈, 자연스러운 깜빡임 (반쯤 → 감음 → 반쯤 → 뜸)
      seq([['halfopen', 0], ['sleeping', 55], ['halfopen', 140], ['open', 200]]);
      if (Math.random() < .2) setTimeout(() => seq([['halfopen', 0], ['sleeping', 55], ['halfopen', 140], ['open', 200]]), 320);
      next = rnd(2400, 4600);
    }
    eyeT = setTimeout(eyeLoop, next);
  };
  const life = (ears, eyes) => { earMode = ears; eyeMode = eyes; earLoop(); eyeLoop(); };

  /* ---------------------------------------------------------------- yuzu on the tree: one ripens per tap */
  // [x, y, stem] = where the stem meets the painted branch (world coords); the fruit centre hangs stem + 34px below
  const BRANCH = [[1000, 258, 14], [1100, 290, 20], [1238, 302, 12]];
  const HANG = BRANCH.map(([x, y, st]) => [x, y + st + 34]);
  const fruits = BRANCH.map(([x, y, st]) => {
    const f = document.createElement('div'); f.className = 'fruit';
    f.style.cssText = `left:${x}px;top:${y}px;--stem:${st}px`;
    f.innerHTML = `<img class="green" src="${IMG}yuzu_green.webp" alt=""><img class="ripe" src="${IMG}yuzu.webp" alt="">`;
    $('.fruits').appendChild(f); return f;
  });

  /* ---------------------------------------------------------------- finale helpers */
  const CAPY = [888, 360];                            // #capy's world position
  const headTop = () => { const h = headAt(); return [CAPY[0] + h.x, CAPY[1] + h.y - 120 * h.sc * .42 + 6]; };
  let actx = null;
  const boing = (p = 1) => {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain(), l = actx.createOscillator(), lg = actx.createGain();
      o.type = 'triangle'; o.frequency.setValueAtTime(260 * p, t); o.frequency.exponentialRampToValueAtTime(620 * p, t + .08); o.frequency.exponentialRampToValueAtTime(330 * p, t + .32);
      l.frequency.value = 22; lg.gain.value = 30 * p; l.connect(lg).connect(o.frequency);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.3, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + .36);
      o.connect(g).connect(actx.destination); o.start(t); l.start(t); o.stop(t + .38); l.stop(t + .38);
    } catch { /* */ }
  };
  const put = (cls, src, x, y, ms, w) => {
    const e = document.createElement('img'); e.className = cls; e.src = src; e.alt = '';
    e.style.left = `${x}px`; e.style.top = `${y}px`; if (w) e.style.width = `${w}px`;
    fx.appendChild(e); setTimeout(() => e.remove(), ms); return e;
  };
  const RIPEN = 320, FALL = 420;                     // 익는 시간 → 떨어지는 시간 (합 = 터치 후 '콩'까지)
  const drop = i => {
    const f = fruits[i], x = BRANCH[i][0], y = HANG[i][1] - 34;   // translate reference = top of the fruit picture
    const [hx, hy] = headTop(), tx = hx + (i - 1) * 10, ty = hy;
    f.classList.add('gone'); f.style.animation = 'none';
    f.style.transformOrigin = `50% ${BRANCH[i][2] + 34}px`;          // spin around the fruit itself, not the branch point
    const a = f.animate([
      { transform: 'translate(0, 0) rotate(0deg)' },
      { transform: 'translate(0, -8px) rotate(-10deg)', offset: .15, easing: 'ease-out' },
      { transform: `translate(${tx - x}px, ${ty - y - 54}px) rotate(${140 + i * 50}deg)` },
    ], { duration: FALL, easing: 'cubic-bezier(.55, 0, .95, .55)', fill: 'forwards' });
    a.onfinish = () => {
      boing(1 + i * .18);
      put('spk', `${IMG}sparkle.webp`, tx + 40, ty - 10, 600);
      if (i < 2) {                                     // bounces off into the water
        // 1st → open water left of the face, 2nd → the water in front, right of the chin (the right rim is rocks)
        const wx = i ? tx + 56 : tx - 120, wy = i ? 748 : 700, r0 = 140 + i * 50;
        const b = f.animate([
          { transform: `translate(${tx - x}px, ${ty - y - 54}px) rotate(${r0}deg)` },
          { transform: `translate(${(tx + wx) / 2 - x}px, ${ty - y - 100}px) rotate(${r0 + 120}deg)`, offset: .4, easing: 'ease-in' },
          { transform: `translate(${wx - x}px, ${wy - y}px) rotate(${r0 + 260}deg)`, opacity: 1, offset: .9 },
          { transform: `translate(${wx - x}px, ${wy - y + 12}px) scale(.8) rotate(${r0 + 280}deg)`, opacity: 0 },
        ], { duration: 640, easing: 'cubic-bezier(.3, .5, .5, 1)', fill: 'forwards' });
        setTimeout(() => { put('spl', `${IMG}splash.webp`, wx, wy, 760, i ? 150 : 0); sfx('plop'); }, 560);
        b.onfinish = () => { f.style.visibility = 'hidden'; };
      } else {                                         // the last one stays on the towel
        f.style.visibility = 'hidden'; hat.style.opacity = 1;
        hat.animate([{ translate: '0 -18px' }, { translate: '0 4px' }, { translate: '0 0' }], { duration: 320, easing: 'cubic-bezier(.3, 1.5, .5, 1)' });
      }
    };
  };

  const petals = () => {
    const box = $('#ending .petals'); box.innerHTML = '';
    for (let i = 0; i < 18; i++) {
      const p = document.createElement('img'); p.src = `${IMG}${i % 3 ? 'yuzu' : 'yuzu_green'}.webp`; p.alt = '';
      p.style.cssText = `--x:${Math.random() * 1280}px;--w:${26 + Math.random() * 22}px;--t:${4 + Math.random() * 3}s;--dl:${-Math.random() * 6}s;--dx:${(Math.random() - .4) * 240}px`;
      box.appendChild(p);
    }
  };
  // ending stars + meter slots → the yuzu picture
  document.querySelectorAll('.end-stars svg').forEach(s => { const im = new Image(); im.src = `${IMG}yuzu.webp`; im.alt = ''; s.replaceWith(im); });

  return {
    reset() {
      ['a-flinch', 'a-perk', 'a-yawn', 'a-stretch', 'a-bonk', 'a-joy', 'stretching'].forEach(c => capy.classList.remove(c));
      fx.innerHTML = ''; hat.style.opacity = 0;
      fruits.forEach(f => { f.getAnimations().forEach(a => a.cancel()); f.className = 'fruit'; f.style.animation = ''; f.style.visibility = ''; f.style.transformOrigin = ''; });
      body = ''; show('sleeping'); life('rare', 'shut');                          // 처음: 쿨쿨 — 귀도 가끔만
    },
    intro() {}, start() {},
    tap(n) {
      const i = n - 1, f = fruits[i];
      f.classList.add('ripe', 'pop'); sfx('ripen'); setTimeout(() => f.classList.remove('pop'), 300);   // 초록 → 노랑
      setTimeout(() => drop(i), RIPEN);                                                   // …익자마자 떨어진다
      return RIPEN + FALL;                                                                // core: 맞은 뒤 움찔 → 다음 단계
    },
    flinch() { once('a-bonk', 420); },
    stage(n) {
      if (n === 1) {                                   // 1단계: 눈은 감은 채 귀만 쫑긋쫑긋
        show('sleeping'); life('busy', 'shut'); flick('L', true);
        return 900;
      }
      if (n === 2) {                                   // 2단계: 실눈 뜨고 → 크게 하품 → 졸린 실눈 깜빡임
        show('halfopen'); life('calm', 'none');
        setTimeout(() => { show('yawn'); once('a-yawn', 1300); sfx('yawn'); }, 320);
        setTimeout(() => { show('halfopen'); life('calm', 'drowsy'); }, 1500);
        return 600;
      }
      if (n === 3) {                                   // 3단계: 깜짝 놀라 눈이 번쩍 → 물 밖으로 쭉 기지개(만세)
        show('surprised'); life('calm', 'none'); once('a-perk', 380);
        setTimeout(() => { show('finish'); once('a-stretch', 900); }, 520);
        return 1100;
      }
      return 0;
    },
    awake() {                                          // 깸: 또렷한 눈으로 돌아와 웃으며 깜빡깜빡, 귀 살랑
      show('open'); once('a-joy', 900); life('calm', 'awake');
      put('spl', `${IMG}splash.webp`, 1088, 690, 760, 300); sfx('splash');
      setTimeout(() => put('spl', `${IMG}splash.webp`, 1028, 700, 760, 220), 260);
    },
    ending() {},                                       // 결과 화면: 떨어지는 유자 파티클 없음
    hintOnEnd: true,                                   // 피드백 ①: 영상이 끝나는 순간 카피바라 위에 손가락
    noSpeech: true,                                    // 피드백 ④: 깨어났을 때 멘트(말풍선·음성) 없음
    wakeMs: 2600,                                      // 깸 → 정답 효과음: 아침으로 밝아지는 동안 (피드백 ③)
  };
})();
