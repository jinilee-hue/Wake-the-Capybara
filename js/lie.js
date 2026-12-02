/* Side-lying capybara for draft C2 (hammock tumble storyboard): drawn in C's paper style (same colours/outline as rig.js).
 * Lying on its left side, head on the left facing the viewer, body stretching right, paws in front.
 * LieCapy(host) -> { svg, set(name), play(cls, ms) }
 * faces: sleep · huh (round eyes, '어라?') · shock ('!', wide eyes, open mouth) · ko (x x) · dizzy (swirl eyes) · happy (^^ + smile)
 */
window.LieCapy = function (host) {
  const svg = `
  <svg class="lie-svg" viewBox="0 0 360 240" aria-hidden="true" data-face="sleep">
    <g class="lb">
      <!-- back legs / tail end -->
      <ellipse class="l-paw ol" cx="292" cy="196" rx="26" ry="16"/>
      <!-- body -->
      <path class="l-fur ol" d="M104 128C120 70 220 58 290 86C338 106 348 170 316 196C290 216 200 220 140 208C100 200 88 162 104 128Z"/>
      <path class="l-shade" d="M120 196C170 214 270 214 314 192C300 210 240 222 170 216C140 214 124 206 120 196Z"/>
      <ellipse class="l-belly" cx="214" cy="186" rx="80" ry="22"/>
      <ellipse class="l-hl" cx="226" cy="92" rx="70" ry="14"/>
      <!-- front paws -->
      <g class="l-arm"><rect class="l-fur ol" x="128" y="176" width="58" height="30" rx="15"/><ellipse class="l-paw ol" cx="190" cy="192" rx="17" ry="14"/></g>
      <g class="l-wave"><rect class="l-fur ol" x="150" y="96" width="30" height="74" rx="15"/><ellipse class="l-paw ol" cx="165" cy="94" rx="17" ry="15"/>
        <path class="l-toe" d="M157 86v8M165 84v9M173 86v8"/></g>
      <!-- head (round-ish capybara head facing the viewer) -->
      <g class="l-head">
        <ellipse class="l-ear ol" cx="44" cy="56" rx="16" ry="13" transform="rotate(-28 44 56)"/>
        <ellipse class="l-ear ol" cx="140" cy="54" rx="16" ry="13" transform="rotate(28 140 54)"/>
        <path class="l-fur ol" d="M92 40C140 40 156 64 158 100C160 140 142 168 92 170C42 168 24 140 26 100C28 64 44 40 92 40Z"/>
        <ellipse class="l-hl" cx="90" cy="58" rx="44" ry="12"/>
        <ellipse class="l-blush" cx="44" cy="126" rx="14" ry="8"/><ellipse class="l-blush" cx="140" cy="126" rx="14" ry="8"/>
        <path class="l-snout ol2" d="M92 104C122 104 132 118 130 136C128 156 112 164 92 164C72 164 56 156 54 136C52 118 62 104 92 104Z"/>
        <ellipse class="l-nose" cx="82" cy="120" rx="4" ry="6" transform="rotate(14 82 120)"/><ellipse class="l-nose" cx="102" cy="120" rx="4" ry="6" transform="rotate(-14 102 120)"/>
        <!-- eyes -->
        <g class="f f-sleep"><path class="l-line" d="M52 96q10 7 20 0M112 96q10 7 20 0"/></g>
        <g class="f f-huh"><circle class="l-white" cx="62" cy="92" r="11"/><circle class="l-white" cx="122" cy="92" r="11"/>
          <circle class="l-ink" cx="64" cy="93" r="5.5"/><circle class="l-ink" cx="124" cy="93" r="5.5"/></g>
        <g class="f f-shock"><circle class="l-white" cx="62" cy="90" r="13"/><circle class="l-white" cx="122" cy="90" r="13"/>
          <circle class="l-ink" cx="62" cy="90" r="4"/><circle class="l-ink" cx="122" cy="90" r="4"/></g>
        <g class="f f-ko"><path class="l-line" d="M54 84l16 14M70 84l-16 14M114 84l16 14M130 84l-16 14"/></g>
        <g class="f f-dizzy"><path class="l-line" d="M62 92m-9 0a9 9 0 1 0 9-9a6 6 0 1 0 5 6M122 92m-9 0a9 9 0 1 0 9-9a6 6 0 1 0 5 6"/></g>
        <g class="f f-happy"><path class="l-line" d="M52 98q10-10 20 0M112 98q10-10 20 0"/></g>
        <!-- mouths -->
        <g class="m m-calm"><path class="l-line" d="M92 128v8M82 142q5 5 10 0 5 5 10 0"/></g>
        <g class="m m-o"><path class="l-line" d="M92 128v6"/><ellipse class="l-mouth" cx="92" cy="146" rx="7" ry="9"/></g>
        <g class="m m-wobble"><path class="l-line" d="M92 128v6M78 146q5-5 9 0t9 0t9 0"/></g>
        <g class="m m-smile"><path class="l-mouth" d="M78 136h28c-1 14-7 20-14 20s-13-6-14-20z"/><rect class="l-tooth" x="87" y="136" width="10" height="7" rx="2"/></g>
      </g>
    </g>
  </svg>`;
  host.insertAdjacentHTML('beforeend', svg);
  const el = host.querySelector('.lie-svg:last-of-type');
  return {
    svg: el,
    set(face) { el.dataset.face = face; },
    play(cls, ms) { el.classList.remove(cls); void el.getBoundingClientRect(); el.classList.add(cls); setTimeout(() => el.classList.remove(cls), ms); },
  };
};
