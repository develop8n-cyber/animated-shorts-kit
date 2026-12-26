#!/usr/bin/env python3
"""Original procedural horror ambience and Foley aligned to measured narration timings."""
import argparse
import json
from pathlib import Path

import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 48000
RNG = np.random.default_rng(1313)


def require_finite(label, values):
    values = np.asarray(values)
    bad = np.argwhere(~np.isfinite(values))
    if bad.size:
        raise RuntimeError(f"Non-finite samples in {label}; first bad index={bad[0].tolist()}")
    return values


def peak_of(label, values):
    values = require_finite(label, values)
    if values.size == 0:
        return 0.0
    peak = float(np.max(np.abs(values)))
    if not np.isfinite(peak):
        raise RuntimeError(f"Non-finite peak for {label}")
    return peak


def read_voice(path):
    source_sr, raw = wavfile.read(path)
    if raw.ndim == 2:
        raw = raw.mean(axis=1)
    if np.issubdtype(raw.dtype, np.integer):
        info = np.iinfo(raw.dtype)
        x = raw.astype(np.float32) / float(max(abs(info.min), info.max))
    else:
        x = raw.astype(np.float32)
    require_finite("input narration", x)
    if source_sr != SR:
        x = signal.resample_poly(x, SR, source_sr).astype(np.float32)
    return require_finite("resampled narration", x)


def rms(x):
    x = require_finite("RMS input", x)
    return float(np.sqrt(np.mean(np.square(x, dtype=np.float64)) + 1e-12))


def dbamp(db):
    return 10.0 ** (db / 20.0)


def envelope(n, attack=0.02, release=0.12):
    e = np.ones(n, dtype=np.float32)
    a, r = min(n, int(attack * SR)), min(n, int(release * SR))
    if a:
        e[:a] = np.linspace(0, 1, a, endpoint=False)
    if r:
        e[-r:] *= np.linspace(1, 0, r, endpoint=False)
    return e


def filtered_noise(dur, lo, hi):
    n = max(1, int(dur * SR))
    noise = RNG.standard_normal(n).astype(np.float32)
    sos = signal.butter(3, [lo, hi], btype="bandpass", fs=SR, output="sos")
    return require_finite("filtered noise", signal.sosfilt(sos, noise).astype(np.float32))


def tone(freq, dur, decay=4.0, harmonics=(1.0, 0.18)):
    n = max(1, int(dur * SR))
    t = np.arange(n, dtype=np.float32) / SR
    phase = 2 * np.pi * freq * t
    audio = np.zeros(n, dtype=np.float32)
    for i, amp in enumerate(harmonics, 1):
        audio += amp * np.sin(phase * i + i * 0.11)
    return require_finite("tone", audio * np.exp(-decay * t).astype(np.float32))


def button_beep():
    a, b = tone(690, 0.11, 5.5), tone(920, 0.16, 6.5)
    out = np.zeros(int(0.34 * SR), dtype=np.float32)
    out[:len(a)] += a
    offset = int(0.13 * SR)
    out[offset:offset + len(b)] += b
    return require_finite("button beep", out)


def lift_chime():
    a = tone(740, 0.42, 2.8, (1.0, 0.28, 0.08))
    b = tone(988, 0.54, 3.6, (0.7, 0.16))
    out = np.zeros(max(len(a), len(b)), dtype=np.float32)
    out[:len(a)] += a
    out[:len(b)] += b
    return require_finite("lift chime", out)


def door_slide(dur=1.25, opening=True):
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    noise = filtered_noise(dur, 180, 1900)
    slope = 17 if opening else -17
    motor = np.sin(2 * np.pi * np.cumsum(88 + slope * t / dur) / SR)
    audio = (noise * 0.60 + motor.astype(np.float32) * 0.17) * envelope(n, 0.12, 0.18)
    thud = tone(62, 0.25, 12, (1.0, 0.35))
    end = int(0.84 * n)
    if end + len(thud) <= n:
        audio[end:end + len(thud)] += thud * 0.36
    return require_finite("door slide", audio.astype(np.float32))


