"""Offline narration: a JSON list of {id, text, voice, speed, pause_after} -> one 24 kHz WAV per line.

  venv/Scripts/python.exe say.py lines.json out_dir [--respell respell.json] [--force]

Writes out_dir/<id>.wav and out_dir/durations.json. pause_after (seconds) is added to the WAV as
silence; speech_s and total_s are reported separately. Unchanged lines are reused, not remade.
Respelling changes only what the voice reads; `text` in durations.json stays as written, for captions.
respell.json maps a word to another spelling, or to exact sounds between slashes: {"matric": "/mətɹˈɪk/"}.
"""
import argparse, hashlib, json, os, re, sys, time, wave
from pathlib import Path

import numpy as np

# The model files are not in the repository: https://github.com/thewh1teagle/kokoro-onnx/releases
HERE = Path(os.environ.get("VOICE_HOME", Path(__file__).resolve().parent))
MODEL = HERE / "models" / "kokoro-v1.0.int8.onnx"
VOICES = HERE / "models" / "voices-v1.0.bin"
SR = 24000
VERSION = "1"  # raise when a change here should remake every line

# Kokoro was trained on one symbol per diphthong and affricate; espeak writes two.
MERGE = [("tʃ", "ʧ"), ("dʒ", "ʤ"), ("eɪ", "A"), ("aɪ", "I"), ("ɔɪ", "Y"), ("aʊ", "W"), ("əʊ", "Q"), ("oʊ", "O")]


def lang_of(voice):
    return "en-gb" if voice[0] == "b" else "en-us"


def respell(text, table):
    for word, said in sorted(table.items(), key=lambda kv: -len(kv[0])):
        if said.startswith("/"):
            continue  # exact sounds are swapped in after phonemizing
        text = re.sub(rf"(?<!\w){re.escape(word)}(?!\w)", lambda _: said, text)
    return text


def phonemes(k, text, voice, merge=True, table={}):
    p = k.tokenizer.phonemize(text, lang_of(voice))
    for word, said in table.items():
        if said.startswith("/") and re.search(rf"(?<!\w){re.escape(word)}(?!\w)", text):
            usual = k.tokenizer.phonemize(word, lang_of(voice))
            if usual not in p:
                sys.exit(f"Could not place the sounds for {word!r} in {text!r} ({usual} not in {p})")
            p = p.replace(usual, said.strip("/"))
    for a, b in MERGE if merge else []:
        p = p.replace(a, b)
    return p


def trim(a, floor_db=-60, keep=0.02):
    """Cut silence at the ends (10 ms frames, relative to the peak). Returns audio, head_s, tail_s."""
    n = SR // 100
    f = np.pad(a, (0, -len(a) % n)).reshape(-1, n)
    loud = np.flatnonzero(np.sqrt((f**2).mean(1)) > np.abs(a).max() * 10 ** (floor_db / 20))
    head, tail = loud[0] * n, max(0, len(a) - (loud[-1] + 1) * n)
    k = int(keep * SR)
    a = a[max(0, head - k): len(a) - max(0, tail - k)].copy()
    ramp = np.linspace(0, 1, SR // 200)
    a[: len(ramp)] *= ramp
    a[-len(ramp):] *= ramp[::-1]
    return a, head / SR, tail / SR


def load(threads=8):
    import onnxruntime as rt
    from kokoro_onnx import Kokoro

    o = rt.SessionOptions()
    o.intra_op_num_threads = threads
    return Kokoro.from_session(rt.InferenceSession(str(MODEL), o, providers=["CPUExecutionProvider"]), str(VOICES))


def write_wav(path, a):
    pcm = np.round(np.clip(a, -1, 1) * 32767).astype("<i2")
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1), w.setsampwidth(2), w.setframerate(SR)
        w.writeframes(pcm.tobytes())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("lines"), ap.add_argument("out")
    ap.add_argument("--respell"), ap.add_argument("--force", action="store_true")
    ap.add_argument("--no-merge", action="store_true", help="feed raw espeak symbols (for comparison)")
    x = ap.parse_args()
    lines = json.loads(Path(x.lines).read_text("utf-8"))
    table = json.loads(Path(x.respell).read_text("utf-8")) if x.respell else {}
    ids = [l["id"] for l in lines]
    if len(set(ids)) != len(ids) or not all(re.fullmatch(r"[\w.-]+", i) for i in ids):
        sys.exit("Each id must be unique and use only letters, digits, _ . -")
    out = Path(x.out)
    out.mkdir(parents=True, exist_ok=True)
    report = out / "durations.json"
    old = {r["id"]: r for r in json.loads(report.read_text("utf-8"))} if report.exists() else {}
    k, rows, start = None, [], time.time()
    for l in lines:
        voice, speed, pause = l.get("voice", "bf_emma"), float(l.get("speed", 1)), float(l.get("pause_after", 0))
        said, path = respell(l["text"], table), out / f"{l['id']}.wav"
        sounds = {w: p for w, p in table.items() if p.startswith("/") and w in l["text"]}
        key = hashlib.sha256(json.dumps([VERSION, MODEL.name, said, sounds, voice, speed, pause, x.no_merge]).encode()).hexdigest()[:16]
        if not x.force and path.exists() and old.get(l["id"], {}).get("key") == key:
            rows.append({**old[l["id"]], "text": l["text"]})
            continue
        k = k or load()
        p = phonemes(k, said, voice, not x.no_merge, sounds)
        a, _ = k.create(p, voice=voice, speed=speed, is_phonemes=True, trim=False)
        over = int((np.abs(a) > 1).sum())
        a, head, tail = trim(a)
        gap = np.zeros(round(pause * SR))
        write_wav(path, np.concatenate([a, gap]))
        rows.append({"id": l["id"], "file": path.name, "text": l["text"], "said": said, "phonemes": p, "voice": voice,
                     "speed": speed, "speech_s": len(a) / SR, "pause_after_s": len(gap) / SR,
                     "total_s": (len(a) + len(gap)) / SR, "raw_head_silence_s": head, "raw_tail_silence_s": tail,
                     "samples_over_full_scale": over, "peak": float(np.abs(a).max()), "key": key})
    report.write_text(json.dumps(rows, indent=1, ensure_ascii=False) + "\n", "utf-8")
    print(f"{len(rows)} lines, {sum(r['total_s'] for r in rows):.2f} s of audio, took {time.time() - start:.1f} s")


if __name__ == "__main__":
    main()
