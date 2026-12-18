"""Background loops + sound effects for Wake the Capybara drafts B and C (2026-12-01).

User: "b안 c안 배경에 맞는 음악이나 효과음 넣어줘". Phonics rule (2026-11-22): every game's music is its own and upbeat
("게임마다 게임에 맞게 음악이 좀 달라야해. 그리고 기본적으로 전체 음악은 신나야해"), never the shared template
(off-beat ukulele + bounce bass + I–vi–IV–V / I–V–vi–IV). Everything is synthesised with phonics-kit tools/bgm_engine.py.

B "Onsen Night"  — D major pentatonic (yo-scale feel), 100 BPM, light shuffle: kalimba + vibes tune, koto-like pizzicato
                   arpeggios, upright bass, shaker / woodblock / soft rim. Chords IVmaj7–iii7–ii7–Imaj7 | vi7–ii7–V7sus–V7.
C "Paper Jungle" — F major, 116 BPM, bouncy paper-pop: glockenspiel + pizzicato strings, marimba-ish kalimba bass line,
                   claps / bongos / shaker. Chords Imaj7–ii7–iii7–IV6 | ii7–V7–iii7–vi7 | IV–V–I.
SFX  B: ripen (sparkly rise), splash, flick (soft ear 'pip'), plop (yuzu into water)
     C: whoosh (paper letter flies), pop (paper confetti), flip (hammock swish), thump (landing)

Run: ~/.local/bin/uv run --with numpy --with scipy --with pyloudnorm python tools/make_audio.py
→ assets/audio/b/*.mp3, assets/audio/c/*.mp3
"""
import pathlib
import subprocess
import sys
import wave

import numpy as np

sys.path.insert(0, str(pathlib.Path.home() / 'Documents/Jini/2026/Phonics/phonics-kit/tools'))
import bgm_engine as E  # noqa: E402
from scipy.signal import sosfilt  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parent.parent
SR = E.SR


def save(sig, path, gain_db=-3.0, stereo=False):
    path = pathlib.Path(path); path.parent.mkdir(parents=True, exist_ok=True)
    s = sig / (np.abs(sig).max() + 1e-9) * 10 ** (gain_db / 20)
    if not stereo: s = np.stack([s, s], 1)
    wav = path.with_suffix('.tmp.wav')
    with wave.open(str(wav), 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(s, -1, 1) * 32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(wav), '-c:a', 'libmp3lame', '-b:a', '128k', str(path)], check=True)
    wav.unlink(); print('sfx', path.relative_to(ROOT), f'{len(sig) / SR:.2f}s')


def mix(*parts):
    n = max(len(p) + int(t * SR) for t, p in parts)
    out = np.zeros(n)
    for t, p in parts:
        i = int(t * SR); out[i:i + len(p)] += p
    return out


TONES = {'Dmaj7': ['D', 'F#', 'A', 'C#'], 'Gmaj7': ['G', 'B', 'D', 'F#'], 'F#m7': ['F#', 'A', 'C#', 'E'], 'Em7': ['E', 'G', 'B', 'D'],
         'Bm7': ['B', 'D', 'F#', 'A'], 'A7sus': ['A', 'D', 'E', 'G'], 'A7': ['A', 'C#', 'E', 'G'],
         'Fmaj7': ['F', 'A', 'C', 'E'], 'Gm7': ['G', 'Bb', 'D', 'F'], 'Am7': ['A', 'C', 'E', 'G'], 'Bb6': ['Bb', 'D', 'F', 'G'],
         'C7': ['C', 'E', 'G', 'Bb'], 'Dm7': ['D', 'F', 'A', 'C'], 'Bb': ['Bb', 'D', 'F', 'Bb'], 'C': ['C', 'E', 'G', 'C'], 'F': ['F', 'A', 'C', 'F']}


def root_bass(chord, lo='E2'):
    r = E.midi(TONES[chord][0] + '2')
    return r - 12 if r > E.midi('A2') else r


