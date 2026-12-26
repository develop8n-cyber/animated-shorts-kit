import json
import math
import os
import struct
import subprocess
import wave

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUBLIC = os.path.join(ROOT, "public", "great-wall")
os.makedirs(PUBLIC, exist_ok=True)
with open(os.path.join(ROOT, "src", "great-wall", "script.json"), encoding="utf-8") as f:
    script = json.load(f)

voice_parts = []
for line in script["lines"]:
    target = os.path.join(PUBLIC, "line-%02d.wav" % line["id"])
    delivery = line["delivery"]
    speed = int(round(172 * delivery["pace"]))
    pitch = int(delivery["pitch"])
    subprocess.run([
        "espeak-ng", "-v", "hi", "-s", str(speed), "-p", str(pitch),
        "-a", "175", "-w", target, line["spoken"]
    ], check=True)
    voice_parts.append(target)

combined = os.path.join(PUBLIC, "voice.wav")
rate = 22050
silence = b"\x00\x00" * int(rate * 0.18)
with wave.open(combined, "wb") as out:
    out.setnchannels(1)
    out.setsampwidth(2)
    out.setframerate(rate)
    for i, path in enumerate(voice_parts):
        with wave.open(path, "rb") as src:
            if src.getframerate() != rate or src.getnchannels() != 1 or src.getsampwidth() != 2:
                raise RuntimeError("Unexpected eSpeak WAV format: " + path)
            out.writeframes(src.readframes(src.getnframes()))
        if i != len(voice_parts) - 1:
            out.writeframes(silence)

subprocess.run([
    "ffmpeg", "-y", "-i", combined, "-af", "loudnorm=I=-16:TP=-1.5:LRA=7",
    "-codec:a", "libmp3lame", "-b:a", "160k",
    os.path.join(PUBLIC, "voice.mp3")
], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

# Original, quiet ambient pad: synthesized locally; no music file download.
sample_rate = 44100
duration = 45.6
frames = int(sample_rate * duration)
music_path = os.path.join(PUBLIC, "music.wav")
with wave.open(music_path, "wb") as out:
    out.setnchannels(2)
    out.setsampwidth(2)
    out.setframerate(sample_rate)
    for start in range(0, frames, 8192):
        block = bytearray()
        end = min(frames, start + 8192)
        for n in range(start, end):
            t = n / sample_rate
            fade_in = min(1.0, t / 2.8)
            fade_out = min(1.0, max(0.0, (duration - t) / 2.5))
            pulse = 0.76 + 0.24 * math.sin(2 * math.pi * 0.07 * t)
            tone = (
                0.42 * math.sin(2 * math.pi * 110.0 * t) +
                0.26 * math.sin(2 * math.pi * 164.81 * t + 0.35) +
                0.18 * math.sin(2 * math.pi * 220.0 * t + 0.7) +
                0.10 * math.sin(2 * math.pi * 329.63 * t + 0.2)
            )
            value = int(max(-1, min(1, tone * pulse * fade_in * fade_out * 0.075)) * 32767)
            block.extend(struct.pack("<hh", value, value))
        out.writeframes(block)

subprocess.run([
    "ffmpeg", "-y", "-i", music_path, "-codec:a", "libmp3lame", "-b:a", "128k",
    os.path.join(PUBLIC, "music.mp3")
], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

with wave.open(combined, "rb") as w:
    voice_seconds = w.getnframes() / w.getframerate()
print("Voice duration: %.2f seconds" % voice_seconds)
print("Generated voice and original music bed in public/great-wall/")
