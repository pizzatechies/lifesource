#!/usr/bin/env python3
"""Soundtrack for the Christmas video: an instrumental arrangement of "Silent Night".

The tune (Franz Xaver Gruber, 1818) is in the public domain, and this arrangement is synthesised
from scratch here (no samples or recordings), so the video can be shared and uploaded anywhere
without copyright claims.

Usage:  python3 soundtrack.py OUT.wav
Needs only numpy. The timing constants below are mirrored in scene.js (TIMING), so the
on-screen text changes with the musical phrases; change both together.
"""
import sys
import wave

import numpy as np

SR = 48000
BPM = 84
BEAT = 60.0 / BPM            # 0.714 s
MEASURE = 3 * BEAT           # 3/4 time: 2.143 s
INTRO = 2 * MEASURE          # melody starts at 4.29 s
DURATION = 58.5              # under 60 s, so WhatsApp Status keeps it in one piece

rng = np.random.default_rng(1818)


def hz(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)


# Melody in C major, one entry per 3/4 measure: (MIDI note, length in beats).
MELODY = [
    [(67, 1.5), (69, .5), (67, 1)], [(64, 3)],                    # Si-lent night
    [(67, 1.5), (69, .5), (67, 1)], [(64, 3)],                    # Ho-ly night
    [(74, 2), (74, 1)], [(71, 3)],                                # All is calm
    [(72, 2), (72, 1)], [(67, 3)],                                # All is bright
    [(69, 2), (69, 1)], [(72, 1.5), (71, .5), (69, 1)],           # Round yon Vir-gin
    [(67, 1.5), (69, .5), (67, 1)], [(64, 3)],                    # Mo-ther and Child
    [(69, 2), (69, 1)], [(72, 1.5), (71, .5), (69, 1)],           # Ho-ly In-fant so
    [(67, 1.5), (69, .5), (67, 1)], [(64, 3)],                    # ten-der and mild
    [(74, 2), (74, 1)], [(77, 1.5), (74, .5), (71, 1)],           # Sleep in hea-ven-ly
    [(72, 3)], [(76, 3)],                                         # peace
    [(72, 1), (67, 1), (64, 1)], [(67, 1.5), (65, .5), (62, 1)],  # Sleep in hea-ven-ly
    [(60, 6)], [],                                                # peace
]

# One chord per measure (2 intro measures, the 24 melody measures, then the final chord).
CHORDS = ["C", "C"] + [
    "C", "C", "C", "C", "G7", "G7", "C", "C",
    "F", "F", "C", "C", "F", "F", "C", "C",
    "G7", "G7", "C", "C", "C", "G7", "C", "C",
] + ["C"]

PAD = {"C": [52, 55, 60, 64], "F": [53, 57, 60, 65], "G7": [50, 53, 55, 59]}
BASS = {"C": 36, "F": 41, "G7": 43}
HARP = {"C": [48, 55, 60, 64, 60, 55], "F": [41, 48, 53, 57, 53, 48], "G7": [43, 50, 55, 59, 53, 50]}

N = int(DURATION * SR)
mix = np.zeros((2, N))


def add(sig, start, pan=0.0, gain=1.0):
    """Mix a mono signal into the stereo bus at `start` seconds; pan -1 (left) .. 1 (right)."""
    i = int(round(start * SR))
    if i >= N:
        return
    sig = sig[: N - i] * gain
    a = (pan + 1) * np.pi / 4
    mix[0, i:i + len(sig)] += np.cos(a) * sig
    mix[1, i:i + len(sig)] += np.sin(a) * sig


def env_adsr(n, attack, release, total):
    """Linear attack, sustain, smooth release, over n samples; `total` = held length in seconds."""
    t = np.arange(n) / SR
    e = np.clip(t / max(attack, 1e-4), 0, 1)
    rel = np.clip((t - total) / release, 0, 1)
    return e * (0.5 + 0.5 * np.cos(np.pi * rel)) * (t < total + release)


