/* 시안 C2 — 해먹 스토리보드(SCENE 1~6), 캐릭터는 사용자 일러스트 포즈 7장(assets/img/c2)
 * 해먹 천·방울 술·뒤집힘은 C 의 벡터(js/rig.js)를 그대로 쓰고, 카피바라만 그림으로 바꿔 끼운다.
 * 잠 → 한쪽 눈 → 하품 기지개 → 기우뚱 "!" → 해먹이 뒤집혀 떨어짐 → 바닥에서 어질어질(X 눈, 별) → 웃으며 안녕
 * 그림이 바뀌어도 얼굴은 살아 있게: 코풍선(숨 따라 부풀고 하품 때 톡), 반쯤 뜬 눈 깜빡임,
 * 하품 입 벌렸다 오물, 웃는 입, 흔드는 팔, 머리 위를 도는 별 — 그림에서 떼어 낸 레이어 + SVG 로 움직인다. */
window.WTC_AUDIO = { snore: 'idle', bgm: 'assets/audio/c/bgm.mp3', bgmVol: .2,
  sfx: { whoosh: ['assets/audio/c/whoosh.mp3', .45], pop: ['assets/audio/c/pop.mp3', .45], flip: ['assets/audio/c/flip.mp3', .5], thump: ['assets/audio/c/thump.mp3', .6] } };
