/* 시안 C — Paper Jungle view: 해먹 속 벡터 카피바라 + 영상 → 카피바라로 날아가는 글자 버블
 * 마무리: 해먹 천이 한 바퀴 뒤집히며 카피바라를 튕겨내고, 공중제비 → 땅에 '쿵' → 번쩍 깬다 */
// 시안 C 음악·효과음 (tools/make_audio.py 로 합성): core.js 보다 먼저 읽힌다
window.WTC_AUDIO = { bgm: 'assets/audio/c/bgm.mp3', bgmVol: .2,
  sfx: { whoosh: ['assets/audio/c/whoosh.mp3', .45], pop: ['assets/audio/c/pop.mp3', .45], flip: ['assets/audio/c/flip.mp3', .5], thump: ['assets/audio/c/thump.mp3', .6] } };
window.WTC_VIEW = (() => {
  const sfx = n => window.WTC && window.WTC.sfx && window.WTC.sfx(n);
  const app = document.getElementById('app');
  const capy = document.getElementById('capy');
  const swing = capy.querySelector('.swing');
  const host = capy.querySelector('.rig-host');

  const HAMMOCK = `
    <path class="hm-f" d="M-30 300Q200 392 430 300L436 330Q200 610-36 330z"/>
    <path class="hm-s1" d="M-32 318Q200 440 432 318"/>
    <path class="hm-s2" d="M-34 334Q200 492 434 334"/>
    <path class="hm-edge" d="M-30 300Q200 392 430 300"/>
    <g class="hm-ends"><path class="hm-hem" d="M-29.5 297.5L-35.5 333"/><circle class="hm-eye" cx="-27.9" cy="301.3" r="2.3"/><circle class="hm-eye" cx="-30.5" cy="313.3" r="2.3"/><circle class="hm-eye" cx="-32.7" cy="325.3" r="2.3"/><path class="hm-hem" d="M429.5 297.5L435.5 333"/><circle class="hm-eye" cx="427.9" cy="301.3" r="2.3"/><circle class="hm-eye" cx="430.5" cy="313.3" r="2.3"/><circle class="hm-eye" cx="432.7" cy="325.3" r="2.3"/></g>
    <g class="hm-tas"><g class="pom" style="--d:0.00s"><path class="pom-str" d="M-6 355v9"/><circle cx="-6" cy="372" r="8.5" fill="#FF6B57"/><circle class="pom-hi" cx="-9" cy="369" r="2.4"/></g><g class="pom" style="--d:-0.27s"><path class="pom-str" d="M35 377v9"/><circle cx="35" cy="394" r="8.5" fill="#FFFBF1"/><circle class="pom-hi" cx="32" cy="391" r="2.4"/></g><g class="pom" style="--d:-0.54s"><path class="pom-str" d="M76 394v9"/><circle cx="76" cy="411" r="8.5" fill="#FFC145"/><circle class="pom-hi" cx="73" cy="408" r="2.4"/></g><g class="pom" style="--d:-0.81s"><path class="pom-str" d="M118 406v9"/><circle cx="118" cy="423" r="8.5" fill="#FF6B57"/><circle class="pom-hi" cx="115" cy="420" r="2.4"/></g><g class="pom" style="--d:-1.08s"><path class="pom-str" d="M159 414v9"/><circle cx="159" cy="431" r="8.5" fill="#FFFBF1"/><circle class="pom-hi" cx="156" cy="428" r="2.4"/></g><g class="pom" style="--d:-1.35s"><path class="pom-str" d="M200 416v9"/><circle cx="200" cy="433" r="8.5" fill="#FFC145"/><circle class="pom-hi" cx="197" cy="430" r="2.4"/></g><g class="pom" style="--d:-1.62s"><path class="pom-str" d="M241 414v9"/><circle cx="241" cy="431" r="8.5" fill="#FF6B57"/><circle class="pom-hi" cx="238" cy="428" r="2.4"/></g><g class="pom" style="--d:-1.89s"><path class="pom-str" d="M282 406v9"/><circle cx="282" cy="423" r="8.5" fill="#FFFBF1"/><circle class="pom-hi" cx="279" cy="420" r="2.4"/></g><g class="pom" style="--d:-2.16s"><path class="pom-str" d="M324 394v9"/><circle cx="324" cy="411" r="8.5" fill="#FFC145"/><circle class="pom-hi" cx="321" cy="408" r="2.4"/></g><g class="pom" style="--d:-2.43s"><path class="pom-str" d="M365 377v9"/><circle cx="365" cy="394" r="8.5" fill="#FF6B57"/><circle class="pom-hi" cx="362" cy="391" r="2.4"/></g><g class="pom" style="--d:-2.70s"><path class="pom-str" d="M406 355v9"/><circle cx="406" cy="372" r="8.5" fill="#FFFBF1"/><circle class="pom-hi" cx="403" cy="369" r="2.4"/></g></g>`;   // 동그란 방울 술
  const CAP = `
    <defs><pattern id="capSt" patternUnits="userSpaceOnUse" width="26" height="26" patternTransform="rotate(40)"><rect width="26" height="26" fill="#FF6B57"/><rect width="11" height="26" fill="#FFC145"/></pattern></defs>
    <path d="M114 102C126 34 220 0 288 26c36 16 54 62 54 116-14-28-36-46-64-54z" fill="url(#capSt)" stroke="#3D2B1F" stroke-width="4" stroke-linejoin="round"/>
    <rect x="100" y="82" width="200" height="30" rx="15" fill="#FFFBF1" stroke="#3D2B1F" stroke-width="4" transform="rotate(-4 200 97)"/>
    <circle class="cap-pom" cx="342" cy="146" r="18" fill="#FFFBF1" stroke="#3D2B1F" stroke-width="4"/>`;
  // the body is drawn only inside the cloth (the clip sits a little inside the cloth's lower edge)
  const rig = window.CapyRig(host, { hat: CAP, front: HAMMOCK, armsFront: true, outline: true, clip: 'M-80-400H480V330H436Q200 600-36 330H-80z' });

  // the same capybara without the hammock — used for the tumble to the ground
  const fall = document.createElement('div'); fall.className = 'fall-host';
  fall.innerHTML = '<div class="fall-inner"></div>';
  capy.appendChild(fall);
  const rig2 = window.CapyRig(fall.firstChild, { hat: CAP, armsFront: true, outline: true, clip: 'M-80-400H480V330H436Q200 600-36 330H-80z' });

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
  const dust = () => {
    for (let i = 0; i < 10; i++) {
      const d = document.createElement('i'), side = i % 2 ? 1 : -1;
      d.className = 'dust';
      d.style.cssText = `--dx:${side * (40 + Math.random() * 90)}px;--dy:${-10 - Math.random() * 30}px;--s:${.6 + Math.random() * .7}`;
      d.style.left = `${205 + (i % 5) * 40}px`; d.style.top = '572px';                    // on the van roof (capy-local px)
      capy.appendChild(d); setTimeout(() => d.remove(), 800);
    }
  };
  let actx = null;
  const tone = (f0, f1, dur, type = 'sine', vol = .35) => {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain();
      o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(g).connect(actx.destination); o.start(t); o.stop(t + dur + .02);
    } catch { /* */ }
  };

  // the child's sound flies out of the video into the capybara's ear
  const FLY_MS = 480;
  const fly = () => {
    const from = [794, 374], to = [165, 436], ctl = [500, 80], frames = [];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14, u = 1 - t;
      const x = u * u * from[0] + 2 * u * t * ctl[0] + t * t * to[0], y = u * u * from[1] + 2 * u * t * ctl[1] + t * t * to[1];
      const s = t < .25 ? .5 + t * 2.4 : 1.1 - (t - .25) * .5;
      frames.push({ transform: `translate(${x}px, ${y}px) scale(${s}) rotate(${-t * 40}deg)`, opacity: t > .94 ? 0 : 1 });
    }
    bub.animate(frames, { duration: FLY_MS, easing: 'cubic-bezier(.45, .05, .55, .95)', fill: 'forwards' });
  };

  /* ---------------------------------------------------------------- finale: the hammock flips */
  const TOSS = 60, TUMBLE = 1000, LAND = .62, TOP = .24;
  let anims = [];
  const finale = () => {
    capy.classList.add('flipping');                       // cloth spins once around the rope line, the hammock jolts
    sfx('flip');                                           // hammock swish
    setTimeout(() => {
      rig.svg.classList.add('gone');                      // the capybara leaves the cloth (still behind it)…
      rig2.pose('daze'); rig2.svg.classList.add('hat-off');
      fall.classList.add('on');
      setTimeout(() => { fall.classList.add('front'); rig2.svg.classList.add('no-clip'); }, TUMBLE * TOP * .8);   // above the cloth → whole body, in front
      anims.push(fall.animate([
        { transform: 'translate(0, 0) rotate(0deg)' },
        { transform: 'translate(24px, -80px) rotate(-120deg) scale(.86)', offset: TOP, easing: 'cubic-bezier(.3, .6, .6, 1)' },
        { transform: 'translate(75px, 276px) rotate(-450deg) scale(.62)', offset: LAND, easing: 'cubic-bezier(.5, 0, .9, .6)' },
        { transform: 'translate(78px, 258px) rotate(-444deg) scale(.62)', offset: .78, easing: 'ease-out' },       // 통 — 살짝 튀었다가
        { transform: 'translate(75px, 276px) rotate(-450deg) scale(.62)' },                                        // 해먹 아래 풀밭에 옆으로 누움 (얼굴은 들어 앞을 봄, 위쪽 손 흔듦)
      ], { duration: TUMBLE, easing: 'cubic-bezier(.4, 0, .6, 1)', fill: 'forwards' }));
      setTimeout(() => {                                  // …and lands: squash from the feet, dust, thud
        dust(); sfx('thump');
        rig2.play('a-bonk', 420);
      }, TUMBLE * LAND);
    }, TOSS);
    return TOSS + TUMBLE + 150;
  };

  const confetti = () => {
    const box = document.querySelector('#ending .confetti'); box.innerHTML = '';
    for (let i = 0; i < 44; i++) {
      const c = document.createElement('i');
      c.style.cssText = `--x:${Math.random() * 1280}px;--c:${C[i % C.length]};--w:${12 + Math.random() * 12}px;--t:${3 + Math.random() * 2.5}s;--dl:${-Math.random() * 5}s;--dx:${(Math.random() - .5) * 200}px`;
      box.appendChild(c);
    }
  };

  /* ---------------------------------------------------------------- life (B와 같은 모션): 귀 살랑, 눈 깜빡 */
  let active = rig, earMode = 'rare', blinkOn = false, earT = 0, blinkT = 0;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const flickEar = side => {
    const e = active.svg.querySelector(side === 'L' ? '.earL' : '.earR');
    e.classList.remove('flick'); void e.getBoundingClientRect(); e.classList.add('flick');
    setTimeout(() => e.classList.remove('flick'), 520);
  };
  const earLoop = () => {
    clearTimeout(earT);
    if (earMode === 'busy') {                       // 1단계: 귀 쫑긋 + 가끔 콧김 '흥' + 입 오물오물
      const sd = Math.random() < .5 ? 'L' : 'R'; flickEar(sd); if (Math.random() < .35) setTimeout(() => flickEar(sd === 'L' ? 'R' : 'L'), 600);
      if (Math.random() < .6) setTimeout(() => { active.play('a-snort', 900); active.play('a-munch', 1100); }, 300);
    }
    else if (earMode === 'calm') flickEar(Math.random() < .5 ? 'L' : 'R');
    else if (Math.random() < .5) flickEar(Math.random() < .5 ? 'L' : 'R');
    earT = setTimeout(earLoop, earMode === 'busy' ? rnd(900, 1700) : earMode === 'calm' ? rnd(2200, 4200) : rnd(4000, 7000));
  };
  const blinkLoop = () => {
    clearTimeout(blinkT);
    if (blinkOn) {
      const go = () => active.svg.querySelectorAll('.e-open').forEach(e => { e.classList.remove('blink'); void e.getBoundingClientRect(); e.classList.add('blink'); setTimeout(() => e.classList.remove('blink'), 240); });
      go(); if (Math.random() < .2) setTimeout(go, 330);
    }
    blinkT = setTimeout(blinkLoop, rnd(2400, 4600));
  };
  const life = (ears, blink) => { earMode = ears; blinkOn = blink; earLoop(); blinkLoop(); };

  return {
    reset() {
      active = rig; life('rare', false);
      [rig, rig2].forEach(r => { r.pose('sleep'); ['a-flinch', 'a-perk', 'a-lift', 'a-joy', 'a-bonk', 'gone', 'hat-off', 'no-clip', 'lying'].forEach(c => r.svg.classList.remove(c)); });
      anims.forEach(a => a.cancel()); anims = [];
      fall.classList.remove('on', 'front'); capy.classList.remove('flipping');
      bub.getAnimations().forEach(a => a.cancel());
    },
    intro() {}, start() {},
    tap() { fly(); sfx('whoosh'); setTimeout(() => { bits(12, 90, [200, 150]); sfx('pop'); }, FLY_MS - 40); return FLY_MS; },
    flinch() { rig.play('a-flinch', 220); },
    stage(n) {                                         // B와 같은 흐름 — 1 귀만 · 2 실눈+하품 · 3 깜짝 놀라 깸 → 만세
      if (n === 1) { rig.pose('perk'); life('busy', false); flickEar('L'); rig.play('a-snort', 900); rig.play('a-munch', 1100); return 900; }
      if (n === 2) {
        rig.pose('yawn'); life('calm', false); rig.play('a-lift', 600);
        setTimeout(() => { if (rig.svg.dataset.pose === 'yawn') rig.pose('sleepy'); }, 1300);   // 하품 뒤 졸린 실눈 깜빡임
        return 600;
      }
      if (n === 3) {                                   // 눈 번쩍 → 큰 눈 그대로 기지개 쭉 → (finale) 해먹이 뒤집혀 떨어짐
        rig.pose('surprised'); rig.play('a-flinch', 220);
        setTimeout(() => rig.pose('stretch'), 480);
        return 1500;
      }
      return 0;
    },
    finale,
    awake() { active = rig2; life('calm', false); rig2.svg.classList.add('lying'); rig2.pose('awake'); bits(26, 190, [288, 500]); setTimeout(() => bits(16, 140, [288, 500]), 400); },
    ending() { confetti(); },
  };
})();