def celesta(f, vel):
    """Music-box / celesta tone: struck, bright, decaying."""
    n = int(3.2 * SR)
    t = np.arange(n) / SR
    s = np.zeros(n)
    for ratio, amp, tau in [(1, 1.0, 1.25), (2, .16, .55), (3, .05, .3), (5.93, .045, .09)]:
        s += amp * np.sin(2 * np.pi * f * ratio * t + rng.uniform(0, 6.3)) * np.exp(-t / tau)
    s *= np.clip(t / 0.002, 0, 1)
    return s * vel


def flute(f, dur, vel):
    """Soft flute with delayed vibrato and a breath of noise."""
    n = int((dur + 0.4) * SR)
    t = np.arange(n) / SR
    vib = 1 + 0.0045 * np.sin(2 * np.pi * 4.8 * t) * np.clip((t - 0.25) / 0.4, 0, 1)
    ph = 2 * np.pi * np.cumsum(f * vib) / SR
    s = np.sin(ph) + .2 * np.sin(2 * ph) + .07 * np.sin(3 * ph) + .025 * np.sin(4 * ph)
    breath = np.convolve(rng.standard_normal(n), np.ones(24) / 24, mode="same") * 0.05
    return (s + breath) * env_adsr(n, 0.07, 0.25, dur) * vel


def pad(f, dur, vel):
    """Warm string pad: three detuned, band-limited saws with a slow swell."""
    n = int((dur + 1.4) * SR)
    t = np.arange(n) / SR
    s = np.zeros(n)
    for cents in (-7, 0, 6):
        fd = f * 2 ** (cents / 1200)
        k = 1
        while k * fd < 5000 and k <= 14:
            s += (1 / k) * np.exp(-k / 5) * np.sin(2 * np.pi * k * fd * t + rng.uniform(0, 6.3))
            k += 1
    return s / 3 * env_adsr(n, 0.9, 1.2, dur) * vel


def bass(f, dur, vel):
    n = int((dur + 0.8) * SR)
    t = np.arange(n) / SR
    s = np.sin(2 * np.pi * f * t) + .35 * np.sin(4 * np.pi * f * t) + .12 * np.sin(6 * np.pi * f * t)
    return s * env_adsr(n, 0.06, 0.6, dur) * np.exp(-t / 6) * vel


def harp(f, vel):
    """Plucked string: harmonics that die away faster the higher they are."""
    n = int(3.0 * SR)
    t = np.arange(n) / SR
    s = np.zeros(n)
    for k in range(1, 13):
        if k * f > 9000:
            break
        s += k ** -1.15 * np.sin(2 * np.pi * k * f * t + rng.uniform(0, 6.3)) * np.exp(-t * (0.9 + 0.75 * k))
    return s * np.clip(t / 0.0015, 0, 1) * vel


def chime(f, vel):
    n = int(4.0 * SR)
    t = np.arange(n) / SR
    s = np.sin(2 * np.pi * f * t) * np.exp(-t / 1.6) + .35 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / .6)
    return s * np.clip(t / 0.002, 0, 1) * vel


def jitter():
    return rng.normal(0, 0.006)


# ---- Arrangement ---------------------------------------------------------------------------
def section_level(m):
    """Overall intensity by melody measure (1-based): gentle, fuller, climax, settle."""
    if m <= 8:
        return 0.8
    if m <= 16:
        return 0.95
    if m <= 20:
        return 1.1
    return 0.85


# Melody: celesta throughout, flute joins at measure 9 and leaves for the last line.
for mi, measure in enumerate(MELODY):
    m = mi + 1
    t = INTRO + mi * MEASURE
    lvl = section_level(m)
    for note, beats in measure:
        dur = beats * BEAT
        f = hz(note)
        add(celesta(hz(note + 12), 0.30 * lvl * rng.uniform(0.9, 1.05)), t + jitter(), pan=0.18)
        if 9 <= m <= 22:
            add(flute(f, dur * 0.97, 0.22 * lvl), t, pan=-0.12)
        t += dur

