from __future__ import annotations

import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
import torch
from huggingface_hub import snapshot_download

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "mithi-output"
MODEL_DIR = ROOT / ".cache" / "mithi-v2-flash"
OUT.mkdir(parents=True, exist_ok=True)
MODEL_DIR.parent.mkdir(parents=True, exist_ok=True)

# Mostly Hindi spoken naturally, while retaining the technical terms central to the story.
# The Hindi model receives Devanagari so it does not switch to an English phoneme path mid-word.
TEXT = """चीन की Great Wall के कुछ रेगिस्तानी हिस्सों के अंदर, सूखी टहनियों की परतें छिपी थीं।
हान वंश के दौर में, पश्चिमी रेगिस्तान के कारीगर मिट्टी और बजरी को दबाकर जमाते थे।
फिर बीच में सरकंडे और टैमेरिस्क की सूखी टहनियाँ बिछाते... और ऊपर से मिट्टी की एक और परत दबा देते।
एक मज़दूर हँस पड़ा: “झाड़ियाँ? इनसे दीवार मज़बूत होगी?”
शुरुआत में उसका मज़ाक सही लगा — ढीली रेत हवा में उड़ने लगी।
लेकिन कारीगरों ने परत-दर-परत मिट्टी और टहनियों को साथ जमाया।
देखो, जैसे जड़ें ज़मीन को थामती हैं, वैसे ये लकड़ी के गुच्छे दबाई गई मिट्टी को मज़बूत बनाने में मदद करते थे।
यानी इस रेगिस्तानी दीवार का राज उसकी मोटाई में नहीं... बल्कि उसके भीतर छिपी टहनियों में था।"""

def main() -> None:
    torch.set_num_threads(4)
    model_path = snapshot_download(
        repo_id="Oomni/mithi-v2-flash",
        local_dir=str(MODEL_DIR),
    )
    sys.path.insert(0, model_path)

    from run import Mithi

    print("Loading Mithi v2 Flash on CPU...")
    tts = Mithi(device="cpu")
    print("Generating Hindi narration with male voice: Siddhant")
    audio = tts.synthesize(TEXT, lang="hi", voice="siddhant")
    wav_path = OUT / "great-wall-voiceover-raw.wav"
    tts.save(audio, str(wav_path))

    data, sample_rate = sf.read(wav_path)
    duration = len(data) / sample_rate
    if duration < 20 or duration > 90:
        raise RuntimeError(f"Unexpected narration length: {duration:.2f} seconds")
    if not np.isfinite(data).all():
        raise RuntimeError("Generated audio contains NaN or infinite samples")
    peak = float(np.max(np.abs(data)))
    rms = float(np.sqrt(np.mean(np.square(data))))
    report = {
        "model": "Oomni/mithi-v2-flash",
        "voice": "siddhant (male)",
        "language": "Hindi (Devanagari script)",
        "sample_rate": sample_rate,
        "channels": 1 if data.ndim == 1 else int(data.shape[1]),
        "duration_seconds": round(duration, 3),
        "peak": round(peak, 6),
        "rms": round(rms, 6),
        "text_characters": len(TEXT),
        "text": TEXT,
    }
    (OUT / "audio-report.json").write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps(report, ensure_ascii=False, indent=2))

if __name__ == "__main__":
    main()