# ════════════════════════════════════════════════════════════════════════════════════════ B · Onsen Night
def make_b():
    mx = E.Mix(bpm=100, bars=16, swing=.6, seed_n=301)
    CH = ['Gmaj7', 'F#m7', 'Em7', 'Dmaj7', 'Bm7', 'Em7', 'A7sus', 'A7'] * 2
    # pentatonic tune (D E F# A B), call in bars 1–4, answer 5–8, higher variation in the second half
    T = [
        [('B5', 0, .5), ('A5', .5, .5), ('F#5', 1, 1), ('A5', 2, .5), ('B5', 2.5, 1.5)],
        [('A5', 0, .5), ('F#5', .5, .5), ('E5', 1, 1), ('F#5', 2.5, .5), ('A5', 3, 1)],
        [('E5', 0, .5), ('F#5', .5, .5), ('A5', 1, .5), ('B5', 1.5, .5), ('D6', 2, 1.5)],
        [('B5', 0, .5), ('A5', .5, .5), ('F#5', 1, .5), ('E5', 1.5, .5), ('D5', 2, 2)],
        [('F#5', 0, .5), ('A5', .5, .5), ('B5', 1, 1), ('D6', 2, .5), ('B5', 2.5, 1.5)],
        [('E6', 0, .75), ('D6', .75, .25), ('B5', 1, 1), ('A5', 2, 1), ('B5', 3, .5), ('A5', 3.5, .5)],
        [('A5', 0, .5), ('B5', .5, .5), ('D6', 1, .5), ('E6', 1.5, .5), ('D6', 2, 1), ('B5', 3, 1)],
        [('A5', 0, 1), ('E5', 1, .5), ('F#5', 1.5, .5), ('A5', 2, 2)],
    ]
    T = T + [[(n[:-1] + str(int(n[-1]) + (1 if i % 4 == 2 else 0)), b, ln) for n, b, ln in bar] if i % 4 == 2 else bar for i, bar in enumerate(T)]
    for bar in range(mx.bars):
        B2 = bar >= 8
        ch = CH[bar]; tones = TONES[ch]
        for n, b, ln in T[bar]:                                                      # kalimba lead (+ vibes in B half)
            mx.add(E.kalimba(E.hz(n), ln * mx.beat), mx.at(bar, b), pan=.15, gain=.3, send=.35)
            if B2: mx.add(E.vibes(E.hz(n, -12), ln * mx.beat), mx.at(bar, b), pan=-.2, gain=.09, send=.4)
        for k in range(8):                                                           # koto-ish pizzicato broken chord
            n = tones[[0, 2, 1, 3, 2, 1, 3, 2][k]] + '4'
            mx.add(E.pizz(E.hz(n), .2), mx.at(bar, k / 2), pan=-.35, gain=.12 if k % 2 == 0 else .08, send=.25)
        for n in tones:                                                              # soft vibes pad on 1
            mx.add(E.vibes(E.hz(n + '4'), 3.5 * mx.beat), mx.at(bar, 0), pan=.05, gain=.035, send=.45)
        r = root_bass(ch)                                                            # upright: root, fifth, walk-up
        for b, iv in ((0, 0), (1.5, 7), (2, 12), (3, 7), (3.5, 10 if ch.endswith('7') else 9)):
            mx.add(E.upright(E.hz(r + iv), .45 * mx.beat), mx.at(bar, b), gain=.34)
        for b in range(4):                                                           # light groove: kick, rim, shaker, woodblock
            if b in (0, 2): mx.add(E.kick(.7), mx.at(bar, b), gain=.32)
            if b in (1, 3): mx.add(E.rim(), mx.at(bar, b), pan=.1, gain=.12, send=.15)
            for o in (0, .5): mx.add(E.shaker(), mx.at(bar, b + o), pan=.4, gain=.05 if o else .035)
        if bar % 2 == 1: mx.add(E.woodblock(1150), mx.at(bar, 3.5), pan=-.3, gain=.1, send=.2)
        if bar % 4 == 3:                                                             # little bubble at the end of a phrase (onsen!)
            for k, f in enumerate((620, 780, 980)): mx.add(E.bubble(f), mx.at(bar, 3 + k / 4), pan=.3, gain=.08, send=.2)
    st = mx.render(lufs=-16.0)
    E.write(st, mx, ROOT / 'assets/audio/b/bgm.mp3')

    t = E.tt
    # ripen: green → yellow, a bright rising sparkle
    rip = mix(*[(k * .05, E.glock(E.hz(n), .2) * (.9 - k * .1)) for k, n in enumerate(['A5', 'D6', 'F#6', 'A6', 'D7'])])
    save(rip, ROOT / 'assets/audio/b/ripen.mp3', -6)
    # splash: filtered noise burst + bubbles
    n = E.noise(int(.55 * SR)); tt = t(.55)
    spl = sosfilt(E._bp(700, 5000), n) * np.exp(-tt / .12) * np.minimum(1, tt / .004)
    spl = mix((0, spl), (.06, E.bubble(520) * .5), (.14, E.bubble(700) * .4), (.22, E.bubble(880) * .3))
    save(spl, ROOT / 'assets/audio/b/splash.mp3', -6)
    # plop: yuzu into the water
    save(mix((0, E.bubble(420)), (.05, sosfilt(E._bp(900, 3500), E.noise(int(.12 * SR))) * np.exp(-t(.12) / .03) * .4)),
         ROOT / 'assets/audio/b/plop.mp3', -7)
    # flick: soft ear 'pip'
    ff = 900 * (1 + .35 * np.exp(-t(.09) / .02))
    flick = np.sin(2 * np.pi * np.cumsum(ff) / SR) * np.exp(-t(.09) / .025) * np.minimum(1, t(.09) / .002)
    save(flick, ROOT / 'assets/audio/b/flick.mp3', -12)
    # yawn: a sleepy slide down on the vibes
    yawn = mix(*[(k * .09, E.vibes(E.hz(n), .5) * (1 - k * .15)) for k, n in enumerate(['D6', 'B5', 'A5', 'F#5', 'D5'])])
    save(yawn, ROOT / 'assets/audio/b/yawn.mp3', -8)


