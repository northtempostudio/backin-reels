#!/usr/bin/env python3
"""Word-timed captions for a founder clip, made on the runner with faster-whisper (MIT).

    python3 scripts/transcribe.py video/public/footage.mp4 video/src/founder.json

Writes {"duration": seconds, "words": [{"w": "Hey", "s": 0.12, "e": 0.40}, ...]},
the same word format the narrated reels already use (see skip.json), so the
existing CaptionTrack can draw it. The repo is public, so only counts are printed,
never the words themselves.
"""
import json
import os
import sys

from faster_whisper import WhisperModel


def main() -> None:
    if len(sys.argv) != 3:
        sys.exit("usage: transcribe.py <video> <out.json>")
    src, out = sys.argv[1], sys.argv[2]
    # small.en is a good speed/accuracy balance on a 2-core runner (CPU, int8).
    model = WhisperModel(os.environ.get("WHISPER_MODEL", "small.en"), device="cpu", compute_type="int8")
    segments, info = model.transcribe(src, language="en", word_timestamps=True, vad_filter=True, beam_size=5)
    words = []
    for seg in segments:
        for w in seg.words or []:
            text = w.word.strip()
            if text:
                words.append({"w": text, "s": round(w.start, 3), "e": round(w.end, 3)})
    with open(out, "w") as fh:
        json.dump({"duration": round(info.duration, 3), "words": words}, fh, indent=1)
    print(f"Captions: {len(words)} words over {info.duration:.1f}s")


if __name__ == "__main__":
    main()
