/* 시안 B — Onsen Night (페인팅 버전) view
 * 캐릭터 = capybara.png 시트 포즈 (sleeping → earstwitch → halfopen → surprised → finish), 모두 정면
 * 터치마다 나무의 초록 유자 하나가 노랗게 익어 머리로 '콩' — 1·2번째는 물로 튕기고 3번째는 수건 위에 올라앉는다 */
// 시안 B 음악·효과음 (tools/make_audio.py 로 합성): core.js 보다 먼저 읽힌다
window.WTC_AUDIO = { snore: 'off', bgm: 'assets/audio/b/bgm.mp3', bgmVol: .22,              // 3차 ④: 코 고는 소리 없음
  sfx: { ripen: ['assets/audio/b/ripen.mp3', .55], splash: ['assets/audio/b/splash.mp3', .5], plop: ['assets/audio/b/plop.mp3', .5],
    flick: ['assets/audio/b/flick.mp3', .25], yawn: ['assets/audio/b/yawn.mp3', .45], surprise: ['assets/audio/b/surprise.mp3?v=1', .5] } };
window.WTC_VIEW = (() => {
  const sfx = n => window.WTC && window.WTC.sfx && window.WTC.sfx(n);
  const $ = s => document.querySelector(s);
  const world = $('.world'), capy = $('#capy'), wrap = capy.querySelector('.c-wrap'), spr = capy.querySelector('.c-spr');
  const towel = capy.querySelector('.towel'), fx = $('.fx');
  const IMG = 'assets/img/b/';

  /* ---------------------------------------------------------------- the painting covers the whole screen */
  const IMW = 1433, IMH = 800;   // night_bg / morning_bg (2752×1536)
  // 온천 돌담의 바깥 윤곽(밤·아침 그림을 합친 것, 그림 좌표) — 플레이어 테두리 선은 이 윤곽 바로 앞에서 부드럽게 사라진다
  // (피드백 ⑥ '겹치지 않게': 선이 돌 밑으로 파고들지 않음)
  const POOL = [[1445.8,658.2],[1436.7,637.0],[1419.6,630.3],[1413.9,630.5],[1408.6,617.5],[1402.6,609.9],[1395.7,605.5],[1380.7,601.3],[1374.9,587.6],[1368.5,581.4],[1358.7,576.5],[1363.4,569.2],[1363.2,561.4],[1359.8,556.6],[1359.4,537.3],[1372.5,532.2],[1375.3,526.4],[1374.7,520.9],[1371.4,516.2],[1348.3,498.1],[1346.3,489.0],[1325.5,489.0],[1322.4,500.1],[1301.4,516.2],[1296.7,523.3],[1298.0,529.3],[1302.2,534.4],[1312.7,538.4],[1313.1,555.7],[1309.1,559.7],[1308.2,564.8],[1294.9,561.2],[1276.1,561.7],[1263.7,564.5],[1256.6,568.7],[1248.2,564.1],[1215.2,561.9],[1203.5,565.0],[1193.9,572.5],[1187.1,569.4],[1169.8,567.2],[1148.1,569.0],[1134.8,574.3],[1121.3,565.4],[1101.3,563.4],[1069.4,574.3],[1064.6,578.3],[1059.9,588.0],[1036.0,593.3],[1021.8,600.0],[1012.5,610.4],[1006.1,628.3],[1006.5,637.0],[994.6,644.1],[987.9,652.2],[983.1,670.9],[983.5,685.5],[948.1,698.1],[939.2,709.2],[931.0,727.6],[931.0,765.2],[953.8,773.6],[975.1,784.9],[990.8,786.5],[1009.6,793.1],[1024.9,795.1],[1047.3,789.8],[1063.7,797.3],[1088.3,798.0],[1104.9,804.2],[1113.7,804.2],[1116.4,806.4],[1245.1,806.4],[1267.7,800.9],[1282.8,803.3],[1297.1,799.6],[1333.9,797.6],[1347.4,789.1],[1358.3,791.1],[1368.5,779.8],[1389.3,774.1],[1411.0,761.2],[1416.3,747.3],[1429.8,732.9],[1433.4,722.9],[1441.8,714.9],[1445.8,706.7]];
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
    t.style.cssText = `left:${Math.random() * 1433}px;top:${10 + Math.random() * 320}px;--t:${2.4 + Math.random() * 3}s;--dl:${-Math.random() * 5}s`;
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
        const side = Math.random() < .5 ? 'L' : 'R'; flick(side, true);
        if (document.getElementById('video').paused) sfx('flick');                 // 3차 ②: 영상이 나오는 동안엔 '띵' 소리 없이 귀만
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
  const BRANCH = [[1068, 246, 18], [1188, 262, 16], [1316, 290, 10]];   // 새 그림의 아래 가지 (1280 화면에서도 보이는 자리)
  const HANG = BRANCH.map(([x, y, st]) => [x, y + st + 34]);
  const fruits = BRANCH.map(([x, y, st]) => {
    const f = document.createElement('div'); f.className = 'fruit';
    f.style.cssText = `left:${x}px;top:${y}px;--stem:${st}px`;
    f.innerHTML = `<img class="green" src="${IMG}yuzu_green.webp" alt=""><img class="ripe" src="${IMG}yuzu.webp" alt="">`;
    $('.fruits').appendChild(f); return f;
  });

  /* ---------------------------------------------------------------- finale helpers */
  const CAPY = [1074, 424.5], CS = 0.75;                 // #capy's world position + scale (CSS)
  const headTop = () => { const h = headAt(); return [CAPY[0] + h.x * CS, CAPY[1] + (h.y - 120 * h.sc * .42 + 6) * CS]; };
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
        const wx = i ? tx + 22 : tx - 80, wy = i ? 720 : 682, r0 = 140 + i * 50;
        const b = f.animate([
          { transform: `translate(${tx - x}px, ${ty - y - 54}px) rotate(${r0}deg)` },
          { transform: `translate(${(tx + wx) / 2 - x}px, ${ty - y - 100}px) rotate(${r0 + 120}deg)`, offset: .4, easing: 'ease-in' },
          { transform: `translate(${wx - x}px, ${wy - y}px) rotate(${r0 + 260}deg)`, opacity: 1, offset: .9 },
          { transform: `translate(${wx - x}px, ${wy - y + 12}px) scale(.8) rotate(${r0 + 280}deg)`, opacity: 0 },
        ], { duration: 640, easing: 'cubic-bezier(.3, .5, .5, 1)', fill: 'forwards' });
        setTimeout(() => { put('spl', `${IMG}splash.webp`, wx, wy, 760, i ? 112 : 150); sfx('plop'); }, 560);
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
      ['a-flinch', 'a-perk', 'a-yawn', 'a-stretch', 'a-bonk', 'a-joy', 'stretching', 'diving'].forEach(c => capy.classList.remove(c));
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
      if (n === 1) {                                   // 1단계: 눈은 감은 채 귀만 쫑긋쫑긋 + 살짝 놀라는 소리 (3차 ④, 코 고는 소리 대신)
        show('sleeping'); life('busy', 'shut'); flick('L', true); sfx('surprise');
        return 900;
      }
      if (n === 2) {                                   // 2단계: 실눈 뜨고 → 크게 하품 → 졸린 실눈 깜빡임
        show('halfopen'); life('calm', 'none');
        setTimeout(() => { show('yawn'); once('a-yawn', 1300); sfx('yawn'); }, 320);
        setTimeout(() => { show('halfopen'); life('calm', 'drowsy'); }, 1500);
        return 1500;                                   // 하품이 끝날 때까지 = 반응 끝 (그 뒤 잠깐 쉬고 영상 자동 재생)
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
      put('spl', `${IMG}splash.webp`, 1224, 672, 760, 225); sfx('splash');
      setTimeout(() => put('spl', `${IMG}splash.webp`, 1179, 680, 760, 165), 260);
    },
    ending() {},                                       // 결과 화면: 떨어지는 유자 파티클 없음
    // 2차 피드백 ②: Letter 영상 동안 카피바라는 물속(수면에 기포·물결), Sound 영상으로 넘어가면 물 위로 올라와 잔다
    clip(c, st) {
      const under = c === 'letter' && st === 'play';
      if (under === capy.classList.contains('diving')) return;
      capy.classList.toggle('diving', under);
      if (under) setTimeout(() => sfx('plop'), 380);                                        // 머리가 물에 닿는 순간 퐁
      else { put('spl', `${IMG}splash.webp`, CAPY[0] + 200 * CS, CAPY[1] + 330 * CS + 6, 760, 150); sfx('splash'); }
    },
    guided: true,                                      // 2차 피드백 ③: 영상 → 안내 음성 → 2초 뒤 손 → 터치 → 반응 → 잠깐 뒤 영상
    dualVideo: true,                                   // Letter · Sound 영상 2개
    gapMs: 1000,                                       // 반응 끝 → 영상까지 (카피바라에서 영상으로 눈 돌릴 틈)
    voiceDelayMs: 1000,                                // 3차 ②: 영상 끝 → 1초 쉬고 안내 음성
    riseMs: 2000,                                      // Letter → Sound: 물 위로 올라오는 1초 + 쉬는 1초 뒤 Sound 재생
    noSpeech: true,                                    // 피드백 ④: 깨어났을 때 멘트(말풍선·음성) 없음
    wakeMs: 2600,                                      // 깸 → 정답 효과음: 아침으로 밝아지는 동안 (피드백 ③)
  };
})();