def elevator_motor(dur, rising=True):
    n = max(1, int(dur * SR))
    t = np.arange(n, dtype=np.float32) / SR
    start_f, end_f = (43.0, 61.0) if rising else (61.0, 42.0)
    f = np.linspace(start_f, end_f, n)
    phase = 2 * np.pi * np.cumsum(f) / SR
    hum = np.sin(phase) + 0.34 * np.sin(2 * phase) + 0.11 * np.sin(3 * phase)
    rattle = filtered_noise(dur, 90, 420)
    pulse = 0.78 + 0.22 * np.sin(2 * np.pi * 2.7 * t)
    audio = (hum * 0.7 + rattle * 0.12) * pulse * envelope(n, 0.55, 0.65)
    return require_finite("elevator motor", audio.astype(np.float32))


def footstep():
    dur = 0.31
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    thump = tone(72, dur, 17, (1.0, 0.3, 0.12))
    grit = filtered_noise(dur, 110, 900)
    return require_finite("footstep", (thump * 0.72 + grit * np.exp(-t * 18) * 0.12).astype(np.float32))


def creak(dur=0.75):
    n = int(dur * SR)
    noise = filtered_noise(dur, 240, 1500)
    freq = np.linspace(280, 520, n)
    phase = 2 * np.pi * np.cumsum(freq) / SR
    squeal = np.sin(phase) + 0.2 * np.sin(phase * 2.02)
    return require_finite("door creak", ((noise * 0.2 + squeal * 0.12) * envelope(n, 0.08, 0.22)).astype(np.float32))


def phone_static(dur=1.1):
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    noise = filtered_noise(dur, 350, 3500)
    gate = (0.25 + 0.75 * (np.sin(2 * np.pi * 8 * t) > 0)).astype(np.float32)
    ring = np.sin(2 * np.pi * 440 * t) + np.sin(2 * np.pi * 480 * t)
    return require_finite("phone static", (noise * gate * envelope(n, 0.03, 0.22) * 0.36 + ring * np.exp(-t * 1.6) * 0.06).astype(np.float32))


def whoosh(dur=0.42):
    n = int(dur * SR)
    t = np.linspace(0.0, 1.0, n, dtype=np.float64)
    # The sine can be a tiny negative number at the final float32 sample.
    # Clamp before the fractional power so the envelope never creates NaN.
    curve = np.clip(np.sin(np.pi * t), 0.0, 1.0)
    shape = np.power(curve, 1.5).astype(np.float32)
    audio = filtered_noise(dur, 180, 2400) * shape
    return require_finite("transition whoosh", audio.astype(np.float32))


def low_hit():
    dur = 0.9
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    freq = np.linspace(64, 38, n)
    phase = 2 * np.pi * np.cumsum(freq) / SR
    sub = (np.sin(phase) + 0.28 * np.sin(phase * 2.01)) * np.exp(-t * 4.3)
    click = filtered_noise(0.12, 800, 5200)
    sub[:len(click)] += click * np.linspace(0.22, 0, len(click))
    return require_finite("low impact", sub.astype(np.float32))


