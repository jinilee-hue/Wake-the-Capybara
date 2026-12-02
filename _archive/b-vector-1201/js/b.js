/* 시안 B — Onsen Sunrise view: 벡터 카피바라 리그 + 단계별 하늘(밤→아침)
 * 마무리: 머리 위 유자나무에서 (터치마다 하나씩 익은) 유자 3개가 차례로 머리에 '콩' — 어질어질하다가 세 번째에 번쩍 깬다 */
window.WTC_VIEW = (() => {
  const app = document.getElementById('app');
  const frame = new URLSearchParams(location.search).get('frame');           // 플레이어 창 시안 비교용
  app.dataset.frame = frame || 'glass';                                       // 기본 = 투명 유리 (사용자 선택 12-01)
  if (frame === 'stone') {
    const vf = document.querySelector('.vp-frame'), W = 852, H = 520, st = [];   // frame + 22px margin each side
    let seed = 7; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    const stone = (x, y, rx, ry, r) => st.push(`<g transform="rotate(${r} ${x} ${y})"><ellipse class="st-sh" cx="${x}" cy="${y + 4}" rx="${rx}" ry="${ry}"/><ellipse class="st" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/><ellipse class="st-hl" cx="${x - rx * .25}" cy="${y - ry * .35}" rx="${rx * .45}" ry="${ry * .28}"/></g>`);
    for (let x = 34; x < W - 20; x += 58 + rnd() * 14) stone(x, 22 + rnd() * 6, 34 + rnd() * 10, 20 + rnd() * 5, (rnd() - .5) * 14);          // top
    for (let y = 70; y < H - 110; y += 54 + rnd() * 12) { stone(20 + rnd() * 5, y, 20 + rnd() * 5, 30 + rnd() * 8, (rnd() - .5) * 14); stone(W - 20 - rnd() * 5, y + 20, 20 + rnd() * 5, 30 + rnd() * 8, (rnd() - .5) * 14); }   // sides
    stone(30, H - 70, 36, 30, -10); stone(W - 30, H - 60, 38, 28, 12);                                            // bottom corners
    const moss = '<ellipse class="moss" cx="120" cy="12" rx="40" ry="11"/><ellipse class="moss2" cx="104" cy="8" rx="18" ry="7"/><ellipse class="moss" cx="700" cy="14" rx="34" ry="10"/><ellipse class="moss2" cx="718" cy="10" rx="14" ry="6"/><ellipse class="moss" cx="16" cy="300" rx="10" ry="26"/>';
    vf.insertAdjacentHTML('beforeend', `<svg class="stones" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${st.join('')}${moss}</svg>`);
  }
  const capy = document.getElementById('capy');

  // night sky
  const stars = document.querySelector('.stars');
  for (let i = 0; i < 150; i++) {                      // 화면 밖 여백(좌우·위)까지 별을 뿌린다
    const s = document.createElement('i'), r = Math.random();
    s.style.cssText = `left:${-700 + Math.random() * 2680}px;top:${-400 + Math.random() * 830}px;--r:${r < .8 ? 2 + Math.random() * 2 : 4 + Math.random() * 2}px;--t:${2 + Math.random() * 3}s;--dl:${-Math.random() * 4}s`;
    stars.appendChild(s);
  }

  const WATER = `
    <path class="w-under" d="M86 342Q200 354 314 342L306 372Q200 384 94 372z"/>
    <ellipse class="w-ring" cx="200" cy="336" rx="158" ry="20"/>
    <ellipse class="w-ring r2" cx="200" cy="336" rx="158" ry="20"/>
    <path class="w-lip" d="M74 338Q200 352 326 338"/>`;
  const HAT = '<use href="#yuzu" x="172" y="36" width="56" height="60" transform="rotate(8 200 66)"/>';   // 참고 일러스트처럼 머리 한가운데 유자
  const rig = window.CapyRig(capy, { hat: HAT, front: WATER, outline: true, clip: 'M-80-400H480V338Q200 352-80 338z' });
  const drops = document.createElement('div'); drops.className = 'splash-drops'; drops.style.cssText = 'left:180px;top:300px';
  capy.appendChild(drops);
  const dizzy = document.createElement('div'); dizzy.className = 'dizzy';
  dizzy.innerHTML = '<i></i><i></i><i></i>';
  capy.appendChild(dizzy);
  const fx = document.createElement('div'); fx.className = 'fx'; app.appendChild(fx);

  const splash = (n, power) => {
    rig.play('splash', 900);
    for (let i = 0; i < n; i++) {
      const d = document.createElement('i'), a = -Math.PI * (.12 + .76 * (i / (n - 1 || 1))) + (Math.random() - .5) * .3, r = power * (.6 + Math.random() * .6);
      d.style.setProperty('--dx', `${Math.cos(a) * r * 1.5}px`); d.style.setProperty('--dy', `${Math.sin(a) * r}px`);
      d.style.left = `${(Math.random() - .5) * 200}px`;
      drops.appendChild(d); setTimeout(() => d.remove(), 900);
    }
  };

  /* ---------------------------------------------------------------- finale helpers */
  const headTop = () => {                                 // top of the head in stage coords
    const ar = app.getBoundingClientRect(), s = ar.width / 1280, r = rig.svg.getBoundingClientRect();
    return [(r.left - ar.left) / s + (r.width / s) * (200 / 400), (r.top - ar.top) / s + (r.height / s) * (80 / 440)];
  };
  let actx = null;
  const boing = (pitch = 1) => {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain(), lfo = actx.createOscillator(), lg = actx.createGain();
      o.type = 'triangle'; o.frequency.setValueAtTime(260 * pitch, t); o.frequency.exponentialRampToValueAtTime(620 * pitch, t + .08); o.frequency.exponentialRampToValueAtTime(330 * pitch, t + .32);
      lfo.frequency.value = 22; lg.gain.value = 30 * pitch; lfo.connect(lg).connect(o.frequency);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.32, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + .36);
      o.connect(g).connect(actx.destination); o.start(t); lfo.start(t); o.stop(t + .38); lfo.stop(t + .38);
    } catch { /* */ }
  };
  const burst = (x, y) => {
    const b = document.createElement('div'); b.className = 'bonk'; b.style.cssText = `left:${x}px;top:${y}px`;
    b.innerHTML = '<i></i><i></i><i></i><i></i><i></i><i></i><b></b>';
    fx.appendChild(b); setTimeout(() => b.remove(), 700);
  };
  const ripple = (x, y) => {
    const r = document.createElement('div'); r.className = 'ripple'; r.style.cssText = `left:${x}px;top:${y}px`;
    r.innerHTML = '<i></i><i></i>'; fx.appendChild(r); setTimeout(() => r.remove(), 1000);
  };
  /* yuzu tree: three fruits hang over the capybara — one ripens per tap, then they drop on its head */
  const HANG = [[1000, 283], [1062, 293], [1124, 306]];            // fruit centres under the branch (stage coords)
  const tree = document.createElement('div'); tree.className = 'tree-fruit';
  tree.innerHTML = HANG.map(([x, y]) => `<svg class="tf" style="left:${x}px;top:${y}px"><use href="#yuzu"/></svg>`).join('');
  app.appendChild(tree);
  const fruits = [...tree.children];
  const branch = document.querySelector('.l-branch');
  const FALL = 440, GAP = 300, SHAKE = 380;
  const dropYuzu = (i) => {
    const f = fruits[i], [x, y] = HANG[i];
    const [hx, hy] = headTop(), tx = hx + (i - 1) * 14, ty = hy - 16;
    f.style.animation = 'none';
    const a = f.animate([
      { transform: 'translate(0, 0) rotate(0deg)' },
      { transform: 'translate(0, -8px) rotate(-8deg)', offset: .16, easing: 'ease-out' },
      { transform: `translate(${tx - x}px, ${ty - y}px) rotate(${120 + i * 40}deg)` },
    ], { duration: FALL, easing: 'cubic-bezier(.55, 0, .95, .55)', fill: 'forwards' });  // gravity
    a.onfinish = () => {
      // bonk!
      rig.play('a-bonk', 420); boing(1 + i * .18); burst(tx, ty + 26);
      if (i === 0) rig.pose('daze');
      if (i === 1) dizzy.classList.add('on');
      // …and the yuzu bounces off into the water
      const side = i === 1 ? 1 : -1, wx = tx + side * (110 + i * 30), wy = 670 + i * 18, r0 = 120 + i * 40;
      const b = f.animate([
        { transform: `translate(${tx - x}px, ${ty - y}px) rotate(${r0}deg)` },
        { transform: `translate(${(tx + wx) / 2 - x}px, ${ty - 80 - y}px) rotate(${r0 + 120}deg)`, offset: .4, easing: 'ease-in' },
        { transform: `translate(${wx - x}px, ${wy - y}px) scale(.85) rotate(${r0 + 260}deg)`, opacity: 1, offset: .92 },
        { transform: `translate(${wx - x}px, ${wy + 10 - y}px) scale(.8) rotate(${r0 + 280}deg)`, opacity: 0 },
      ], { duration: 620, easing: 'cubic-bezier(.3, .5, .5, 1)', fill: 'forwards' });
      setTimeout(() => ripple(wx, wy + 14), 560);
    };
  };

  const petals = () => {
    const box = document.querySelector('#ending .petals'); box.innerHTML = '';
    const C = ['#FFC83A', '#FF9AB0', '#FFFFFF', '#FFB0C4', '#8FD47A'];
    for (let i = 0; i < 40; i++) {
      const p = document.createElement('i');
      p.style.cssText = `--x:${Math.random() * 1280}px;--c:${C[i % C.length]};--w:${10 + Math.random() * 12}px;--t:${4 + Math.random() * 3}s;--dl:${-Math.random() * 6}s;--dx:${(Math.random() - .3) * 260}px`;
      box.appendChild(p);
    }
  };

  return {
    reset() {
      rig.pose('sleep'); ['a-flinch', 'a-perk', 'a-lift', 'a-joy', 'a-bonk', 'splash'].forEach(c => rig.svg.classList.remove(c));
      dizzy.classList.remove('on'); fx.innerHTML = ''; branch.classList.remove('shake');
      fruits.forEach(f => { f.getAnimations().forEach(x => x.cancel()); f.classList.remove('ripe', 'ripen', 'shake'); f.style.animation = ''; });
    },
    intro() {}, start() {},
    tap(n) {
      splash(5, 50);
      const f = fruits[n - 1]; f.classList.add('ripe', 'ripen'); setTimeout(() => f.classList.remove('ripen'), 620);   // 한 개씩 노랗게 익음
      return 0;
    },
    flinch() { rig.play('a-flinch', 220); },
    stage(n) {
      if (n === 1) { rig.pose('perk'); rig.play('a-perk', 900); return 900; }
      if (n === 2) { rig.pose('sleepy'); rig.play('a-lift', 600); return 600; }
      if (n === 3) { rig.pose('stretch'); splash(10, 90); return 600; }
      return 0;
    },
    finale() {
      branch.classList.add('shake'); fruits.forEach(f => { f.classList.add('shake'); });       // 가지가 흔들리고…
      for (let i = 0; i < 3; i++) setTimeout(() => dropYuzu(i), SHAKE + i * GAP);        // …익은 유자가 차례로 '콩'
      return SHAKE + 2 * GAP + FALL + 120;
    },
    awake() { dizzy.classList.remove('on'); rig.pose('awake'); rig.play('a-joy', 1200); splash(14, 120); setTimeout(() => splash(10, 80), 380); },
    ending() { petals(); },
  };
})();
