"""Three soft interface sounds, made from scratch: tap, row (pen tick), split (low double note)."""
import wave
import numpy as np
SR = 48000
rng = np.random.default_rng(7)

def tone(f, s, decay):
    t = np.arange(int(s * SR)) / SR
    return np.sin(2 * np.pi * f * t) * np.exp(-t / decay)

def noise(s, decay, lo, hi):
    n = int(s * SR)
    X, f = np.fft.rfft(rng.standard_normal(n)), np.fft.rfftfreq(n, 1 / SR)
    x = np.fft.irfft(X * np.exp(-(((f - (lo + hi) / 2) / ((hi - lo) / 2)) ** 2)), n)
    return x / np.abs(x).max() * np.exp(-np.arange(n) / SR / decay)

def save(name, a, peak_db):
    i, o = int(.003 * SR), int(.012 * SR)
    a = a.copy()
    a[:i] *= np.linspace(0, 1, i)
    a[-o:] *= np.linspace(1, 0, o)
    a *= 10 ** (peak_db / 20) / np.abs(a).max()
    with wave.open(f"{name}.wav", "wb") as w:
        w.setnchannels(1), w.setsampwidth(2), w.setframerate(SR)
        w.writeframes(np.round(a * 32767).astype("<i2").tobytes())
    print(name, f"{len(a) / SR * 1000:.0f} ms, peak {peak_db} dB")

save("tap", tone(520, .07, .014) + .25 * noise(.07, .006, 1500, 3500), -20)
row = .8 * noise(.09, .012, 2500, 5500)
row[int(.03 * SR):] += .6 * noise(.06, .010, 3000, 6500)
save("row", row, -24)
split = np.zeros(int(.19 * SR))
split[:int(.10 * SR)] += tone(220, .10, .035)
split[int(.085 * SR):] += tone(174.6, .19, .04)[:len(split) - int(.085 * SR)]
save("split", split, -18)