def roomtone(dur):
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    noise = filtered_noise(dur, 45, 520)
    hum = 0.4 * np.sin(2 * np.pi * 58 * t) + 0.13 * np.sin(2 * np.pi * 116 * t)
    return require_finite("room tone", (noise * 0.16 + hum.astype(np.float32) * 0.09).astype(np.float32))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--voice", required=True)
    ap.add_argument("--timings", required=True)
    ap.add_argument("--mix", required=True)
    ap.add_argument("--sfx", required=True)
    ap.add_argument("--report", required=True)
    args = ap.parse_args()

    voice = read_voice(args.voice)
    meta = json.loads(Path(args.timings).read_text(encoding="utf-8"))
    by = {row["index"]: row for row in meta["lines"]}
    if len(by) != 28 or any(not np.isfinite(float(row[k])) for row in by.values() for k in ("start", "end", "duration")):
        raise RuntimeError("Narration timing file must contain 28 finite line records.")
    if by[6]["duration"] > 2.5:
        raise RuntimeError(f"Short '13.' line is too long ({by[6]['duration']} s); refusing to build a mistimed SFX mix.")

    duration = max(len(voice) / SR, float(meta["duration"])) + 1.0
    n = int(duration * SR)
    voice = np.pad(voice, (0, max(0, n - len(voice))))[:n]
    voice_rms = rms(voice)

    music = np.zeros(n, dtype=np.float32)
    fx = np.zeros(n, dtype=np.float32)
    t = np.arange(n, dtype=np.float32) / SR
    lfo = 0.72 + 0.18 * np.sin(2 * np.pi * 0.075 * t) + 0.10 * np.sin(2 * np.pi * 0.11 * t + 0.8)
    drone = (
        0.45 * np.sin(2 * np.pi * 55 * t)
        + 0.19 * np.sin(2 * np.pi * 82.41 * t + 0.2)
        + 0.12 * np.sin(2 * np.pi * 110 * t + 0.7)
        + 0.075 * np.sin(2 * np.pi * 164.81 * t + 0.3)
        + 0.06 * np.sin(2 * np.pi * 174.61 * t)
    ) * lfo
    drone += filtered_noise(duration, 120, 900) * 0.045
    drone = signal.sosfilt(signal.butter(2, 1100, fs=SR, output="sos"), drone).astype(np.float32)
    require_finite("music drone", drone)
    if voice_rms > 1e-6:
        drone *= (voice_rms * dbamp(-15)) / (rms(drone) + 1e-9)

    reveal = by[25]["start"]
    music[:] = drone
    cut = max(0, int((reveal - 0.32) * SR))
    fade_n = int(0.35 * SR)
    stop = min(n, cut + fade_n)
    if stop > cut:
        music[cut:stop] *= np.linspace(1, 0, stop - cut, dtype=np.float32)
    music[stop:] *= 0.12

    room = roomtone(duration)
    if voice_rms > 1e-6:
        room *= (voice_rms * dbamp(-29)) / (rms(room) + 1e-9)
    room_gate = np.zeros(n, dtype=np.float32)

    def gate(start, end, fade=0.6):
        a, b = max(0, int(start * SR)), min(n, int(end * SR))
        if b <= a:
            return
        k = min(int(fade * SR), (b - a) // 2)
        room_gate[a:b] = 1
        if k:
            room_gate[a:a + k] *= np.linspace(0, 1, k, endpoint=False)
            room_gate[b - k:b] *= np.linspace(1, 0, k, endpoint=False)

    gate(by[2]["start"], by[10]["end"] + 0.4)
    gate(by[10]["start"], by[16]["end"] + 0.3)
    gate(by[19]["start"], by[27]["end"] + 0.5)
    music += room * room_gate
    require_finite("music and room tone", music)

    events = []

    def place(audio, at, label, peak_db=-20.0):
        at = float(at)
        if not np.isfinite(at):
            raise RuntimeError(f"Non-finite event time for {label}: {at}")
        start = int(max(0.0, at) * SR)
        if start >= n:
            return
        audio = np.asarray(audio, dtype=np.float32)
        require_finite(f"SFX source '{label}'", audio)
        length = min(len(audio), n - start)
        if length <= 0:
            return
        audio = audio[:length]
        src_peak = peak_of(f"SFX source '{label}'", audio)
        if src_peak <= 1e-12:
            raise RuntimeError(f"Silent/invalid generated SFX source: {label}")
        audio = audio * (dbamp(peak_db) / src_peak)
        require_finite(f"scaled SFX '{label}'", audio)
        fx[start:start + length] += audio
        require_finite(f"accumulated SFX after '{label}'", fx)
        events.append({
            "time": round(at, 3),
            "cue": label,
            "target_peak_dbfs": peak_db,
            "duration": round(length / SR, 3),
        })

    place(door_slide(1.15, False), by[2]["start"] + 0.10, "Elevator doors close", -18)
    place(button_beep(), by[4]["start"] + 0.18, "Button 12 press", -20)
    place(elevator_motor(max(0.6, by[8]["end"] - by[5]["start"]), True), by[5]["start"], "Elevator ascent motor", -23)
    place(lift_chime(), by[6]["start"] + 0.12, "Unrequested 13 indicator tone", -17)
    place(low_hit(), by[7]["start"] + 0.05, "Uneasy realization pulse", -21)
    place(low_hit(), by[8]["start"] + 0.02, "Elevator braking thud", -15)
    place(door_slide(1.35, True), by[9]["start"] + 0.03, "Doors open to corridor", -18)

    for idx, offset in [(11, 0.16), (11, 0.72), (12, 0.28), (13, 0.62), (14, 0.22)]:
        place(footstep(), by[idx]["start"] + offset, "Footstep on corridor carpet", -24)
    place(creak(0.95), by[13]["start"] + 0.7, "Distant apartment door creak", -22)
    place(whoosh(0.48), by[15]["start"] - 0.10, "Hollow reveal air movement", -26)

    place(phone_static(1.15), by[16]["start"] + 0.05, "Phone connection and line static", -22)
    place(tone(420, 0.32, 4.0, (1.0, 0.2)), by[17]["start"] + 0.08, "Faint call-line tone", -28)
    place(low_hit(), by[18]["start"] + 0.08, "Twelve-floor contradiction impact", -16)

    for offset in (0.08, 0.39, 0.70):
        place(footstep(), by[19]["start"] + offset, "Running footsteps", -21)
    place(button_beep(), by[19]["end"] - 0.34, "Ground button press", -19)
    place(door_slide(1.25, True), by[20]["start"] + 0.04, "Lift doors open again", -18)
    for offset in (0.12, 0.64, 1.08):
        place(footstep(), by[21]["start"] + offset, "Footstep in repeated corridor", -24)
    place(whoosh(0.55), by[22]["start"] - 0.05, "180-degree turn air movement", -23)
    place(creak(0.82), by[23]["start"] + 0.10, "Door immediately behind resident", -21)
    place(elevator_motor(max(0.8, by[24]["end"] - by[24]["start"]), False), by[24]["start"], "Elevator revealed inside apartment", -21)
    place(button_beep(), by[24]["start"] + (by[24]["end"] - by[24]["start"]) * 0.78, "Double presses 13 button", -17)
    place(low_hit(), by[25]["start"] + 0.04, "Identity reveal sub impact", -11)
    place(whoosh(0.65), by[25]["start"] - 0.16, "Final reveal air movement", -24)

    def add_echo(index, delay1, delay2, peak1=-22, peak2=-25):
        row = by[index]
        start = max(0, int(row["start"] * SR))
        end = min(n, int(row["end"] * SR))
        if end <= start:
            return
        source = signal.sosfilt(
            signal.butter(2, 1900, btype="lowpass", fs=SR, output="sos"),
            voice[start:end],
        ).astype(np.float32)
        place(source, row["end"] + delay1, "Filtered echo of existing narration", peak1)
        place(source, row["end"] + delay2, "Second filtered echo of existing narration", peak2)

    add_echo(15, 0.20, 0.39, -22, -25)
    add_echo(25, 0.24, 0.48, -23, -27)

    for idx in (1, 5, 9, 13, 19, 22, 24):
        place(whoosh(0.32), max(0, by[idx]["start"] - 0.09), "Transition swish", -29)

    final_end = by[27]["end"]
    fade_start = min(n, max(0, int(final_end * SR)))
    tail = min(int(0.45 * SR), n - fade_start)
    if tail:
        music[fade_start:fade_start + tail] *= np.linspace(1, 0, tail, dtype=np.float32)
        fx[fade_start:fade_start + tail] *= np.linspace(1, 0, tail, dtype=np.float32)

    require_finite("final music stem", music)
    require_finite("final effects stem", fx)
    mix = voice + music + fx
    require_finite("unlimited full mix", mix)

    raw_mix_peak = peak_of("unlimited full mix", mix)
    sfx_peak = peak_of("effects stem", fx)
    # Keep the floating-point mix safely below clipping; the workflow then
    # performs the final EBU R128 / true-peak mastering pass.
    target_mix_peak = 0.82
    if raw_mix_peak > target_mix_peak:
        mix *= target_mix_peak / raw_mix_peak
    final_mix_peak = peak_of("limited full mix", mix)
    final_sfx_peak = peak_of("effects stem", fx)

    Path(args.mix).parent.mkdir(parents=True, exist_ok=True)
    wavfile.write(args.mix, SR, mix.astype(np.float32))
    wavfile.write(args.sfx, SR, fx.astype(np.float32))

    report = {
        "duration_seconds": round(len(mix) / SR, 3),
        "music_bed": "Original synthesized minor-key drone with a deliberate duck before the identity reveal",
        "ambience": "Original electrical room tone and elevator/corridor ambience",
        "sfx_events": events,
        "sfx_event_count": len(events),
        "raw_mix_sample_peak": round(raw_mix_peak, 6),
        "final_mix_sample_peak": round(final_mix_peak, 6),
        "sfx_sample_peak": round(final_sfx_peak, 6),
        "all_audio_samples_finite": True,
        "third_party_samples_used": False,
        "script_words_added": False,
        "notes": "Procedural original sound design. No third-party samples; effects are synchronized to the measured source narration.",
    }
    Path(args.report).write_text(json.dumps(report, indent=2, allow_nan=False), encoding="utf-8")
    print(json.dumps(report, indent=2, allow_nan=False), flush=True)


if __name__ == "__main__":
    main()
