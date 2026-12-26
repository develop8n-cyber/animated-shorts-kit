#!/usr/bin/env python3
"""Generate an expressive Chatterbox performance. The supplied narration is not rewritten."""
import argparse, json, re
from pathlib import Path
import numpy as np
import soundfile as sf
import torch
from chatterbox.tts import ChatterboxTTS

# Emotional contour: quiet unease -> discovery -> dread -> panic -> final sting.
PROFILES = [
    (0.72, 0.10, 0.18), (0.94, 0.30, 0.34), (0.63, 0.10, 0.14), (0.60, 0.16, 0.18),
    (0.73, 0.18, 0.28), (0.88, 0.20, 0.26), (1.12, 0.56, 0.40), (0.98, 0.26, 0.20),
    (0.94, 0.16, 0.20), (0.94, 0.18, 0.28), (0.78, 0.14, 0.18), (0.69, 0.12, 0.22),
    (0.91, 0.16, 0.22), (0.86, 0.26, 0.34), (0.78, 0.24, 0.28), (1.10, 0.48, 0.48),
    (0.86, 0.10, 0.18), (0.88, 0.22, 0.26), (1.08, 0.42, 0.50), (0.98, 0.12, 0.12),
    (0.91, 0.16, 0.22), (1.00, 0.26, 0.28), (0.98, 0.22, 0.20), (0.91, 0.38, 0.28),
    (1.08, 0.18, 0.42), (1.18, 0.62, 0.58), (0.86, 0.38, 0.30), (1.10, 0.20, 0.70),
]
# Deliberate silence before and after important reveals; values are seconds.
def spoken_text(line):
    s = line.get("say", line["text"])
    s = re.sub(r"\b12th\b", "twelfth", s, flags=re.I)
    s = re.sub(r"\b13th\b", "thirteenth", s, flags=re.I)
    s = re.sub(r"\b12\b", "twelve", s)
    s = re.sub(r"\b13\b", "thirteen", s)
    return s

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--script", required=True)
    ap.add_argument("--reference", required=True)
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

    torch.set_num_threads(4)
    torch.set_num_interop_threads(2)
    torch.manual_seed(13013)
    np.random.seed(13013)

    print("Loading Chatterbox English model on CPU...", flush=True)
    model = ChatterboxTTS.from_pretrained(device="cpu")
    print("Preparing the selected B narrator as the speaker reference...", flush=True)
    model.prepare_conditionals(a.reference, exaggeration=0.72)
    sr = int(model.sr)

    chunks, rows = [], []
    cursor = 0.0
    for i, line in enumerate(lines):
        exag, pre, gap = PROFILES[i]
        text = spoken_text(line)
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
        if not np.isfinite(wav).all() or wav.size < int(0.08 * sr):
            raise RuntimeError(f"Invalid or empty speech at line {i}")
        wav = np.clip(wav, -0.98, 0.98)
        chunks.append(np.zeros(int(pre * sr), dtype=np.float32))
        start = cursor + pre
        end = start + len(wav) / sr
        chunks.append(wav)
        chunks.append(np.zeros(int(gap * sr), dtype=np.float32))
        rows.append({
            "index": i, "text": line["text"], "spoken_text": text,
            "start": round(start, 3), "end": round(end, 3),
            "duration": round(len(wav) / sr, 3),
            "exaggeration": exag, "pre": pre, "gap": gap,
        })
        cursor = end + gap

    audio = np.concatenate(chunks)
    peak = float(np.max(np.abs(audio)) + 1e-9)
    if peak > 0.99:
        audio *= 0.98 / peak
    Path(a.output).parent.mkdir(parents=True, exist_ok=True)
    sf.write(a.output, audio, sr, subtype="PCM_24")
    Path(a.timings).write_text(json.dumps({
        "sample_rate": sr, "duration": round(len(audio) / sr, 3), "lines": rows
    }, indent=2), encoding="utf-8")
    report = {
        "engine": "Chatterbox English 0.1.7", "device": "CPU", "license": "MIT",
        "speaker_reference": "The user's approved B narration; used only to preserve narrator identity",
        "script_wording_changed": False, "line_count": len(lines),
        "duration_seconds": round(len(audio) / sr, 3), "peak": round(peak, 4),
        "exaggeration_range": [min(x[0] for x in PROFILES), max(x[0] for x in PROFILES)],
        "cfg_weight": 0.30, "temperature": 0.78,
        "notes": "Sentence-by-sentence performance with variable emotional intensity and deliberate pauses. No new dialogue or story text.",
    }
    Path(a.report).write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(json.dumps(report, indent=2), flush=True)

if __name__ == "__main__":
    main()
