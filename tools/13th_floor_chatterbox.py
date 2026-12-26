#!/usr/bin/env python3
"""Generate an expressive Chatterbox performance while preserving the supplied narration verbatim.

The selected Kokoro B take is used as the speaker reference. Its isolated '13.'
line is reused verbatim because Chatterbox 0.1.7 can loop on very short one-word prompts.
"""
import argparse
import json
import re
from pathlib import Path

import numpy as np
import soundfile as sf
import torch
from scipy import signal
from chatterbox.tts import ChatterboxTTS

PROFILES = [
    (0.72, 0.10, 0.18), (0.94, 0.30, 0.34), (0.63, 0.10, 0.14), (0.60, 0.16, 0.18),
    (0.73, 0.18, 0.28), (0.88, 0.20, 0.26), (1.12, 0.56, 0.40), (0.98, 0.26, 0.20),
    (0.94, 0.16, 0.20), (0.94, 0.18, 0.28), (0.78, 0.14, 0.18), (0.69, 0.12, 0.22),
    (0.91, 0.16, 0.22), (0.86, 0.26, 0.34), (0.78, 0.24, 0.28), (1.10, 0.48, 0.48),
    (0.86, 0.10, 0.18), (0.88, 0.22, 0.26), (1.08, 0.42, 0.50), (0.98, 0.12, 0.12),
    (0.91, 0.16, 0.22), (1.00, 0.26, 0.28), (0.98, 0.22, 0.20), (0.91, 0.38, 0.28),
    (1.08, 0.18, 0.42), (1.18, 0.62, 0.58), (0.86, 0.38, 0.30), (1.10, 0.20, 0.70),
]

def spoken_text(line):
    s = line.get("say", line["text"])
    s = re.sub(r"\b12th\b", "twelfth", s, flags=re.I)
    s = re.sub(r"\b13th\b", "thirteenth", s, flags=re.I)
    s = re.sub(r"\b12\b", "twelve", s)
    s = re.sub(r"\b13\b", "thirteen", s)
    return s