def make_b_surprise():
    """3차 피드백 (2026-12-18): 첫 번째 터치의 코 고는 소리 대신 '살짝 놀라는' 효과음 — 부드러운 슬라이드 휘슬 올림 (뾰옹?)"""
    t = E.tt; d = .42; tt = t(d)
    rise = np.clip(tt / .2, 0, 1); rise = rise * rise * (3 - 2 * rise)               # 0.2초 동안 부드럽게 올라감
    f = 560 * 2.1 ** rise * (1 + .018 * np.sin(2 * np.pi * 7 * tt) * (tt > .2))      # 560 → 1176 Hz, 끝에 살짝 떨림
    ph = 2 * np.pi * np.cumsum(f) / SR
    env = np.minimum(1, tt / .012) * np.where(tt < .2, 1, np.exp(-(tt - .2) / .07))
    tone = (np.sin(ph) + .15 * np.sin(2 * ph)) * env
    breath = sosfilt(E._bp(1400, 5200), E.noise(len(tt))) * env * .06                  # 휘슬의 숨소리
    save(tone + breath, ROOT / 'assets/audio/b/surprise.mp3', -10)


# ════════════════════════════════════════════════════════════════════════════════════════ C · Paper Jungle
def make_c():
    mx = E.Mix(bpm=116, bars=16, swing=2 / 3, seed_n=416)
    CH = ['Fmaj7', 'Gm7', 'Am7', 'Bb6', 'Gm7', 'C7', 'Am7', 'Dm7', 'Bb6', 'C7', 'Am7', 'Dm7', 'Gm7', 'C7', 'F', 'C7']
    T = [
        [('C6', 0, .5), ('A5', .5, .5), ('F5', 1, .5), ('A5', 1.5, .5), ('C6', 2, 1), ('F6', 3, 1)],
        [('D6', 0, .5), ('Bb5', .5, .5), ('G5', 1, 1), ('Bb5', 2, .5), ('D6', 2.5, 1.5)],
        [('E6', 0, .5), ('C6', .5, .5), ('A5', 1, .5), ('C6', 1.5, .5), ('E6', 2, .5), ('G6', 2.5, 1.5)],
        [('F6', 0, 1), ('D6', 1, .5), ('Bb5', 1.5, .5), ('G5', 2, 2)],
        [('Bb5', 0, .5), ('D6', .5, .5), ('G6', 1, 1), ('F6', 2, .5), ('D6', 2.5, 1.5)],
        [('E6', 0, .5), ('G6', .5, .5), ('Bb6', 1, 1), ('G6', 2, .5), ('E6', 2.5, .5), ('C6', 3, 1)],
        [('C6', 0, .5), ('E6', .5, .5), ('A6', 1, 1), ('G6', 2, .5), ('E6', 2.5, 1.5)],
        [('F6', 0, .5), ('E6', .5, .5), ('D6', 1, .5), ('A5', 1.5, .5), ('D6', 2, 2)],
        [('D6', 0, .5), ('F6', .5, .5), ('G6', 1, .5), ('F6', 1.5, .5), ('D6', 2, 1), ('Bb5', 3, 1)],
        [('C6', 0, .5), ('E6', .5, .5), ('G6', 1, 1), ('Bb6', 2, 1), ('G6', 3, 1)],
        [('A6', 0, .5), ('G6', .5, .5), ('E6', 1, .5), ('C6', 1.5, .5), ('E6', 2, 2)],
        [('F6', 0, .5), ('E6', .5, .5), ('D6', 1, .5), ('C6', 1.5, .5), ('A5', 2, 1), ('D6', 3, 1)],
        [('G6', 0, .5), ('F6', .5, .5), ('D6', 1, .5), ('Bb5', 1.5, .5), ('D6', 2, .5), ('G6', 2.5, 1.5)],
        [('E6', 0, .5), ('G6', .5, .5), ('C7', 1, 1), ('Bb6', 2, .5), ('G6', 2.5, 1.5)],
        [('A6', 0, 1), ('F6', 1, .5), ('C6', 1.5, .5), ('F6', 2, 2)],
        [('E6', 0, .5), ('F6', .5, .5), ('G6', 1, .5), ('A6', 1.5, .5)],
    ]
    for bar in range(mx.bars):
        ch = CH[bar]; tones = TONES[ch]; B2 = bar >= 8
        for n, b, ln in T[bar]:                                                      # glockenspiel lead (+ pizz double in B half)
            mx.add(E.glock(E.hz(n)), mx.at(bar, b), pan=.18, gain=.2, send=.3)
            if B2: mx.add(E.pizz(E.hz(n, -12), .25), mx.at(bar, b), pan=-.25, gain=.12, send=.2)
        for k, b in enumerate((0, .5, 1.5, 2, 2.5, 3.5)):                            # pizzicato chord chops (paper snaps)
            for nn in tones[1:3]:
                mx.add(E.pizz(E.hz(nn + '4'), .16), mx.at(bar, b), pan=-.3, gain=.07, send=.15)
        r = root_bass(ch, 'F2')                                                      # bouncy kalimba bass
        for b, iv in ((0, 0), (.5, 12), (1.5, 7), (2, 0), (2.5, 12), (3.5, 7)):
            mx.add(E.kalimba(E.hz(r + iv + 12), .35 * mx.beat), mx.at(bar, b), gain=.26)
            mx.add(E.bass(E.hz(r + iv), .3 * mx.beat, body=.3), mx.at(bar, b), gain=.18)
        for b in range(4):
            if b in (0, 2): mx.add(E.kick(.9), mx.at(bar, b), gain=.4)
            if b in (1, 3): mx.add(E.clap(), mx.at(bar, b), pan=.05, gain=.13, send=.12)
            mx.add(E.shaker(), mx.at(bar, b + .5), pan=.4, gain=.05)
        for b, f in ((1.5, 420), (2.75, 300), (3.5, 420)):                           # bongos
            mx.add(E.bongo(f), mx.at(bar, b), pan=-.35, gain=.12, send=.1)
        if bar in (7, 15):                                                           # paper flip fill
            for k in range(4): mx.add(E.woodblock(900 + k * 150), mx.at(bar, 2 + k / 2), pan=.2, gain=.12, send=.15)
        if bar in (0, 8): mx.add(E.crash(), mx.at(bar, 0), pan=-.2, gain=.05, send=.1)
    st = mx.render(lufs=-15.5)
    E.write(st, mx, ROOT / 'assets/audio/c/bgm.mp3')

    t = E.tt
    # whoosh: a paper letter flies (band-passed noise sweeping up)
    n = E.noise(int(.42 * SR)); tt = t(.42)
    w = np.zeros_like(n)
    for k in range(6):
        seg = slice(int(k * len(n) / 6), int((k + 1) * len(n) / 6))
        w[seg] = sosfilt(E._bp(500 + 400 * k, 1200 + 700 * k), n)[seg]
    w *= np.sin(np.pi * tt / .42) ** 2
    save(w, ROOT / 'assets/audio/c/whoosh.mp3', -8)
    # pop: paper confetti burst
    pop = mix((0, E.woodblock(1300)), (.02, sosfilt(E._hp(3000), E.noise(int(.18 * SR))) * np.exp(-t(.18) / .04) * .7),
              *[(.04 + k * .03, E.glock(E.hz(nn), .1) * .35) for k, nn in enumerate(['C7', 'E7', 'G7'])])
    save(pop, ROOT / 'assets/audio/c/pop.mp3', -7)
    # flip: hammock swish (two quick sweeps)
    sw = lambda d, lo, hi: sosfilt(E._bp(lo, hi), E.noise(int(d * SR))) * np.sin(np.pi * t(d) / d) ** 2
    save(mix((0, sw(.25, 400, 2500)), (.2, sw(.3, 600, 4000) * .8)), ROOT / 'assets/audio/c/flip.mp3', -8)
    # thump: soft landing
    th = mix((0, E.surdo() * .9), (0, sosfilt(E._lp(500), E.noise(int(.2 * SR))) * np.exp(-t(.2) / .05) * .6))
    save(th, ROOT / 'assets/audio/c/thump.mp3', -5)


if __name__ == '__main__':
    if sys.argv[1:] == ['surprise']: make_b_surprise()                                 # 효과음 하나만 (배경음·다른 효과음은 그대로)
    else: make_b(); make_c(); make_b_surprise()
