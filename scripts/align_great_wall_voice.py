from __future__ import annotations

import json
import re
import unicodedata
from difflib import SequenceMatcher
from pathlib import Path

import subprocess

ROOT = Path(__file__).resolve().parents[1]
AUDIO = ROOT / "public" / "great-wall" / "voice.mp3"
OUTPUT_JSON = ROOT / "src" / "great-wall" / "timing.json"
OUTPUT_TS = ROOT / "src" / "great-wall" / "timing.ts"

LINES = [
    "चीन की ग्रेट वॉल के कुछ रेगिस्तानी हिस्सों के अंदर, सूखी टहनियों की परतें छिपी थीं।",
    "हान वंश के दौर में, पश्चिमी रेगिस्तान के कारीगर मिट्टी और बजरी को दबाकर जमाते थे।",
    "फिर बीच में सरकंडे और टैमेरिस्क की सूखी टहनियाँ बिछाते... और ऊपर से मिट्टी की एक और परत दबा देते।",
    "एक मज़दूर हँस पड़ा: झाड़ियाँ? इनसे दीवार मज़बूत होगी?",
    "शुरुआत में उसका मज़ाक सही लगा — ढीली रेत हवा में उड़ने लगी।",
    "लेकिन कारीगरों ने परत-दर-परत मिट्टी और टहनियों को साथ जमाया।",
    "देखो, जैसे जड़ें ज़मीन को थामती हैं, वैसे ये लकड़ी के गुच्छे दबाई गई मिट्टी को मज़बूत बनाने में मदद करते थे।",
    "यानी इस रेगिस्तानी दीवार का राज उसकी मोटाई में नहीं, बल्कि उसके भीतर छिपी टहनियों में था।",
]
ANCHORS = [
    ["चीन", "की"],
    ["हान", "वंश"],
    ["फिर", "बीच"],
    ["एक", "मज़दूर"],
    ["शुरुआत", "में"],
    ["लेकिन", "कारीगरों"],
    ["देखो", "जैसे"],
    ["यानी", "इस"],
]

def normalize(token: str) -> str:
    token = unicodedata.normalize("NFD", token.lower())
    token = "".join(ch for ch in token if unicodedata.category(ch) != "Mn")
    return re.sub(r"[^\w]", "", token, flags=re.UNICODE)

def similarity(a: str, b: str) -> float:
    aa, bb = normalize(a), normalize(b)
    if not aa or not bb:
        return 0.0
    return SequenceMatcher(None, aa, bb).ratio()

def weighted_fallback(duration: float) -> list[float]:
    weights = [max(1, len(line)) for line in LINES]
    total = sum(weights)
    starts = [0.0]
    elapsed = 0.0
    for weight in weights[:-1]:
        elapsed += duration * weight / total
        starts.append(elapsed)
    return starts