def finite_audio(name, audio):
    if not np.isfinite(audio).all():
        raise RuntimeError(f"Non-finite audio samples detected in {name}")
    if audio.size < 1:
        raise RuntimeError(f"Empty audio in {name}")
    return audio

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--script", required=True)
    ap.add_argument("--reference", required=True)
    ap.add_argument("--reference-lines", required=True)
    ap.add_argument("--output", required=True)
    ap.add_argument("--timings", required=True)
    ap.add_argument("--report", required=True)
    a = ap.parse_args()

    script = json.loads(Path(a.script).read_text(encoding="utf-8"))
    lines = script["lines"]
    if len(lines) != len(PROFILES):
        raise RuntimeError(f"Expected {len(PROFILES)} lines; found {len(lines)}")
    if not Path(a.reference).is_file():
        raise FileNotFoundError(a.reference)

    ref_rows = json.loads(Path(a.reference_lines).read_text(encoding="utf-8"))["lines"]
    ref_row = next((r for r in ref_rows if r.get("i") == 6), None)
    if ref_row is None:
        raise RuntimeError("The approved B reference is missing line index 6 (13.).")
    ref_audio, ref_sr = sf.read(a.reference, dtype="float32")
    if ref_audio.ndim == 2:
        ref_audio = ref_audio.mean(axis=1)
    ra = int(round(float(ref_row["start"]) * ref_sr))
    rb = int(round(float(ref_row["end"]) * ref_sr))
    short_line = ref_audio[ra:rb].astype(np.float32)
    if ref_sr != 24000:
        short_line = signal.resample_poly(short_line, 24000, ref_sr).astype(np.float32)
    finite_audio("approved B line 13", short_line)
    # Tiny edge fades avoid a splice click while keeping the approved delivery intact.
    fade = min(int(0.008 * 24000), len(short_line) // 4)
    if fade > 0:
        short_line[:fade] *= np.linspace(0.0, 1.0, fade, dtype=np.float32)
        short_line[-fade:] *= np.linspace(1.0, 0.0, fade, dtype=np.float32)

    torch.set_num_threads(4)
    torch.set_num_interop_threads(2)
    torch.manual_seed(13013)
    np.random.seed(13013)

    print("Loading Chatterbox English model on CPU...", flush=True)
    model = ChatterboxTTS.from_pretrained(device="cpu")
    print("Preparing the selected B narrator as the speaker reference...", flush=True)
    model.prepare_conditionals(a.reference, exaggeration=0.72)
    sr = int(model.sr)

    if sr != 24000:
        short_line = signal.resample_poly(short_line, sr, 24000).astype(np.float32)

    chunks, rows = [], []
    cursor = 0.0
    for i, line in enumerate(lines):
        exag, pre, gap = PROFILES[i]
        text = spoken_text(line)
        if i == 6:
            wav = short_line.copy()
            source = "approved_B_line_splice"
            print(f"[{i+1:02d}/{len(lines)}] using approved B delivery for short line: {text}", flush=True)
        else:
            torch.manual_seed(13013 + i)
            print(f"[{i+1:02d}/{len(lines)}] emotion={exag:.2f}: {text}", flush=True)
            wav = model.generate(
                text,
                exaggeration=exag,
                cfg_weight=0.30,
                temperature=0.78,
                min_p=0.04,
                top_p=0.92,
                repetition_penalty=1.12,
            ).squeeze().detach().cpu().numpy().astype(np.float32)
            source = "chatterbox"
        finite_audio(f"line {i}: {line['text']}", wav)
        if wav.size < int(0.08 * sr):
            raise RuntimeError(f"Speech is too short at line {i}")
        pre_n = int(pre * sr)
        gap_n = int(gap * sr)
        chunks.append(np.zeros(pre_n, dtype=np.float32))
        start = cursor + pre
        end = start + len(wav) / sr
        chunks.append(wav)
        chunks.append(np.zeros(gap_n, dtype=np.float32))
        rows.append({
            "index": i, "text": line["text"], "spoken_text": text,
            "start": round(start, 3), "end": round(end, 3),
            "duration": round(len(wav) / sr, 3),
            "exaggeration": exag, "pre": pre, "gap": gap, "source": source,
        })
        cursor = end + gap

    audio = np.concatenate(chunks)
    finite_audio("combined voice before mastering", audio)
    # One global gain preserves phrase-to-phrase performance dynamics; do not hard-clip
    # every line independently.
    peak = float(np.max(np.abs(audio)))
    target_peak = 0.82
    if peak > target_peak:
        audio *= target_peak / peak
    final_peak = float(np.max(np.abs(audio)))
    finite_audio("combined voice after mastering", audio)

    Path(a.output).parent.mkdir(parents=True, exist_ok=True)
    sf.write(a.output, audio, sr, subtype="PCM_24")
    Path(a.timings).write_text(json.dumps({
        "sample_rate": sr, "duration": round(len(audio) / sr, 3), "lines": rows
    }, indent=2), encoding="utf-8")
    report = {
        "engine": "Chatterbox English 0.1.7", "device": "CPU", "license": "MIT",
        "speaker_reference": "The user's approved B narration; used to preserve narrator identity",
        "script_wording_changed": False, "line_count": len(lines),
        "duration_seconds": round(len(audio) / sr, 3), "sample_peak": round(final_peak, 4),
        "exaggeration_range": [min(x[0] for x in PROFILES), max(x[0] for x in PROFILES)],
        "cfg_weight": 0.30, "temperature": 0.78,
        "special_case": "Line 6 ('13.') reused directly from approved B because isolated Chatterbox generation looped on the one-word prompt.",
        "notes": "Sentence-by-sentence performance with variable emotional intensity and deliberate pauses. No new dialogue or story text.",
    }
    Path(a.report).write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(json.dumps(report, indent=2), flush=True)

if __name__ == "__main__":
    main()
