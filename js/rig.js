/* Vector capybara rig for drafts B and C — each body part moves on its own so waking up reads as one motion:
 * ears twitch, a nose bubble pops, lids open with a blink, a yawn + stretch, then a happy hop.
 * CapyRig(host, { hat, front, armsFront, clip }) -> { svg, pose(name), play(cls, ms) }
 * hat   : SVG markup on top of the head (B yuzu, C nightcap)
 * front : SVG markup that sits between the body and the head (B water surface, C hammock cloth)
 * clip  : path; the body is drawn only inside it (B: above the water line, C: inside the hammock cloth)
 * poses : sleep · perk · sleepy · stretch · daze · awake
 * The torso rises up behind the head (a neck), so the head never lifts off the body.
 */
window.CapyRig = function (host, opt = {}) {
  const hat = opt.hat || '', front = opt.front || '', armsFront = !!opt.armsFront, outlined = !!opt.outline;
  const cid = `rigClip${(window.CapyRig.n = (window.CapyRig.n || 0) + 1)}`;
  const L = 128, R = 272, SY = 318;   // shoulder pivots (inside the torso)
  const arm = (cx, side) => `
    <g class="arm arm${side}">
      <rect class="c-fur ol" x="${cx - 27}" y="${SY - 150}" width="54" height="176" rx="27"/>
      <rect class="c-shade" x="${cx + (side === 'L' ? 8 : -27)}" y="${SY - 132}" width="19" height="150" rx="9.5"/>
      <ellipse class="c-paw ol" cx="${cx}" cy="${SY - 142}" rx="29" ry="24"/>
      <path class="c-toe" d="M${cx - 12} ${SY - 160}v12M${cx} ${SY - 163}v14M${cx + 12} ${SY - 160}v12"/>
    </g>`;
  const ARMS = `<g class="mv"><g class="br">${arm(L, 'L')}${arm(R, 'R')}
      <g class="paws-rest">
        <ellipse class="c-paw ol" cx="150" cy="338" rx="27" ry="19"/><path class="c-toe" d="M140 330v9M150 328v11M160 330v9"/>
        <ellipse class="c-paw ol" cx="250" cy="338" rx="27" ry="19"/><path class="c-toe" d="M240 330v9M250 328v11M260 330v9"/>
      </g></g></g>`;
  const EY = 174;
  const eye = (cx, side) => `
    <g class="eye eye${side}">
      <path class="e-closed" d="M${cx - 13} ${EY}q13 9 26 0"/>
      <path class="e-squeeze" d="M${cx - 11} ${EY - 8}l${side === 'L' ? 20 : -20} 7l${side === 'L' ? -20 : 20} 7"/>
      <circle class="e-white" cx="${cx}" cy="${EY - 2}" r="15"/>
      <g class="e-open"><ellipse class="e-ball" cx="${cx}" cy="${EY - 2}" rx="9" ry="11"/>
        <circle class="e-hl" cx="${cx + 3}" cy="${EY - 7}" r="3.3"/><circle class="e-hl" cx="${cx - 3}" cy="${EY + 3}" r="1.6"/></g>
      <g class="e-half"><path class="e-ball" d="M${cx - 10} ${EY - 3}H${cx + 10}A10 9 0 0 1 ${cx - 10} ${EY - 3}Z"/>
        <circle class="e-hl" cx="${cx + 3.5}" cy="${EY + 1}" r="2.4"/></g>
      <path class="e-lid" d="M${cx - 13} ${EY - 2}Q${cx} ${EY - 7} ${cx + 13} ${EY - 2}"/>
      <path class="e-x" d="M${cx - 9} ${EY - 11}l18 18M${cx + 9} ${EY - 11}l-18 18"/>
    </g>`;
  const BODY = `<g class="mv"><g class="br">
      <path class="c-fur ol" d="M54 470C48 326 98 214 200 214s152 112 146 256c-6 34-62 44-146 44s-140-10-146-44z"/>
      <path class="c-shade" d="M58 470C54 360 80 280 132 236c-36 56-46 140-34 250-20-4-36-8-40-16z"/>
      <ellipse class="c-belly" cx="200" cy="408" rx="92" ry="76"/>
      <g class="feet"><ellipse class="c-paw ol" cx="138" cy="500" rx="38" ry="20"/><ellipse class="c-paw ol" cx="262" cy="500" rx="38" ry="20"/>
        <path class="c-toe" d="M122 492v10M138 490v12M154 492v10M246 492v10M262 490v12M278 492v10"/></g>
    </g></g>`;
  const svg = `
  <svg class="capy-svg${outlined ? ' outlined' : ''}" viewBox="0 0 400 440" data-pose="sleep" aria-hidden="true">
    ${opt.clip ? `<defs><clipPath id="${cid}"><path d="${opt.clip}"/></clipPath></defs>` : ''}
    <g class="clipw"${opt.clip ? ` clip-path="url(#${cid})"` : ''}>
    ${BODY}
    ${armsFront ? '' : ARMS}
    </g>
    <g class="front">${front}</g>
    ${armsFront ? ARMS : ''}
    <g class="gbody">
      <path class="c-fur ol" d="M214 262C254 216 430 210 474 252C504 280 500 340 462 350L234 352C204 348 192 292 214 262Z"/>
      <path class="c-shade" d="M232 340C300 352 410 354 464 342C446 354 330 358 250 354C240 352 234 348 232 340Z"/>
      <ellipse class="c-belly" cx="350" cy="336" rx="96" ry="14"/>
      <ellipse class="c-paw ol" cx="470" cy="346" rx="26" ry="15"/><path class="c-toe" d="M460 340v8M470 338v10M480 340v8"/>
    </g>
    <g class="gwave"><rect class="c-fur ol" x="328" y="168" width="48" height="150" rx="24"/>
      <path class="c-paw ol" d="M326 172C320 140 334 118 352 118C370 118 384 140 378 172C372 186 332 186 326 172Z"/>
      <path class="c-toe" d="M340 128v12M352 124v14M364 128v12"/>
      <path class="gwl" d="M396 122q14 16 4 38M412 112q18 22 6 52"/></g>
    <g class="mv"><g class="br"><g class="head"><g class="hb">
      <g class="ear earL"><ellipse class="c-fur ol" cx="104" cy="104" rx="21" ry="15" transform="rotate(-36 104 104)"/><ellipse class="c-ear" cx="106" cy="106" rx="11" ry="7" transform="rotate(-36 106 106)"/></g>
      <g class="ear earR"><ellipse class="c-fur ol" cx="296" cy="104" rx="21" ry="15" transform="rotate(36 296 104)"/><ellipse class="c-ear" cx="294" cy="106" rx="11" ry="7" transform="rotate(36 294 106)"/></g>
      <path class="c-fur ol" d="M200 90C262 90 302 98 311 150C318 192 322 240 300 272C278 302 240 308 200 308C160 308 122 302 100 272C78 240 82 192 89 150C98 98 138 90 200 90Z"/>
      <path class="c-shade" d="M92 170C88 222 92 258 108 278C128 300 162 306 200 306C150 296 110 262 96 196Z"/>
      <ellipse class="c-hl" cx="200" cy="118" rx="82" ry="20"/>
      <path class="c-tuft" d="M188 92q1-11 8-16M199 91q3-10 11-12M210 92q4-7 10-8"/>
      <ellipse class="c-blush" cx="114" cy="220" rx="22" ry="13"/><ellipse class="c-blush" cx="286" cy="220" rx="22" ry="13"/>
      ${eye(140, 'L')}${eye(260, 'R')}
      <path class="c-snout ol2" d="M200 184C238 184 260 192 264 220C268 256 256 294 200 298C144 294 132 256 136 220C140 192 162 184 200 184Z"/>
      <ellipse class="c-snout-hl" cx="200" cy="202" rx="44" ry="11"/>
      <ellipse class="c-nose" cx="183" cy="216" rx="5" ry="7.5" transform="rotate(14 183 216)"/>
      <ellipse class="c-nose" cx="217" cy="216" rx="5" ry="7.5" transform="rotate(-14 217 216)"/>
      <g class="snort"><circle class="sn sn1" cx="178" cy="232" r="10"/><circle class="sn sn2" cx="222" cy="232" r="10"/>
        <circle class="sn sn3" cx="178" cy="232" r="7"/><circle class="sn sn4" cx="222" cy="232" r="7"/></g>
      <g class="mo mo-sleep"><path class="c-line" d="M200 240v12M186 258q7 7 14 0 7 7 14 0"/></g>
      <g class="mo mo-yawn"><ellipse class="m-in" cx="200" cy="266" rx="15" ry="19"/><ellipse class="m-tg" cx="200" cy="278" rx="9" ry="6"/></g>
      <g class="mo mo-oh"><ellipse class="m-in" cx="200" cy="262" rx="9" ry="11"/></g>
      <g class="mo mo-smile"><path class="m-in" d="M178 254h44c-1 20-10 30-22 30s-21-10-22-30z"/><rect class="m-tooth" x="193" y="254" width="14" height="9" rx="2.5"/><path class="m-tg" d="M188 276c6-6 18-6 24 0-3 5-7 8-12 8s-9-3-12-8z"/></g>
      <g class="bubble"><circle class="b-ball" cx="232" cy="226" r="16"/><path class="b-hl" d="M223 218a11 11 0 0 1 9-5"/></g>
      <g class="pop">${[0, 60, 120, 180, 240, 300].map(a => `<circle class="b-drop" cx="232" cy="226" r="3.5" style="--a:${a}deg"/>`).join('')}</g>
      <g class="hat">${hat}</g>
      <g class="dz" transform="translate(200 -14)"><ellipse class="dz-ring" cx="0" cy="0" rx="74" ry="17"/>
        ${[0, 1, 2].map(i => `<path class="dz-star dz${i}" d="M0 -11l3.2 7 7.8 1 -5.8 5.4 1.6 7.8 -6.8 -3.9 -6.8 3.9 1.6 -7.8 -5.8 -5.4 7.8 -1z"/>`).join('')}</g>
    </g></g></g></g>
    <g class="gspk">${[[432, 96, 22], [496, 232, 16], [40, 300, 15], [470, 150, 11]].map(([x, y, r], i) =>
      `<path class="gs gs${i}" d="M${x} ${y - r}Q${x + r * .18} ${y - r * .18} ${x + r} ${y}Q${x + r * .18} ${y + r * .18} ${x} ${y + r}Q${x - r * .18} ${y + r * .18} ${x - r} ${y}Q${x - r * .18} ${y - r * .18} ${x} ${y - r}Z"/>`).join('')}</g>
    <g class="gpaw"><rect class="c-fur ol" x="236" y="311" width="112" height="40" rx="20"/><ellipse class="c-paw ol" cx="236" cy="331" rx="22" ry="18"/>
      <path class="c-toe" d="M226 322v8M236 320v10M246 322v8"/></g>
  </svg>`;
  host.insertAdjacentHTML('beforeend', svg);
  const el = host.querySelector('.capy-svg:last-of-type');
  const play = (cls, ms) => { el.classList.remove(cls); void el.getBoundingClientRect(); el.classList.add(cls); setTimeout(() => el.classList.remove(cls), ms); };
  const pose = name => { el.dataset.pose = name; };
  return { svg: el, pose, play };
};