def main() -> None:
    if not AUDIO.exists():
        raise FileNotFoundError(f"Approved voice track missing: {AUDIO}")
    probe = subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration:stream=sample_rate",
        "-of", "json", str(AUDIO),
    ], text=True)
    probe_data = json.loads(probe)
    duration = float(probe_data["format"]["duration"])
    sample_rate = int(probe_data["streams"][0]["sample_rate"])

    starts = weighted_fallback(duration)
    transcript = ""
    word_rows = []
    alignment_method = "character-weighted fallback"
    try:
        from faster_whisper import WhisperModel

        print("Running Whisper small Hindi alignment on the approved narration...")
        model = WhisperModel("small", device="cpu", compute_type="int8", cpu_threads=4, num_workers=1)
        segments, info = model.transcribe(
            str(AUDIO),
            language="hi",
            task="transcribe",
            beam_size=5,
            word_timestamps=True,
            vad_filter=True,
            vad_parameters={"min_silence_duration_ms": 180, "speech_pad_ms": 80},
            condition_on_previous_text=False,
        )
        segments = list(segments)
        transcript_parts = []
        for segment in segments:
            transcript_parts.append(segment.text.strip())
            for word in (segment.words or []):
                word_rows.append({
                    "word": word.word.strip(),
                    "start": float(word.start),
                    "end": float(word.end),
                })
        transcript = " ".join(transcript_parts)

        if len(word_rows) >= 12:
            guesses = weighted_fallback(duration)
            aligned = [0.0]
            cursor = 0
            scores = []
            for line_index, anchor in enumerate(ANCHORS[1:], start=1):
                guess = guesses[line_index]
                lower = max(aligned[-1] + 0.45, guess - 4.5)
                upper = min(duration - 0.5, guess + 4.5)
                best = None
                for i in range(cursor, max(cursor, len(word_rows) - len(anchor) + 1)):
                    if i + len(anchor) > len(word_rows):
                        break
                    candidate = word_rows[i:i + len(anchor)]
                    if candidate[0]["start"] < lower or candidate[0]["start"] > upper:
                        continue
                    score = sum(similarity(expected, actual["word"]) for expected, actual in zip(anchor, candidate)) / len(anchor)
                    # Keep order and avoid jumping over the next expected sentence.
                    distance_penalty = abs(candidate[0]["start"] - guess) / 25.0
                    score -= distance_penalty
                    if best is None or score > best[0]:
                        best = (score, i, candidate[0]["start"])
                if best is not None and best[0] >= 0.30:
                    aligned.append(best[2])
                    cursor = best[1] + len(anchor)
                    scores.append(round(best[0], 3))
                else:
                    aligned.append(guess)
                    # Continue searching after the proportional fallback point.
                    while cursor < len(word_rows) and word_rows[cursor]["start"] < guess:
                        cursor += 1
                    scores.append(None)
            # Enforce strictly increasing starts while preserving the speech order.
            for i in range(1, len(aligned)):
                aligned[i] = max(aligned[i], aligned[i - 1] + 0.7)
            if aligned[-1] < duration - 0.2:
                starts = aligned
                alignment_method = "Whisper small word timestamps with fallback on unmatched anchors"
            print("Whisper transcript:", transcript)
            print("Anchor match scores:", scores)
    except Exception as exc:
        print(f"Whisper alignment unavailable; using weighted fallback: {type(exc).__name__}: {exc}")

    # Eleven shots: split selected narration lines at their actual speech midpoint.
    cuts_seconds = [
        0.0,
        starts[1],
        (starts[1] + starts[2]) / 2.0,
        starts[2],
        starts[3],
        starts[4],
        starts[5],
        (starts[5] + starts[6]) / 2.0,
        starts[6],
        starts[6] + 0.52 * (starts[7] - starts[6]),
        starts[7],
        45.0,
    ]
    # Keep all cuts strictly ordered and safely inside the 45-second composition.
    cuts_seconds[0] = 0.0
    cuts_seconds[-1] = 45.0
    for i in range(1, len(cuts_seconds) - 1):
        cuts_seconds[i] = max(cuts_seconds[i], cuts_seconds[i - 1] + 1.0)
        cuts_seconds[i] = min(cuts_seconds[i], 45.0 - (len(cuts_seconds) - 1 - i) * 1.0)
    cuts_frames = [int(round(value * 30)) for value in cuts_seconds]
    cuts_frames[0], cuts_frames[-1] = 0, 1350
    for i in range(1, len(cuts_frames)):
        cuts_frames[i] = max(cuts_frames[i], cuts_frames[i - 1] + 1)

    OUTPUT_JSON.write_text(json.dumps({
        "audio_duration_seconds": round(duration, 3),
        "sample_rate": sample_rate,
        "alignment_method": alignment_method,
        "transcript": transcript,
        "line_starts_seconds": [round(x, 3) for x in starts],
        "cuts_seconds": [round(x, 3) for x in cuts_seconds],
        "cuts_frames": cuts_frames,
    }, ensure_ascii=False, indent=2), encoding="utf-8")
    OUTPUT_TS.write_text(
        "// Generated from the approved voice track by scripts/align_great_wall_voice.py\n"
        + "export const CUTS = " + json.dumps(cuts_frames) + " as const;\n",
        encoding="utf-8",
    )
    print(json.dumps({
        "duration": round(duration, 3),
        "alignment_method": alignment_method,
        "line_starts_seconds": [round(x, 3) for x in starts],
        "cuts_seconds": [round(x, 3) for x in cuts_seconds],
        "cuts_frames": cuts_frames,
    }, ensure_ascii=False, indent=2))

if __name__ == "__main__":
    main()
