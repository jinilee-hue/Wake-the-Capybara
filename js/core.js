/* Wake the Capybara — shared engine for the three design drafts (A/B/C).
 * Every feature of the planning deck (상세기획 01–05 + navigation) lives here; each draft's HTML supplies the
 * markup (same IDs) and window.WTC_VIEW, which animates its own scene:
 *   reset() intro() start() tap(n)->leadMs flinch(n) stage(n)->durMs finale()->ms awake() ending()
 */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const qs = new URLSearchParams(location.search);
  const V = () => window.WTC_VIEW || {};

  /* ---------------------------------------------------------------- icons (line) */
  const ICON = {
    sound: '<svg viewBox="0 0 24 24"><path d="M4 9.6h3.4L12 5.6v12.8l-4.6-4H4z"/><path d="M15.6 9.2a4 4 0 0 1 0 5.6M18.2 6.6a7.6 7.6 0 0 1 0 10.8"/></svg>',
    mute: '<svg viewBox="0 0 24 24"><path d="M4 9.6h3.4L12 5.6v12.8l-4.6-4H4z"/><path d="M16 9.6l4.8 4.8M20.8 9.6L16 14.4"/></svg>',
    menu: '<svg viewBox="0 0 24 24"><path d="M5 7h14M5 12h14M5 17h9"/></svg>',
    close: '<svg viewBox="0 0 24 24"><path d="M6.6 6.6l10.8 10.8M17.4 6.6L6.6 17.4"/></svg>',
    play: '<svg viewBox="0 0 24 24" class="fill"><path d="M8.2 5.4c0-.8.9-1.3 1.6-.9l9.4 5.9c.7.4.7 1.4 0 1.8l-9.4 5.9c-.7.4-1.6-.1-1.6-.9z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" class="fill"><rect x="6.5" y="5" width="4" height="14" rx="1.6"/><rect x="13.5" y="5" width="4" height="14" rx="1.6"/></svg>',
    replay: '<svg viewBox="0 0 24 24"><path d="M5 12a7 7 0 1 0 2.1-5"/><path d="M5 4.6v4.2h4.2"/></svg>',
    next: '<svg viewBox="0 0 24 24"><path d="M5 12h13M13 6.6l5.4 5.4-5.4 5.4"/></svg>',
    lock: '<svg viewBox="0 0 24 24"><rect x="5.5" y="10.5" width="13" height="9" rx="2.2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/></svg>',
    chev: '<svg viewBox="0 0 24 24"><path d="M7 9.5l5 5 5-5"/></svg>',
    left: '<svg viewBox="0 0 24 24"><path d="M14.5 5.5L8 12l6.5 6.5"/></svg>',
    right: '<svg viewBox="0 0 24 24"><path d="M9.5 5.5L16 12l-6.5 6.5"/></svg>',
    book: '<svg viewBox="0 0 24 24"><path d="M4 5.5c2.6-.9 5.3-.6 8 1v12.5c-2.7-1.6-5.4-1.9-8-1z"/><path d="M20 5.5c-2.6-.9-5.3-.6-8 1v12.5c2.7-1.6 5.4-1.9 8-1z"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="M5.5 12.5l4.2 4.2 8.8-9.4"/></svg>',
    loop: '<svg viewBox="0 0 24 24"><path d="M17.5 7.5H8.2a3.7 3.7 0 0 0-3.7 3.7v.6M6.5 16.5h9.3a3.7 3.7 0 0 0 3.7-3.7v-.6"/><path d="M15 5l2.6 2.5L15 10M9 19l-2.6-2.5L9 14"/></svg>',
    abc: '<svg viewBox="0 0 24 24"><path d="M3.5 17l3-9 3 9M4.6 14h3.8"/><path d="M12 8v9h2.6a2.3 2.3 0 0 0 0-4.6H12h2.2a2.2 2.2 0 0 0 0-4.4z"/><path d="M21 9.2a3 3 0 0 0-5 2.3v1.9a3 3 0 0 0 5 2.4"/></svg>',
  };
  const paintIcons = (root = document) => $$('[data-icon]', root).forEach(el => { el.innerHTML = ICON[el.dataset.icon] || ''; });

  /* ---------------------------------------------------------------- content: FPR K lessons & sounds
   * lesson order from the FPR K teacher dashboard data (fprk-data.js). [list title, badge, linked sound] */
  const LESSONS = [null,
    ['M m', 'Mm', 'm'], ['Short a', 'Aa', 'a'], ['S s', 'Ss', 's'], ['T t', 'Tt', 't'], ['P p', 'Pp', 'p'],
    ['N n', 'Nn', 'n'], ['Short i', 'Ii', 'i'], ['C c', 'Cc', 'c'], ['F f', 'Ff', 'f'], ['D d', 'Dd', 'd'],
    ['H h', 'Hh', 'h'], ['Short o', 'Oo', 'o'], ['R r', 'Rr', 'r'], ['B b', 'Bb', 'b'], ['L l', 'Ll', 'l'],
    ['K k', 'Kk', 'k'], ['Short e', 'Ee', 'e'], ['G g', 'Gg', 'g'], ['W w', 'Ww', 'w'], ['X x', 'Xx', 'x'],
    ['V v', 'Vv', 'v'], ['Short u', 'Uu', 'u'], ['J j', 'Jj', 'j'], ['Qu qu', 'Qu', 'qu'], ['Y y', 'Yy', 'y'],
    ['Z z', 'Zz', 'z'], ['Short Vowels', 'aeiou', null], ['Long e, i, o', 'ē ī ō', 'e_long'],
    ['Long a (a_e)', 'a_e', 'a_e'], ['Long o, i (o_e, i_e)', 'o_e', 'o_e'],
  ];
  const LESSON_OFF = new Set([29, 30]);            // 기획: Lesson 29, 30 비활성화 예정
  const SOUNDS = [
    { g: 'Consonants', items: [['Bb', 'b', 14], ['Cc', 'c', 8], ['Dd', 'd', 10], ['Ff', 'f', 9], ['Gg', 'g', 18], ['Hh', 'h', 11],
      ['Jj', 'j', 23], ['Kk', 'k', 16], ['Ll', 'l', 15], ['Mm', 'm', 1], ['Nn', 'n', 6], ['Pp', 'p', 5], ['Qu qu', 'qu', 24],
      ['Rr', 'r', 13], ['Ss', 's', 3], ['Tt', 't', 4], ['Vv', 'v', 21], ['Ww', 'w', 19], ['Xx', 'x', 20], ['Yy', 'y', 25], ['Zz', 'z', 26]] },
    { g: 'Short Vowels', items: [['Aa', 'a', 2], ['Ee', 'e', 17], ['Ii', 'i', 7], ['Oo', 'o', 12], ['Uu', 'u', 22]] },
    { g: 'Long Vowels', items: [['a_e', 'a_e', 29], ['ē', 'e_long', 28], ['ī', 'i_long', 28], ['i_e', 'i_e', 30], ['ō', 'o_long', 28], ['o_e', 'o_e', 30]] },
  ];
  const SOUND_BY_KEY = Object.fromEntries(SOUNDS.flatMap(g => g.items.map(([label, key, lesson]) => [key, { label, key, lesson }])));
  // 입 모양 영상: p (p_front_natural, 정면 → 측면, 끝의 편집기 엔딩 화면은 잘라 냄) — 아직 이것만 받아서 다른 소리도 이 영상으로 대체
  const VIDEO = { p: 'assets/video/p_front.mp4?v=1', a: 'assets/video/short_a.mp4' };
  // Letter 영상 (2차 피드백 ②, 시안 B): ECP5_Lesson5_Intro_Pp 원본 그대로 (49.5초, 1920×1080) — 아직 p 만 받아서 다른 소리도 이 영상으로 대체
  const LETTER_VIDEO = { p: 'assets/video/letter_p.mp4?v=3' };
  const videoFor = (key, clip) => clip === 'letter' ? (LETTER_VIDEO[key] || LETTER_VIDEO.p) : (VIDEO[key] || VIDEO.p);

  /* ---------------------------------------------------------------- progress (completion opens the next lesson) */
  const PKEY = 'wtc.progress';
  const load = () => { try { return JSON.parse(localStorage.getItem(PKEY)) || {}; } catch { return {}; } };
  const save = () => { try { localStorage.setItem(PKEY, JSON.stringify(P)); } catch { /* private mode */ } };
  if (qs.has('reset')) { try { localStorage.removeItem(PKEY); } catch { /* */ } }
  const P = Object.assign({ unlocked: 5, lesson: 5, sound: 'p', via: 'lessons' }, load());   // via: 메뉴 어느 목록에서 골랐나 (결과 < > 이동 기준)   // 시안 데모: L1~L5 열림, L5(P p) 진행 중 — 영상(p)과 음가 맞춤
  if (qs.has('unlock')) P.unlocked = Math.max(1, Math.min(30, +qs.get('unlock') || 1));

  /* ---------------------------------------------------------------- DOM */
  const app = $('#app');
  paintIcons();
  const HAND = '<img class="hand-img" src="assets/img/hand.webp" alt="" draggable="false">';   // 파닉스 게임 공통 손 (손등, 240×320)
  // 그림 손(손등, 공통 3D 손과 같은 실루엣): 손가락이 한 덩어리로 이어진 실루엣 — 바깥선만 있고 손가락 사이 선은 없다.
  // 시안마다 색·선·질감만 바꿔 칠한다(B 크레용 페인팅, C 종이 스티커). 손끝 = 가로 38%·세로 2%
  // 실루엣 = 파닉스 게임 공통 손(hand.webp)의 외곽선을 그대로 따온 것(240×320 → 120×160) — 엄지·검지 사이 V 홈 포함
  const HS_PARTS = '<path d="M40.0 1.3L36.7 3.7L34.6 6.5L33.2 10.5L32.5 15.5L34.5 58.0L34.5 74.5L33.7 80.5L32.0 80.8L24.0 74.2L18.5 70.9L14.0 69.6L9.5 69.6L4.5 71.7L1.3 75.5L0.0 80.0L1.4 85.0L4.0 89.0L13.4 98.5L29.6 119.5L40.3 132.0L41.3 134.5L39.8 137.5L40.1 138.4L108.8 138.4L107.1 133.0L112.8 120.0L115.3 112.5L119.0 93.0L119.5 77.0L118.8 72.0L116.9 66.0L114.4 62.6L111.0 60.4L108.0 59.5L103.1 59.7L99.4 52.5L94.5 49.2L88.0 48.6L82.6 50.6L80.3 46.5L78.0 44.1L71.5 41.5L65.5 42.5L59.6 45.7L59.0 44.0L58.0 15.0L56.1 7.5L53.0 3.0L49.0 0.7L44.0 0.0Z"/>';
  const HS_CUFF = 'M39.1 140.0L39.1 145.5L39.7 148.5L41.0 151.5L43.0 153.7L50.5 157.4L65.0 159.4L82.5 159.4L93.0 158.4L99.0 157.1L106.4 152.9L108.3 150.0L109.4 146.0L109.4 139.0L107.4 135.0L106.9 132.4L106.0 132.0L42.0 132.0L41.1 132.4L41.2 134.5Z';
  // clipPath 안에서는 <use>가 <g>를 가리킬 수 없어(브라우저가 통째로 잘라냄) 도형을 직접 한 번 더 넣는다
  const HAND_SVG = '<svg class="hand-svg" viewBox="0 0 120 160" aria-hidden="true"><defs>'
    + '<g id="hsShape">' + HS_PARTS + '</g>'
    + '<clipPath id="hsClip">' + HS_PARTS + '</clipPath>'
    + '<filter id="hsRough" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/>'
    + '<feDisplacementMap in="SourceGraphic" scale="2.2" xChannelSelector="R" yChannelSelector="G"/></filter>'
    + '<filter id="hsGrain"><feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="2" seed="9"/><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .25  0 0 0 0 .2  0 0 0 .55 -.2"/>'
    + '<feComposite in2="SourceGraphic" operator="in"/></filter></defs>'
    + '<g class="hs-body"><use class="hs-ol" href="#hsShape"/><use class="hs-fill" href="#hsShape"/>'
    + '<g clip-path="url(#hsClip)"><path class="hs-shade" d="M20 104c18 22 60 30 92 8v30H20z"/><path class="hs-shade" d="M52 6c4 6 5 16 5 30v42c-3-4-4-10-4-20z" opacity=".55"/>'
    + '<ellipse class="hs-hi" cx="40" cy="26" rx="3" ry="14"/><ellipse class="hs-hi" cx="70" cy="90" rx="22" ry="9"/>'
    + '<use class="hs-grain" href="#hsShape"/>'
    + '<path class="hs-knuckle" d="M60 46q1.4 7 .4 14M84 50q1.4 6 .4 12M104.5 60q1 5 .2 9"/></g></g>'     // 접힌 손가락 사이 홈(공통 손과 같은 자리)
    + '<g class="hs-body"><path class="hs-cuff-ol" d="' + HS_CUFF + '"/><path class="hs-cuff" d="' + HS_CUFF + '"/>'
    + '<path class="hs-band" d="M44 141.5h60" /></g></svg>';
  document.querySelectorAll('#hint .hand').forEach(el => { if (!el.innerHTML.trim()) el.innerHTML = el.closest('#hint').dataset.hand === 'svg' ? HAND_SVG : HAND; });
  const vid = $('#video'), bigPlay = $('#bigPlay'), btnPlay = $('#btnPlay'), seek = $('#seek'), timeEl = $('#time');
  const capy = $('#capy'), hint = $('#hint'), speech = $('#speech');
  const navPanel = $('#navPanel'), navList = $('#navList'), btnNav = $('#btnNav');

  /* ---------------------------------------------------------------- stage scaling (기준 1280×800) */
  // 화면비가 16:10이 아니면 남는 영역(--bx 좌우, --by 위아래)까지 배경을 이어 그린다 — 버튼·영상 배치는 1280×800 그대로
  const fit = () => {
    const s = Math.min(innerWidth / 1280, innerHeight / 800);
    app.style.setProperty('--fit', s);
    app.style.setProperty('--bx', `${Math.max(0, (innerWidth / s - 1280) / 2) + 2}px`);
    app.style.setProperty('--by', `${Math.max(0, (innerHeight / s - 800) / 2) + 2}px`);
  };
  addEventListener('resize', fit); fit();

  /* ---------------------------------------------------------------- audio */
  const mk = (src, vol = 1) => { const a = new Audio(src); a.preload = 'auto'; a.volume = vol; return a; };
  // 시안별 음악·효과음: 시안 스크립트가 core 보다 먼저 window.WTC_AUDIO = { bgm, bgmVol, sfx: { name: [src, vol] } } 를 둔다
  const AU = window.WTC_AUDIO || {};
  const BGM_VOL = AU.bgmVol || 0.18;                                             // 기획: 배경음 18%
  const bgm = mk(AU.bgm || 'assets/audio/jungle_bg.mp3', BGM_VOL); bgm.loop = true;
  const SFX = { wakeup: mk('assets/audio/wakeup.mp3', 0.9), snore: mk('assets/audio/snore.mp3', 0.55),
    correct: mk('assets/audio/correct.mp3', 0.8), thanks: mk('assets/voice/thanks.mp3', 1) };
  Object.entries(AU.sfx || {}).forEach(([k, [src, vol]]) => { SFX[k] = mk(src, vol); });
  const play = a => { try { a.currentTime = 0; a.play().catch(() => {}); } catch { /* */ } };
  // 안내 음성 순서 (2차 피드백 ③, 시안 옵션 WTC_VIEW.guided — 지금은 B만): 영상 → 안내 음성 → 2초 뒤 손 → 터치 → 반응 → 잠깐 뒤 영상 …
  // 안내 음성 3개 = 3차 피드백에서 받은 음원 그대로 (1회 "Say the sound!" · 2회 "Say it again!" · 3회 "One more time!")
  // "Great job!" = phonics-api TTS 튜터 목소리(Ava · aiden 높이), 끝의 무음은 잘라 냄
  const GUIDED = !!V().guided, DUAL = GUIDED && !!V().dualVideo;                 // DUAL: Letter·Sound 영상 2개
  const VOICE = GUIDED ? {
    say: ['say_the_sound', 'say_it_again', 'one_more_time'].map(n => mk(`assets/voice/${n}.mp3?v=3`, 1)),
    great: mk('assets/voice/great_job.mp3?v=2', 1),
  } : null;
  let audioUnlocked = false, soundOn = true, ducked = false;
  const syncBgm = () => {
    bgm.volume = ducked ? BGM_VOL / 3 : BGM_VOL;
    const want = soundOn && audioUnlocked && vid.paused;                         // 발음 영상 재생 중 배경음 자동 꺼짐
    if (want && bgm.paused) bgm.play().catch(() => {});
    if (!want && !bgm.paused) bgm.pause();
  };
  // 코 고는 소리 방식 (WTC_AUDIO.snore): 기본 = 기획대로 단계 전환마다 1초 · 'first' (시안 B) = 첫 단계(첫 유자)에서만 1초 ·
  // 'idle' (시안 C) = 누르기 전 잠자는 동안에만 숨 박자로 반복, 첫 터치부터는 안 남 · 'untilFirst' (시안 A) = idle + 첫 터치 때 한 번 더, 그 뒤엔 안 남 ·
  // 'off' (시안 B, 3차 ④) = 코 고는 소리 없음 (첫 터치는 b.js 가 놀라는 효과음).
  // 영상 재생 중에는 안 남.
  const IDLE_SNORE = AU.snore === 'idle' || AU.snore === 'untilFirst';
  let snoreT = 0;
  const snoreLoop = () => {
    clearTimeout(snoreT);
    if (!IDLE_SNORE) return;
    if (S.phase === 'learn' && S.stage === 0 && !S.busy && audioUnlocked && vid.paused) play(SFX.snore);
    snoreT = setTimeout(snoreLoop, 3400);                                         // 카피바라 숨쉬기 3.4s 와 같은 박자
  };
  const stopSnore = () => { SFX.snore.pause(); };
  bgm.play().then(() => { audioUnlocked = true; }).catch(() => {});               // 자동 재생이 막히면 첫 터치 때 시작
  const unlockAudio = () => { if (audioUnlocked) return; audioUnlocked = true; syncBgm(); };
  addEventListener('pointerdown', unlockAudio, { capture: true });
  addEventListener('keydown', unlockAudio, { capture: true });

  // tap-tap cue for the hint hand (WebAudio, no file)
  let actx = null;
  const tick = (gap = 0.16) => {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      [0, gap].forEach(dt => {
        const t = actx.currentTime + dt, o = actx.createOscillator(), g = actx.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(880, t); o.frequency.exponentialRampToValueAtTime(420, t + 0.08);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
        o.connect(g).connect(actx.destination); o.start(t); o.stop(t + 0.12);
      });
    } catch { /* */ }
  };

  const btnSound = $('#btnSound');
  const paintSound = () => {
    btnSound.classList.toggle('off', !soundOn);
    btnSound.setAttribute('aria-pressed', String(soundOn));
    btnSound.querySelector('[data-icon]').innerHTML = ICON[soundOn ? 'sound' : 'mute'];
    const lab = btnSound.querySelector('.lab'); if (lab) lab.textContent = soundOn ? 'Sound On' : 'Sound Off';
  };
  // 4차 ③: 이 버튼(aria-label "Background music")은 배경음만 끈다 — 안내 음성·효과음은 그대로
  btnSound.addEventListener('click', () => { soundOn = !soundOn; audioUnlocked = true; paintSound(); syncBgm(); });
  paintSound();

  /* ---------------------------------------------------------------- state */
  // flow (guided 시안만): idle → video → voice → wait(터치 가능) → react → gap → video … → done
  const S = { phase: 'intro', stage: 0, busy: false, hintArmed: false, flow: 'idle', clip: DUAL ? 'letter' : 'sound', chain: false };
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
  const clearAll = () => { timers.forEach(clearTimeout); timers.clear(); };
  const setPhase = p => { S.phase = p; app.dataset.phase = p; };
  const setStage = n => { S.stage = n; app.dataset.stage = n; };

  /* ---------------------------------------------------------------- badge + meter */
  const current = () => {
    const key = P.sound || LESSONS[P.lesson][2];
    const snd = key && SOUND_BY_KEY[key];
    return { key, badge: snd ? snd.label : LESSONS[P.lesson][1], lesson: P.lesson };
  };
  const paintBadge = () => {
    const { badge } = current();
    $$('.badge-text').forEach(el => { el.textContent = badge; el.dataset.len = badge.replace(/\s/g, '').length; });
    const letter = /^([A-Z])([a-z])$/.test(badge) ? badge[1] : badge.toLowerCase().replace(/\s+/g, '');
    $$('.target-letter').forEach(el => { el.textContent = letter; });
  };
  const setMeter = n => {
    $$('#meter .slot').forEach((s, i) => {
      const on = i < n;
      if (on && !s.classList.contains('on')) { s.classList.add('on', 'pop'); setTimeout(() => s.classList.remove('pop'), 700); }
      if (!on) s.classList.remove('on', 'pop');
    });
    $('#meter')?.setAttribute('aria-label', `Wake Meter ${n} of 3`);
  };

  /* ---------------------------------------------------------------- video (03) */
  const fmt = t => { t = Math.max(0, t || 0); return `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`; };
  let dragging = false, raf = 0;
  const paintTime = () => {
    const d = vid.duration || 0, c = vid.currentTime || 0;
    if (!dragging) seek.value = d ? Math.round((c / d) * 1000) : 0;
    seek.style.setProperty('--p', `${(seek.value / 10).toFixed(2)}%`);
    timeEl.innerHTML = `<b>${fmt(c)}</b><i> / ${fmt(d)}</i>`;
  };
  const loop = () => { paintTime(); if (!vid.paused) raf = requestAnimationFrame(loop); };
  // the clip is loaded into memory (blob) so seeking works on any server — python's http.server has no Range support
  // 4차 ②: 다 받기 전에 재생해야 하면(Start 를 빨리 누름 — Letter 영상 18MB) 기다리지 않고 바로 스트리밍으로 튼다.
  //   예전엔 받는 중에 건 play() 가 다 받은 뒤의 load() 에 취소돼(AbortError) 자동 재생이 안 됐다.
  //   메모리 본은 뒤에서 계속 받아 두고, 다음에 그 영상을 처음부터 틀 때(되감기·전환) 바꿔 쓴다 — 재생 중엔 안 바꾼다.
  const blobs = {}, getting = {};
  let wantSrc = '', cur = '';                                                    // cur: 지금 wantSrc 로 걸어 둔 주소 ('' = 아직 없음)
  const setSrc = url => { cur = url; vid.src = url; vid.load(); paintTime(); };
  const getBlob = src => getting[src] || (getting[src] = fetch(src, { priority: 'low' })   // 스트리밍보다 뒤로
    .then(r => { if (!r.ok) throw new Error(r.status); return r.blob(); })
    .then(b => { blobs[src] = URL.createObjectURL(b); if (wantSrc === src && !cur) setSrc(blobs[src]); })
    .catch(() => { blobs[src] = src; if (wantSrc === src && !cur) setSrc(src); }));   // file:// 등 fetch 불가 → 직접 재생
  // then: 영상을 바꾼(되감은) 뒤 바로 부른다 (Letter·Sound 전환 후 재생)
  const loadVideo = then => {
    const src = videoFor(current().key, S.clip);
    if (wantSrc !== src) { wantSrc = src; cur = ''; }
    if (blobs[src] && cur !== blobs[src]) setSrc(blobs[src]);
    else if (then && !cur) setSrc(src);                                          // 아직 받는 중인데 지금 틀어야 함 → 스트리밍
    else { if (cur && vid.readyState) vid.currentTime = 0; paintTime(); }
    if (!blobs[src]) getBlob(src);
    then && then();                                                              // play() 는 불러오는 중에도 걸어 두면 준비되는 대로 재생된다
  };
  vid.addEventListener('loadeddata', () => { if (vid.paused && vid.currentTime === 0) vid.currentTime = 0.001; paintTime(); });
  vid.addEventListener('loadedmetadata', paintTime);
  vid.addEventListener('play', () => {
    app.classList.add('v-playing'); app.classList.remove('v-paused');
    btnPlay.querySelector('[data-icon]').innerHTML = ICON.pause; btnPlay.setAttribute('aria-label', 'Pause');
    hideHint(); syncBgm(); stopSnore(); cancelAnimationFrame(raf); loop();
    if (GUIDED) {                                                                 // 영상 재생 중: 카피바라 안 눌림, 안내 음성 멈춤
      hushVoice();
      if (S.flow !== 'react' && S.flow !== 'done') S.flow = 'video';
      clipSeq++; under = DUAL && S.clip === 'letter';                            // 직접 ▶ 를 누르면 기다리던 재생은 취소
      V().clip && V().clip(S.clip, 'play');
    }
  });
  const onStop = () => {
    app.classList.remove('v-playing'); app.classList.add('v-paused');
    btnPlay.querySelector('[data-icon]').innerHTML = ICON.play; btnPlay.setAttribute('aria-label', 'Play');
    syncBgm(); paintTime();
    if (S.phase === 'learn' && !GUIDED) { S.hintArmed = true; scheduleHint(); }  // 영상 종료·정지 후 3초 → 손가락 힌트
  };
  vid.addEventListener('pause', onStop);
  vid.addEventListener('ended', onStop);
  vid.addEventListener('ended', () => {                                           // 시안 옵션 hintOnEnd: 영상이 끝나는 순간 손가락 힌트 (기본은 3초 뒤)
    if (V().hintOnEnd && canHint()) { clearTimeout(hintT); showHint(); }
  });
  vid.addEventListener('ended', () => {                                           // guided: 영상이 끝나면 → (처음엔 Letter 다음 Sound) → 안내 음성
    if (!GUIDED || S.phase !== 'learn') return;
    // 3차 ③: Letter 만 골라 본 경우(처음 자동 재생이 아닐 때)는 끝나도 그대로 — 카피바라는 물속, 안내 음성·손 없음. Sound 를 눌러야 이어진다
    if (DUAL && S.clip === 'letter' && !S.chain) return;
    under = false; V().clip && V().clip(S.clip, 'end');
    if (S.flow === 'react' || S.flow === 'done') return;                         // 반응 중에 튼 영상: 반응이 끝난 뒤 이어 간다
    if (S.chain && S.clip === 'letter') { S.chain = false; playClip('sound', V().riseMs || 500); return; }   // 카피바라가 물 위로 다 올라온 뒤 Sound
    S.chain = false;
    sayGuide(V().voiceDelayMs || 0);                                             // 3차 ②: 영상이 끝나고 잠깐 쉬었다가 안내 음성
  });

  /* ---------------------------------------------------------------- Letter · Sound (2차 피드백 ②): 처음엔 둘 다 이어서 자동 재생, 버튼 = 그 영상만 */
  const clipBtns = $$('[data-clip]');
  function setClip(c) {
    S.clip = c; app.dataset.clip = c;
    clipBtns.forEach(b => { const on = b.dataset.clip === c; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
  }
  // wait: 이 시간(ms) 뒤에 재생 — 그동안 화면엔 다음 영상의 첫 장면. 물속(Letter)에서 Sound 로 가면 먼저 올라오고 나서
  let clipSeq = 0, under = false;
  function playClip(c, wait = 0) {
    if (DUAL && c !== 'letter' && under) { vid.pause(); under = false; V().clip && V().clip('letter', 'end'); wait = V().riseMs || 0; }
    const seq = ++clipSeq, t0 = Date.now();
    setClip(c);
    loadVideo(() => {
      vid.currentTime = 0;
      const go = () => { if (seq === clipSeq) vid.play().catch(() => {}); };      // 막히면 ▶ 로 직접 (이어 보기 유지)
      const left = wait - (Date.now() - t0);
      if (left > 0) later(go, left); else go();
    });
  }
  clipBtns.forEach(b => b.addEventListener('click', () => {
    if (S.phase !== 'learn' || S.flow === 'react' || S.flow === 'done') return;   // 카피바라 반응 중·완료 뒤에는 안 바뀜
    S.chain = false; playClip(b.dataset.clip);
  }));

  /* ---------------------------------------------------------------- guide voice (2차 피드백 ③) */
  let voiceId = 0, voiceOn = null;
  function hushVoice() { voiceId++; if (voiceOn) { voiceOn.pause(); voiceOn.onended = null; voiceOn = null; } if (ducked && S.phase === 'learn') { ducked = false; syncBgm(); } }
  function say(a, then) {                                                         // 음성이 막혀도 다음으로 넘어간다 (BGM Off 와 무관, 4차 ③)
    hushVoice();
    const id = voiceId;
    const end = () => { if (id !== voiceId) return; voiceId++; voiceOn = null; a.onended = null; ducked = false; syncBgm(); then && then(); };
    voiceOn = a; a.onended = end; ducked = true; syncBgm();
    try { a.currentTime = 0; a.play().catch(end); } catch { end(); }
    later(end, 5000);
  }
  function sayGuide(wait = 0) {                                                  // 1회 Say the sound! · 2회 Say it again! · 3회 One more time!
    S.flow = 'voice'; hideHint();                                                 // 기다리는 동안에도 카피바라는 안 눌림
    const go = () => { if (S.flow === 'voice' && vid.paused) say(VOICE.say[Math.min(S.stage, 2)], openTap); };   // 그사이 영상을 다시 틀면 취소
    if (wait > 0) later(go, wait); else go();
  }
  function openTap() {                                                           // 음성 끝 = 바로 터치 가능, 2초 동안 안 누르면 손
    if (S.flow !== 'voice') return;
    S.flow = 'wait'; S.hintArmed = true; scheduleHint();
  }
  bigPlay.addEventListener('click', () => { vid.currentTime = 0; vid.play().catch(() => {}); });   // 중앙 ▶: 처음부터
  btnPlay.addEventListener('click', () => { if (vid.paused) vid.play().catch(() => {}); else vid.pause(); });   // 하단 ▶: 현재 위치부터
  seek.addEventListener('pointerdown', () => { dragging = true; });
  seek.addEventListener('input', () => {
    const d = vid.duration || 0; if (d) vid.currentTime = (seek.value / 1000) * d;
    seek.style.setProperty('--p', `${(seek.value / 10).toFixed(2)}%`);
    timeEl.innerHTML = `<b>${fmt(vid.currentTime)}</b><i> / ${fmt(d)}</i>`;
  });
  const endDrag = () => { dragging = false; paintTime(); };
  seek.addEventListener('change', endDrag);
  addEventListener('pointerup', () => { if (dragging) endDrag(); });

  /* ---------------------------------------------------------------- touch hint (02·04) */
  let hintT = 0, tickT = 0, tickD = 0;
  const canHint = () => S.phase === 'learn' && S.hintArmed && !S.busy && S.stage < 3 && vid.paused && !navOpen && (!GUIDED || S.flow === 'wait');
  function hideHint() {
    clearTimeout(hintT); clearTimeout(tickD); clearInterval(tickT);
    hint.classList.remove('show'); app.classList.remove('hinting');
  }
  function showHint() {
    if (!canHint()) return;
    hint.classList.add('show'); app.classList.add('hinting');
    clearInterval(tickT); clearTimeout(tickD);
    if (GUIDED) {                                                                 // 효과음을 손이 두 번 누르는 순간(1초 주기의 0.22·0.42초)에 맞춘다
      tickD = setTimeout(() => { tick(0.2); tickT = setInterval(() => tick(0.2), 1000); }, 220);
    } else { tick(); tickT = setInterval(tick, 1000); }                           // 약 1초 주기 톡톡 + 효과음
  }
  function scheduleHint() {
    hideHint();
    if (!canHint()) return;
    hintT = setTimeout(showHint, GUIDED ? 2000 : S.stage === 0 ? 3000 : 5000);    // guided: 안내 음성 끝 2초 / 첫 터치 전 3초 / 다 깨기 전 5초
  }
  // any input resets the idle clock
  addEventListener('pointerdown', e => {
    if (e.target.closest('#capy')) return;
    if (S.hintArmed && S.phase === 'learn') scheduleHint();
  });

  /* ---------------------------------------------------------------- capybara (04·05) */
  const STAGE_MS = [0, 900, 600, 600];                                           // 귀 흔들기 0.9 / 들썩 0.6 / 기지개 0.6
  function tapCapy() {
    if (S.phase !== 'learn' || S.busy || S.stage >= 3 || navOpen) return;        // 인트로·애니메이션 중·완료 후 비활성
    if (GUIDED && (S.flow !== 'wait' || !vid.paused)) return;                    // guided: 영상·안내 음성·반응 중에는 안 눌림
    if (GUIDED) S.flow = 'react';
    S.busy = true; S.hintArmed = true; hideHint(); stopSnore();
    const n = S.stage + 1;
    play(SFX.wakeup);
    setMeter(n);                                                                  // Wake Meter 별 1개
    const lead = (V().tap && V().tap(n)) || 0;
    later(() => {
      V().flinch && V().flinch(n);                                                // 움찔 0.2초
      app.classList.add('flinch'); later(() => app.classList.remove('flinch'), 200);
      later(() => {
        setStage(n);
        const dur = (V().stage && V().stage(n)) || STAGE_MS[n];
        const snoreNow = AU.snore === 'off' ? false : AU.snore === 'first' || AU.snore === 'untilFirst' ? n === 1 : !IDLE_SNORE;
        if (snoreNow) { play(SFX.snore); later(() => SFX.snore.pause(), 1000); }   // snore 짧게 (약 1초 후 정지)
        later(() => {
          if (n === 3) later(() => {                                                // 3회 + 0.8초 → 깸
            const extra = (V().finale && V().finale()) || 0;                       // 시안별 마무리 연출(B 유자 낙하, C 해먹 뒤집힘)
            later(awake, extra);
          }, Math.max(0, 800 - dur + 200));
          else if (GUIDED) {                                                         // 반응이 끝나고 잠깐 뒤 → Sound(발음) 영상 자동 재생 (1·2회차)
            S.busy = false;
            if (!vid.paused) S.flow = 'video';                                       // 반응 중에 누가 영상을 틀었으면 그 영상이 끝난 뒤 안내 음성
            else { S.flow = 'gap'; later(() => { if (S.flow === 'gap') playClip('sound'); }, V().gapMs || 1000); }
          }
          else { S.busy = false; scheduleHint(); }
        }, dur);
      }, 200);
    }, lead);
  }
  capy.addEventListener('pointerdown', e => { e.preventDefault(); tapCapy(); });
  addEventListener('keydown', e => {
    if (e.code === 'Space' || e.key === ' ') {
      if (e.target.closest && e.target.closest('input, button')) e.target.blur();
      e.preventDefault(); tapCapy();
    }
    if (e.key === 'Escape' && navOpen) closeNav();
  });

  function awake() {
    setStage(4); setPhase('done'); S.busy = true; hideHint();
    V().awake && V().awake();
    ducked = true; syncBgm();
    if (GUIDED) {                                                                 // guided: 깨는 연출이 끝나면 완료 팝업 + "Great job!" 음성
      S.flow = 'done';
      later(() => { showEnding(); later(() => say(VOICE.great), 250); }, V().wakeMs || 2200);
      return;
    }
    const quiet = !!V().noSpeech;                                                 // 시안 옵션: 깨어났을 때 멘트(말풍선·음성) 없음
    let went = false;
    const toCorrect = () => {
      if (went) return; went = true;
      play(SFX.correct);
      later(() => { speech.classList.remove('show'); }, 900);
      later(showEnding, 1500);
    };
    if (!quiet) {
      speech.classList.add('show');
      play(SFX.thanks);                                                           // "Thank you! See you next time."
      SFX.thanks.onended = toCorrect;
    }
    later(toCorrect, quiet ? (V().wakeMs || 2200) : 3200);                        // 음성이 막혀도 진행
  }

  /* ---------------------------------------------------------------- ending */
  const ending = $('#ending');
  const nextLesson = () => { let n = P.lesson + 1; while (n <= 30 && (LESSON_OFF.has(n) || !LESSONS[n][2])) n++; return n <= 30 ? n : 0; };
  // 결과 < > : 들어온 목록 순서로 이전·다음 — Lessons 는 레슨 번호, ABC Sounds 는 음가 목록. 메뉴에서 못 고르는 칸(잠김·비활성)은 건너뛴다
  const SOUND_LIST = SOUNDS.flatMap(g => g.items);
  function stepTo(dir) {
    if (P.via === 'sounds') {
      for (let i = SOUND_LIST.findIndex(it => it[1] === current().key) + dir; i >= 0 && i < SOUND_LIST.length; i += dir) {
        const [, key, lesson] = SOUND_LIST[i];
        if (lesson <= P.unlocked && !LESSON_OFF.has(lesson)) return `${lesson}|${key}`;
      }
      return '';
    }
    for (let n = P.lesson + dir; n >= 1 && n <= Math.min(P.unlocked, 30); n += dir) if (!LESSON_OFF.has(n) && LESSONS[n][2]) return `${n}|${LESSONS[n][2]}`;
    return '';
  }
  function showEnding() {
    ducked = false; syncBgm();
    const nx = nextLesson();
    if (nx) P.unlocked = Math.max(P.unlocked, nx);                                // 학습 완료 → 다음 레슨 오픈
    save();
    const btnPrev = $('#btnPrev'), btnNext = $('#btnNext');
    if (btnPrev) {                                                                  // 시안 B: < 다시 >
      const what = P.via === 'sounds' ? 'sound' : 'lesson';
      [[btnPrev, -1, 'Previous'], [btnNext, 1, 'Next']].forEach(([b, d, w]) => {
        const to = stepTo(d); b.dataset.to = to; b.disabled = !to; b.setAttribute('aria-label', `${w} ${what}`);
      });
    } else if (btnNext) { btnNext.hidden = !nx; btnNext.dataset.lesson = nx; const lab = btnNext.querySelector('.lab'); if (lab && nx) lab.textContent = `Lesson ${nx}`; }
    ending.classList.add('show'); app.classList.add('ended');
    V().ending && V().ending();
  }
  $('#btnReplay')?.addEventListener('click', () => restart(true));                 // 다시하기: 인트로(Start) 없이 같은 차시 학습 화면부터
  const goTo = e => {
    const b = e.currentTarget;
    if (b.dataset.to) { const [l, k] = b.dataset.to.split('|'); P.lesson = +l; P.sound = k; }
    else { const n = +b.dataset.lesson; if (!n) return; P.lesson = n; P.sound = LESSONS[n][2]; }
    save(); restart(true);                                                        // 인트로(Start) 없이 바로 그 차시 학습 화면
  };
  $('#btnNext')?.addEventListener('click', goTo);
  $('#btnPrev')?.addEventListener('click', goTo);

  /* ---------------------------------------------------------------- navigation (02) */
  let navOpen = false, tab = 'lessons';
  const collapsed = new Set();
  function renderNav() {
    $$('#navPanel [data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
    const cur = current();
    let html = '';
    if (tab === 'lessons') {
      for (let n = 1; n <= Math.min(P.unlocked, 30); n++) {
        const [title, , link] = LESSONS[n];
        const off = LESSON_OFF.has(n) || !link;                                    // 29·30 비활성 / 연결 기준 없는 레슨 비활성
        const sel = n === P.lesson;
        html += `<button class="nav-item${sel ? ' sel' : ''}${off ? ' off' : ''}" data-lesson="${n}" ${off ? 'aria-disabled="true"' : ''}>
          <span class="no">${n}</span><span class="tt">Lesson ${n}: ${title}</span>${off ? `<span class="ic">${ICON.lock}</span>` : ''}</button>`;
      }
    } else {
      SOUNDS.forEach(grp => {
        const shut = collapsed.has(grp.g);
        html += `<button class="nav-group${shut ? ' shut' : ''}" data-group="${grp.g}"><span class="ic">${ICON.chev}</span>${grp.g}</button>`;
        if (shut) return;
        grp.items.forEach(([label, key, lesson]) => {
          const off = lesson > P.unlocked || LESSON_OFF.has(lesson);
          const sel = key === cur.key;
          html += `<button class="nav-item snd${sel ? ' sel' : ''}${off ? ' off' : ''}" data-sound="${key}" ${off ? 'aria-disabled="true"' : ''}>
            <span class="tt">${label}</span>${off ? `<span class="ic">${ICON.lock}</span>` : ''}</button>`;
        });
      });
    }
    navList.innerHTML = html;
    // 기본 표시: 선택 항목과 이전 4개 (선택 항목이 5줄 창의 맨 아래)
    const sel = $('.nav-item.sel', navList);
    navList.scrollTop = sel ? Math.max(0, sel.offsetTop + sel.offsetHeight - navList.clientHeight) : 0;
  }
  function openNav() { navOpen = true; hideHint(); renderNav(); navPanel.classList.add('show'); btnNav.classList.add('on'); btnNav.setAttribute('aria-expanded', 'true'); }
  function closeNav() { navOpen = false; navPanel.classList.remove('show'); btnNav.classList.remove('on'); btnNav.setAttribute('aria-expanded', 'false'); if (S.hintArmed) scheduleHint(); }
  btnNav.addEventListener('click', () => (navOpen ? closeNav() : openNav()));
  $$('#navPanel [data-tab]').forEach(b => b.addEventListener('click', () => { tab = b.dataset.tab; renderNav(); }));   // 토글은 목록만 변경
  navList.addEventListener('click', e => {
    const g = e.target.closest('.nav-group');
    if (g) { const k = g.dataset.group; collapsed.has(k) ? collapsed.delete(k) : collapsed.add(k); const st = navList.scrollTop; renderNav(); navList.scrollTop = st; return; }
    const it = e.target.closest('.nav-item');
    if (!it || it.classList.contains('off')) return;
    if (it.dataset.lesson) { P.lesson = +it.dataset.lesson; P.sound = LESSONS[P.lesson][2]; P.via = 'lessons'; }
    else { P.sound = it.dataset.sound; P.lesson = SOUND_BY_KEY[P.sound].lesson; P.via = 'sounds'; }
    save(); closeNav(); restart();                                                // 선택 → 처음부터 실행 + 메뉴 닫힘
  });
  addEventListener('pointerdown', e => {                                          // 바깥 클릭 → 닫기 (화면 유지)
    if (navOpen && !e.target.closest('#navPanel, #btnNav')) closeNav();
  }, { capture: true });

  $('#btnExit').addEventListener('click', () => { location.href = 'index.html'; });

  /* ---------------------------------------------------------------- intro (01) */
  function runIntro() {
    setPhase('intro'); app.classList.remove('ready');
    V().intro && V().intro();
    later(startLearn, 5200);                                                       // 간판 인트로 5.2초 → 학습 화면
  }
  function startLearn() {
    if (S.phase !== 'intro') return;
    setPhase('learn'); app.classList.add('ready');
    V().start && V().start();
    snoreLoop();
    if (GUIDED) { S.chain = DUAL; later(() => playClip(DUAL ? 'letter' : 'sound'), 700); }   // 처음: Letter → Sound 이어서 자동 재생
  }
  $('#btnStart').addEventListener('click', () => { unlockAudio(); startLearn(); });

  function restart(direct) {
    clearAll(); hideHint();
    vid.pause(); SFX.thanks.pause(); SFX.correct.pause(); SFX.snore.pause();
    if (GUIDED) { hushVoice(); VOICE.great.pause(); }
    ducked = false; S.busy = false; S.hintArmed = false; S.flow = 'idle'; S.chain = false; clipSeq++; under = false; setClip(DUAL ? 'letter' : 'sound');
    setStage(0); setMeter(0);
    speech.classList.remove('show'); ending.classList.remove('show'); app.classList.remove('ended', 'v-playing', 'hinting');
    app.classList.add('v-paused');
    paintBadge(); loadVideo();
    V().reset && V().reset();
    if (direct) { setPhase('intro'); startLearn(); } else runIntro();
    syncBgm();
  }

  // sfx(name): 시안 연출용 효과음 (새 Audio 를 겹쳐 재생할 수 있게 복제)
  const sfx = name => { const a = SFX[name]; if (!a) return; try { const c = a.cloneNode(); c.volume = a.volume; c.play().catch(() => {}); } catch { /* */ } };
  window.WTC = { ICON, paintIcons, state: S, current, restart, tapCapy, sfx };
  requestAnimationFrame(() => restart());
})();
