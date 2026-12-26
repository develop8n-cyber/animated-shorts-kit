#!/usr/bin/env python3
"""Build a stereo horror soundscape around the supplied performed narration."""
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly

ROOT = Path(__file__).resolve().parents[1]
VOICE = ROOT / "public/06_13th_floor/voice.ogg"
OUT = ROOT / "public/06_13th_floor/audio_master.wav"
SR = 48000
DURATION = 56.8
N = int(SR * DURATION)
rng = np.random.default_rng(13013)

def filt(x, low=None, high=None, order=3):
    if low and high:
        sos = butter(order, [low, high], btype="bandpass", fs=SR, output="sos")
    elif low:
        sos = butter(order, low, btype="highpass", fs=SR, output="sos")
    elif high:
        sos = butter(order, high, btype="lowpass", fs=SR, output="sos")
    else:
        return x
    return sosfilt(sos, x)

def add(buf, src, at, gain=1.0, pan=0.0):
    i = max(0, int(at * SR))
    if i >= len(buf):
        return
    src = np.asarray(src, dtype=np.float32)
    end = min(len(buf), i + len(src))
    if end <= i:
        return
    src = src[:end-i] * gain
    # Equal-power stereo placement; pan -1 left, +1 right.
    left = np.sqrt((1.0 - pan) / 2.0) * 1.41421356
    right = np.sqrt((1.0 + pan) / 2.0) * 1.41421356
    buf[i:end, 0] += src * left
    buf[i:end, 1] += src * right

def env_noise(seconds, low, high, gain, shape="swell"):
    n = max(1, int(seconds * SR))
    x = filt(rng.normal(0, 1, n).astype(np.float32), low, high)
    t = np.linspace(0, 1, n, endpoint=False, dtype=np.float32)
    if shape == "swell":
        e = np.sin(np.pi * t) ** 1.4
    elif shape == "hit":
        e = np.exp(-t * 12)
    else:
        e = np.minimum(1, t * 14) * np.exp(-t * 3)
    return x * e.astype(np.float32) * gain

def tone(seconds, freqs, gain, decay=5.0, glide=None):
    n = max(1, int(seconds * SR))
    t = np.arange(n, dtype=np.float32) / SR
    out = np.zeros(n, dtype=np.float32)
    for j, f in enumerate(freqs):
        if glide and j == 0:
            phase = 2*np.pi*(glide[0]*t + 0.5*(glide[1]-glide[0])*t*t/seconds)
        else:
            phase = 2*np.pi*f*t
        out += np.sin(phase).astype(np.float32) / len(freqs)
    return out * np.exp(-decay*t).astype(np.float32) * gain

# Voice: preserve the performed take, clear low rumble, and apply only gentle peak control.
voice, rate = sf.read(VOICE, dtype="float32")
if voice.ndim > 1:
    voice = voice.mean(axis=1)
if rate != SR:
    from math import gcd
    g = gcd(SR, rate)
    voice = resample_poly(voice, SR//g, rate//g).astype(np.float32)
voice = filt(voice, low=75)
voice = np.tanh(voice * 1.22).astype(np.float32)
voice /= max(0.01, float(np.max(np.abs(voice))))
voice *= 0.76
mix = np.zeros((N, 2), dtype=np.float32)
add(mix, voice[:N], 0, 1.0, 0.0)

# A restrained, continuously moving sub-drone.
t = np.arange(N, dtype=np.float32) / SR
fade = np.minimum(1.0, t/2.5) * np.minimum(1.0, (DURATION-t)/1.8)
drone = (np.sin(2*np.pi*43.7*t) + 0.46*np.sin(2*np.pi*51.9*t + 0.4)
         + 0.22*np.sin(2*np.pi*(61.2 + 0.7*np.sin(t*0.18))*t))
drone = (drone * fade * 0.012).astype(np.float32)
add(mix, drone, 0, 1.0, 0.0)

# Elevator doors: soft mechanical slides with a short latch at each end.
for when, pan in [(5.25, -0.12), (29.08, 0.12)]:
    add(mix, env_noise(1.15, 180, 2400, 0.11), when, 1.0, pan)
    add(mix, tone(0.17, [92, 147], 0.10, 22), when+0.92, 1.0, pan)

# Floor-button clicks and the impossible 13th-floor indicator.
for when, f in [(6.45, 740), (13.10, 920)]:
    add(mix, env_noise(0.075, 700, 5600, 0.13, "hit"), when, 1.0, 0.15)
    add(mix, tone(0.16, [f, f*1.51], 0.10, 18), when+0.02, 1.0, 0.15)

# Lift motor movement: low mechanical rumble beneath the climb.
motor_n = int(20.5 * SR)
mt = np.arange(motor_n, dtype=np.float32) / SR
motor = filt(rng.normal(0, 1, motor_n).astype(np.float32), high=125)
motor_env = np.minimum(1, mt/1.4) * np.minimum(1, (20.5-mt)/2.5)
motor += 0.55*np.sin(2*np.pi*54*mt).astype(np.float32)
add(mix, motor * motor_env * 0.035, 7.3, 1.0, -0.05)

# Building creaks and the arrival bell.
for when, pan in [(19.8, 0.24), (38.95, -0.22)]:
    add(mix, env_noise(0.95, 160, 1900, 0.10), when, 1.0, pan)
    add(mix, tone(0.7, [330, 337], 0.045, 2.8, (380, 175)), when, 1.0, pan)
add(mix, tone(1.05, [660, 880, 1320], 0.13, 3.7), 28.52, 1.0, 0.0)

# Six measured hallway footsteps with a little carpet detail.
for j in range(6):
    when = 31.65 + j*0.63
    add(mix, tone(0.19, [58, 83], 0.18, 20), when, 1.0, (-0.25 if j%2==0 else 0.25))
    add(mix, env_noise(0.13, 90, 500, 0.10, "hit"), when+0.015, 1.0, (-0.25 if j%2==0 else 0.25))

# Phone-line static/dropout and two separated identity stings.
add(mix, env_noise(0.78, 1200, 9000, 0.10), 40.55, 1.0, 0.18)
for when, strength in [(43.72, 1.0), (49.62, 1.15)]:
    add(mix, tone(1.55, [48, 72, 109], 0.22*strength, 2.5), when, 1.0, 0.0)
    add(mix, tone(0.95, [740, 988], 0.075*strength, 3.8, (1250, 390)), when+0.04, 1.0, 0.0)
    add(mix, env_noise(0.62, 260, 4200, 0.09*strength), when+0.1, 1.0, 0.0)

# Final gentle limiter; keep dialogue present and avoid digital clipping.
peak = float(np.max(np.abs(mix)))
if peak > 0.96:
    mix *= 0.96/peak
OUT.parent.mkdir(parents=True, exist_ok=True)
sf.write(OUT, mix, SR, subtype="PCM_16")
print(f"audio_mix={OUT} duration={len(mix)/SR:.3f}s peak={float(np.max(np.abs(mix))):.3f}")