# Pad, bass and harp follow the chords (repeated chords are held, not re-struck).
i = 0
while i < len(CHORDS):
    j = i
    while j + 1 < len(CHORDS) and CHORDS[j + 1] == CHORDS[i] and (j + 1 - 2) % 4 != 0:
        j += 1
    ch = CHORDS[i]
    start, dur = i * MEASURE, (j - i + 1) * MEASURE
    if i == len(CHORDS) - 1:
        dur = DURATION - start
    lvl = section_level(max(1, i - 1))
    for k, note in enumerate(PAD[ch]):
        add(pad(hz(note), dur, 0.10 * lvl), start, pan=[-0.5, -0.2, 0.2, 0.5][k])
    add(bass(hz(BASS[ch]), dur, 0.15 * lvl), start)
    i = j + 1

for mi, ch in enumerate(CHORDS[:-1]):
    lvl = section_level(max(1, mi - 1))
    for k, note in enumerate(HARP[ch]):
        add(harp(hz(note), 0.125 * lvl * rng.uniform(0.85, 1.05)), mi * MEASURE + k * BEAT / 2 + jitter(),
            pan=-0.35 + 0.14 * k)

# Final chord: a rolled harp chord and a soft chime.
end = INTRO + 24 * MEASURE
for k, note in enumerate([36, 48, 55, 60, 64, 67, 72, 76]):
    add(harp(hz(note), 0.17), end + k * 0.07, pan=-0.4 + 0.11 * k)
add(chime(hz(84), 0.08), end + 0.6, pan=0.3)

# Sparkle chimes on scene changes (the video's text cards change on these measures).
for m in (1, 3, 7, 11, 15, 17, 19, 21, 23):   # 23: the church logo appears
    t0 = INTRO + (m - 1) * MEASURE
    for k, note in enumerate([88, 91, 96]):
        add(chime(hz(note), 0.04), t0 + 0.05 + k * 0.11, pan=0.5 - 0.3 * k)
add(chime(hz(91), 0.05), 0.4, pan=0.4)
add(chime(hz(96), 0.04), 0.75, pan=-0.3)

# ---- Reverb (convolution with a synthetic hall) -------------------------------------------------
ir_len = int(3.4 * SR)
tt = np.arange(ir_len) / SR


def lowpass_noise(fc):
    spec = np.fft.rfft(rng.standard_normal(ir_len))
    freqs = np.fft.rfftfreq(ir_len, 1 / SR)
    return np.fft.irfft(spec / (1 + (freqs / fc) ** 2), ir_len)


ir = []
for _ in range(2):
    r = lowpass_noise(5000) * np.exp(-tt / 0.32) + 0.6 * lowpass_noise(1500) * np.exp(-tt / 0.6)
    r[: int(0.022 * SR)] = 0  # pre-delay
    ir.append(r / np.sqrt(np.sum(r ** 2)))

nfft = 1 << int(np.ceil(np.log2(N + ir_len)))
wet = np.stack([
    np.fft.irfft(np.fft.rfft(mix[c], nfft) * np.fft.rfft(ir[c], nfft), nfft)[:N] for c in range(2)
])
out = 0.78 * mix + 0.42 * wet

# ---- Master ---------------------------------------------------------------------------------
fade_in = np.clip(np.arange(N) / (0.25 * SR), 0, 1)
fade_out = np.clip((DURATION - np.arange(N) / SR) / 2.8, 0, 1) ** 1.5
out *= fade_in * fade_out
out *= 10 ** (-1 / 20) / np.max(np.abs(out))  # loudness is normalised when the video is encoded

pcm = (out.T * 32767).astype("<i2")
with wave.open(sys.argv[1] if len(sys.argv) > 1 else "soundtrack.wav", "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print(f"wrote {DURATION:.1f} s; melody starts at {INTRO:.3f} s, measure = {MEASURE:.4f} s")
