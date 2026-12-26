import json
import math
import os
import struct
import subprocess
import tempfile
import wave

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUBLIC = os.path.join(ROOT, "public", "great-wall")
SCRIPT_PATH = os.path.join(ROOT, "src", "great-wall", "script.json")
APPROVAL_PATH = os.path.join(ROOT, "src", "great-wall", "VOICE_APPROVED.txt")
os.makedirs(PUBLIC, exist_ok=True)

with open(SCRIPT_PATH, encoding="utf-8") as f:
    script = json.load(f)

RATE = 22050
SILENCE = b"\x00\x00" * int(RATE * 0.18)

def make_mix(label, base_speed, pitch_offset):
    wav_path = os.path.join(PUBLIC, label + ".wav")
    with tempfile.TemporaryDirectory(prefix="gw-voice-") as tmp:
        line_paths = []
        for line in script["lines"]:
            target = os.path.join(tmp, "line-%02d.wav" % line["id"])
            delivery = line["delivery"]
            speed = int(round(base_speed * delivery["pace"]))
            pitch = max(0, min(99, int(delivery["pitch"]) + pitch_offset))
            subprocess.run([
                "espeak-ng", "-v", "hi", "-s", str(speed), "-p", str(pitch),
                "-a", "175", "-w", target, line["spoken"]
            ], check=True)
            line_paths.append(target)

        with wave.open(wav_path, "wb") as out:
            out.setnchannels(1)
            out.setsampwidth(2)
            out.setframerate(RATE)
            for index, path in enumerate(line_paths):
                with wave.open(path, "rb") as src:
                    if src.getframerate() != RATE or src.getnchannels() != 1 or src.getsampwidth() != 2:
                        raise RuntimeError("Unexpected eSpeak WAV format: " + path)
                    out.writeframes(src.readframes(src.getnframes()))
                if index != len(line_paths) - 1:
                    out.writeframes(SILENCE)

    mp3_path = os.path.join(PUBLIC, label + ".mp3")
    subprocess.run([
        "ffmpeg", "-y", "-i", wav_path, "-af", "loudnorm=I=-16:TP=-1.5:LRA=7",
        "-codec:a", "libmp3lame", "-b:a", "160k", mp3_path
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    with wave.open(wav_path, "rb") as w:
        return w.getnframes() / w.getframerate(), mp3_path

# A: steadier documentary delivery. B: brisker, brighter delivery.
seconds_a, path_a = make_mix("voice-A", 200, 0)
seconds_b, path_b = make_mix("voice-B", 208, 7)
print("A audition: %.2f seconds -> %s" % (seconds_a, path_a))
print("B audition: %.2f seconds -> %s" % (seconds_b, path_b))

if not os.path.exists(APPROVAL_PATH):
    print("No voice approval found. Stopping before timing/rendering.")
    raise SystemExit(0)

with open(APPROVAL_PATH, encoding="utf-8") as f:
    approved = f.read().strip().upper()
if approved not in ("A", "B"):
    raise RuntimeError("VOICE_APPROVED.txt must contain exactly A or B.")

chosen_wav = os.path.join(PUBLIC, "voice-%s.wav" % approved)
chosen_mp3 = os.path.join(PUBLIC, "voice.mp3")
subprocess.run([
    "ffmpeg", "-y", "-i", chosen_wav, "-af", "loudnorm=I=-16:TP=-1.5:LRA=7",
    "-codec:a", "libmp3lame", "-b:a", "160k", chosen_mp3
], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

# Original, quiet ambient pad: synthesized locally; no music file download.
sample_rate = 44100
duration = 45.5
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

print("Voice %s approved; generated final voice and original ambience." % approved)
