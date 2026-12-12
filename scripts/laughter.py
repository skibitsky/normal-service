"""Prepare the brief CC0 sound on disc 14 from a mono 24 kHz decode of Laughter(s).ogg."""
from array import array
from math import exp, pi, tanh
from pathlib import Path
import wave

base = Path(__file__).resolve().parents[1]
with wave.open(str(base / 'build/audio/takes.wav'), 'rb') as f:
    assert f.getframerate() == 24000 and f.getsampwidth() == 2 and f.getnchannels() == 1
    f.setpos(round(55.16 * 24000))
    audio = array('h', f.readframes(round(2.94 * 24000)))

# Reproduce the restricted bandwidth and soft overload of the lacquer take.
hp = lp = lp2 = 0.0
take = array('h')
for i, v in enumerate(audio):
    signal = v / 32768
    hp += (signal - hp) * (1 - exp(-2 * pi * 245 / 24000))
    lp += (signal - hp - lp) * (1 - exp(-2 * pi * 4080 / 24000))
    lp2 += (lp - lp2) * (1 - exp(-2 * pi * 4720 / 24000))
    if i % 2:
        env = min(1.0, i / 970, (len(audio) - i) / 4000)
        take.append(round(28800 * tanh(lp2 * 6.1) * env))

with wave.open(str(base / 'art/disc14.wav'), 'wb') as f:
    f.setnchannels(1)
    f.setsampwidth(2)
    f.setframerate(12000)
    f.writeframes(take.tobytes())