window.WTC_VIEW = (() => {
  const sfx = n => window.WTC && window.WTC.sfx && window.WTC.sfx(n);
  const capy = document.getElementById('capy');
  const host = capy.querySelector('.rig-host');

  const HAMMOCK = `
    <path class="hm-f" d="M-30 300Q200 392 430 300L436 330Q200 610-36 330z"/>
    <path class="hm-s1" d="M-32 318Q200 440 432 318"/>
    <path class="hm-s2" d="M-34 334Q200 492 434 334"/>
    <path class="hm-edge" d="M-30 300Q200 392 430 300"/>
    <g class="hm-ends"><path class="hm-hem" d="M-29.5 297.5L-35.5 333"/><circle class="hm-eye" cx="-27.9" cy="301.3" r="2.3"/><circle class="hm-eye" cx="-30.5" cy="313.3" r="2.3"/><circle class="hm-eye" cx="-32.7" cy="325.3" r="2.3"/><path class="hm-hem" d="M429.5 297.5L435.5 333"/><circle class="hm-eye" cx="427.9" cy="301.3" r="2.3"/><circle class="hm-eye" cx="430.5" cy="313.3" r="2.3"/><circle class="hm-eye" cx="432.7" cy="325.3" r="2.3"/></g>
    <g class="hm-tas"><g class="pom" style="--d:0.00s"><path class="pom-str" d="M-6 355v9"/><circle cx="-6" cy="372" r="8.5" fill="#FF6B57"/><circle class="pom-hi" cx="-9" cy="369" r="2.4"/></g><g class="pom" style="--d:-0.27s"><path class="pom-str" d="M35 377v9"/><circle cx="35" cy="394" r="8.5" fill="#FFFBF1"/><circle class="pom-hi" cx="32" cy="391" r="2.4"/></g><g class="pom" style="--d:-0.54s"><path class="pom-str" d="M76 394v9"/><circle cx="76" cy="411" r="8.5" fill="#FFC145"/><circle class="pom-hi" cx="73" cy="408" r="2.4"/></g><g class="pom" style="--d:-0.81s"><path class="pom-str" d="M118 406v9"/><circle cx="118" cy="423" r="8.5" fill="#FF6B57"/><circle class="pom-hi" cx="115" cy="420" r="2.4"/></g><g class="pom" style="--d:-1.08s"><path class="pom-str" d="M159 414v9"/><circle cx="159" cy="431" r="8.5" fill="#FFFBF1"/><circle class="pom-hi" cx="156" cy="428" r="2.4"/></g><g class="pom" style="--d:-1.35s"><path class="pom-str" d="M200 416v9"/><circle cx="200" cy="433" r="8.5" fill="#FFC145"/><circle class="pom-hi" cx="197" cy="430" r="2.4"/></g><g class="pom" style="--d:-1.62s"><path class="pom-str" d="M241 414v9"/><circle cx="241" cy="431" r="8.5" fill="#FF6B57"/><circle class="pom-hi" cx="238" cy="428" r="2.4"/></g><g class="pom" style="--d:-1.89s"><path class="pom-str" d="M282 406v9"/><circle cx="282" cy="423" r="8.5" fill="#FFFBF1"/><circle class="pom-hi" cx="279" cy="420" r="2.4"/></g><g class="pom" style="--d:-2.16s"><path class="pom-str" d="M324 394v9"/><circle cx="324" cy="411" r="8.5" fill="#FFC145"/><circle class="pom-hi" cx="321" cy="408" r="2.4"/></g><g class="pom" style="--d:-2.43s"><path class="pom-str" d="M365 377v9"/><circle cx="365" cy="394" r="8.5" fill="#FF6B57"/><circle class="pom-hi" cx="362" cy="391" r="2.4"/></g><g class="pom" style="--d:-2.70s"><path class="pom-str" d="M406 355v9"/><circle cx="406" cy="372" r="8.5" fill="#FFFBF1"/><circle class="pom-hi" cx="403" cy="369" r="2.4"/></g></g>`;   // 동그란 방울 술
  // 해먹 천만 쓴다 (벡터 카피바라는 .c2 에서 숨김) — 천 아래로 삐져나오는 부분은 clip 으로 잘린다
  const rig = window.CapyRig(host, { front: HAMMOCK, armsFront: true, outline: true, clip: 'M-80-400H480V330H436Q200 600-36 330H-80z' });
  rig.svg.classList.add('c2');

  // 포즈 그림: [x, y, w, h] (rig viewBox 400×440 단위) — 머리 폭 240 으로 맞춰 포즈가 바뀌어도 크기가 튀지 않게
  const IMG = 'assets/img/c2/', V = '?v=6';
  const P = { sleep: [67.7, 1.4, 314.3, 436.5], wink: [-22.5, 3.1, 424.9, 435.4], yawn: [57.8, -44.9, 319.8, 473.8], shock: [7.9, -48.9, 403.6, 487.7],
    fall: [26.6, -32.7, 377.5, 436.3], dizzy: [-34.1, 79.6, 514, 352.4], wave: [-13.5, 100.9, 446.8, 330.2] };
  const NOFX = new Set(['sleep', 'yawn']);
  const lay = (k, part, cls) => { const [x, y, w, h] = P[k]; return `<g class="${cls}"><image href="${IMG}${k}_${part}.webp${V}" x="${x}" y="${y}" width="${w}" height="${h}"/></g>`; };
  // nose bubble: grows out of the nostril (transform origin = the side facing the nostril)
  const bubble = (cx, cy, r, ox, oy) => `<g class="bubw" style="transform-origin:${ox}% ${oy}%"><g class="bub" style="transform-origin:${ox}% ${oy}%"><circle class="bb" cx="${cx}" cy="${cy}" r="${r}"/>` +
    `<path class="bh" d="M${(cx - r * .62).toFixed(1)} ${(cy - r * .12).toFixed(1)}A${(r * .64).toFixed(1)} ${(r * .64).toFixed(1)} 0 0 1 ${(cx - r * .1).toFixed(1)} ${(cy - r * .62).toFixed(1)}"/></g></g>`;
  const pop = (cx, cy) => `<g class="pop" style="transform-origin:${cx}px ${cy}px">${[0, 60, 120, 180, 240, 300].map(a => `<circle class="pd" cx="${cx}" cy="${cy}" r="2.6" style="--a:${a}deg"/>`).join('')}</g>`;
  const STAR = 'M0 -21L6.3 -7.4 21 -6.5 9.9 3.7 13.1 18.3 0 10.7 -13.1 18.3 -9.9 3.7 -21 -6.5 -6.3 -7.4Z';
  const OVER = {
    sleep: bubble(232.9, 215.9, 15.4, 6.7, 24.7),
    wink: bubble(237.2, 214.2, 14.3, 2.6, 33.9),
    yawn: pop(246, 172),
    dizzy: `<g class="dzr" transform="translate(104.4 147.9) rotate(-15)">${[0, 1, 2].map(i => `<g class="dzs dzs${i}"><path d="${STAR}"/></g>`).join('')}</g>`,
  };
  // eyelids: the closed-eye picture is revealed top-down through a clip that drops like a lid (one rect per eye)
  const LIDS = { wink: [[231, 135.4, 40.1, 40.1]], shock: [[122.1, 115, 43, 43], [222.8, 69.7, 43, 43]] };
  const lids = k => { const [x, y, w, h] = P[k];
    return `<clipPath id="lid-${k}">${LIDS[k].map(([lx, ly, lw, lh], i) => `<rect class="lid lid${i}" x="${lx}" y="${ly}" width="${lw}" height="${lh}"/>`).join('')}</clipPath>` +
      `<g class="spblink" clip-path="url(#lid-${k})"><image href="${IMG}${k}_blink.webp${V}" x="${x}" y="${y}" width="${w}" height="${h}"/></g>`; };
  const sprite = k => `<g class="sp sp-${k}"><g class="spb">` +
    (k === 'wave' ? lay(k, 'arm', 'sparm') : '') + lay(k, 'body', 'spbody') +
    (k === 'yawn' || k === 'wave' ? lay(k, 'mouth', 'spmouth') : '') + (LIDS[k] ? lids(k) : '') +
    (OVER[k] || '') + '</g>' + (NOFX.has(k) ? '' : lay(k, 'fx', 'spx')) + '</g>';
  rig.svg.querySelector('.clipw').insertAdjacentHTML('beforeend', `<g class="spr">${['sleep', 'wink', 'yawn', 'shock'].map(sprite).join('')}</g>`);

  // 해먹 밖: 떨어지는 그림 + 바닥 그림 (같은 좌표계, fall-host 를 통째로 움직인다)
  const fall = document.createElement('div'); fall.className = 'fall-host';
  fall.innerHTML = `<div class="fall-inner"><svg class="spr-svg" viewBox="0 0 400 440" data-pose="fall" aria-hidden="true">
    <ellipse class="gsh" cx="200" cy="428" rx="200" ry="17"/>${['fall', 'dizzy', 'wave'].map(sprite).join('')}</svg></div>`;
  capy.appendChild(fall);
  const fsvg = fall.querySelector('svg');
  const pose = k => { rig.pose(k); };
  const fpose = k => { fsvg.dataset.pose = k; };

  const prop = (cls, html) => { const e = document.createElement('div'); e.className = 'sb ' + cls; e.innerHTML = html; capy.appendChild(e); return e; };
  const sbBump = prop('sb-bump', 'BUMP!');
  const showP = (...es) => es.forEach(e => { e.classList.remove('hide', 'show'); void e.offsetWidth; e.classList.add('show'); });
  const hideP = (...es) => es.forEach(e => { e.classList.remove('show'); e.classList.add('hide'); });
  const bub = document.querySelector('.flybub');
  const bitsBox = capy.querySelector('.bits');
  const C = ['#FF6B57', '#FFC145', '#1BA39C', '#FFFBF1', '#8ACF6E'];
  const bits = (n, spread, at) => {
    if (at) bitsBox.style.cssText = `left:${at[0]}px;top:${at[1]}px`;
    for (let i = 0; i < n; i++) {
      const b = document.createElement('i'), a = Math.random() * Math.PI * 2, r = spread * (.5 + Math.random() * .7);
      b.style.cssText = `--c:${C[i % C.length]};--w:${10 + Math.random() * 10}px;--dx:${Math.cos(a) * r}px;--dy:${Math.sin(a) * r - 20}px;--r:${(Math.random() - .5) * 720}deg`;
      bitsBox.appendChild(b); setTimeout(() => b.remove(), 850);
    }
  };
  const GX = 262, GY = 584;                              // 바닥에 누운 자리 (capy px: 가운데 x, 바닥 y) — 의자 뒤
  const dust = () => {
    for (let i = 0; i < 10; i++) {
      const d = document.createElement('i'), side = i % 2 ? 1 : -1;
      d.className = 'dust';
      d.style.cssText = `--dx:${side * (40 + Math.random() * 90)}px;--dy:${-10 - Math.random() * 30}px;--s:${.6 + Math.random() * .7}`;
      d.style.left = `${GX - 110 + (i % 5) * 55}px`; d.style.top = `${GY - 8}px`;
      capy.appendChild(d); setTimeout(() => d.remove(), 800);
    }
  };

  // the child's sound flies out of the video into the capybara's ear
  const FLY_MS = 480;
  const fly = () => {
    const from = [794, 374], to = [150, 420], ctl = [500, 80], frames = [];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14, u = 1 - t;
      const x = u * u * from[0] + 2 * u * t * ctl[0] + t * t * to[0], y = u * u * from[1] + 2 * u * t * ctl[1] + t * t * to[1];
      const s = t < .25 ? .5 + t * 2.4 : 1.1 - (t - .25) * .5;
      frames.push({ transform: `translate(${x}px, ${y}px) scale(${s}) rotate(${-t * 40}deg)`, opacity: t > .94 ? 0 : 1 });
    }
    bub.animate(frames, { duration: FLY_MS, easing: 'cubic-bezier(.45, .05, .55, .95)', fill: 'forwards' });
  };

  let anims = [], timers = [];
  const later = (f, ms) => timers.push(setTimeout(f, ms));

  /* ---------------------------------------------------------------- finale: 해먹이 뒤집혀 떨어짐 */
  const LAND = 'translate(62px, 247px) rotate(0deg) scale(.85)';
  const finale = () => {
    capy.classList.remove('tilt', 'tilt2'); capy.classList.add('flipping');
    sfx('flip');
    rig.svg.classList.add('gone');
    fpose('fall'); fall.classList.add('on', 'front');
    anims.push(fall.animate([
      { transform: 'translate(0, 0) rotate(0deg) scale(1)' },
      { transform: 'translate(16px, -58px) rotate(-12deg) scale(.97)', offset: .32, easing: 'cubic-bezier(.3, .6, .6, 1)' },
      { transform: 'translate(62px, 241px) rotate(8deg) scale(.85)', easing: 'cubic-bezier(.5, 0, .9, .6)' },
    ], { duration: 640, easing: 'linear', fill: 'forwards' }));
    later(() => {                                        // 쿵 — 의자 뒤 풀밭에 엎어져 어질어질 (X 눈, 도는 별)
      anims.forEach(a => a.cancel()); anims = [];
      fall.style.transform = LAND;
      fpose('dizzy'); showP(sbBump); dust(); sfx('thump');
      anims.push(fall.firstChild.animate([{ transform: 'scale(1, 1)' }, { transform: 'scale(1.12, .84)', offset: .28 }, { transform: 'scale(.97, 1.04)', offset: .62 }, { transform: 'scale(1, 1)' }],
        { duration: 420, easing: 'ease-out' }));
    }, 640);
    return 1700;
  };

  const confetti = () => {
    const box = document.querySelector('#ending .confetti'); box.innerHTML = '';
    for (let i = 0; i < 44; i++) {
      const c = document.createElement('i');
      c.style.cssText = `--x:${Math.random() * 1280}px;--c:${C[i % C.length]};--w:${12 + Math.random() * 12}px;--t:${3 + Math.random() * 2.5}s;--dl:${-Math.random() * 5}s;--dx:${(Math.random() - .5) * 200}px`;
      box.appendChild(c);
    }
  };

  return {
    reset() {
      timers.forEach(clearTimeout); timers = [];
      anims.forEach(a => a.cancel()); anims = [];
      pose('sleep'); fpose('fall'); rig.svg.classList.remove('gone', 'a-flinch');
      fall.classList.remove('on', 'front'); fall.style.transform = ''; capy.classList.remove('flipping', 'tilt', 'tilt2');
      bub.getAnimations().forEach(a => a.cancel());
      sbBump.classList.remove('show', 'hide');
    },
    intro() {}, start() {},
    tap() { fly(); sfx('whoosh'); later(() => { bits(12, 90, [200, 150]); sfx('pop'); }, FLY_MS - 40); return FLY_MS; },
    flinch() { rig.play('a-flinch', 220); },
    stage(n) {                                         // 1 한쪽 눈 → 2 하품 기지개 → 3 기우뚱 "!"
      if (n === 1) { pose('wink'); return 900; }
      if (n === 2) { pose('yawn'); sfx('pop'); return 900; }   // 코풍선 톡 → 하품
      if (n === 3) {
        capy.classList.add('tilt');
        later(() => { pose('shock'); sfx('pop'); capy.classList.remove('tilt'); capy.classList.add('tilt2'); }, 450);
        return 1300;
      }
      return 0;
    },
    finale,
    awake() {                                          // 어질어질 → 웃으며 안녕
      later(() => { hideP(sbBump); fpose('wave'); sfx('pop'); bits(22, 170, [GX, GY - 120]); }, 900);
    },
    ending() { confetti(); },
  };
})();
