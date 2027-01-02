"""Generate prerecorded Citizen Voice Guide clips with a local Mithi model."""
import argparse
import os
from pathlib import Path
import json
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
SCRIPTS = ROOT / "frontend/src/config/voiceScripts.json"
LANGUAGES = ("en", "hi", "mr")
VOICES = ("charvi", "ahana", "vaidehi", "malini", "jahnavi")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--model", type=Path, default=ROOT / ".local-runtime/mithi-v2-flash")
    parser.add_argument("--output", type=Path, default=ROOT / "frontend/public/audio")
    parser.add_argument("--voice", choices=VOICES, default="charvi")
    parser.add_argument("--language", choices=LANGUAGES)
    parser.add_argument("--event", help="Generate one event, such as welcome")
    parser.add_argument("--threads", type=int, default=4)
    parser.add_argument("--wav-only", action="store_true", help="Keep WAV masters in the output folder")
    args = parser.parse_args()

    scripts = json.loads(SCRIPTS.read_text(encoding="utf-8"))
    if args.event and args.event not in scripts:
        parser.error(f"Unknown event {args.event!r}")
    if not (args.model / "run.py").is_file():
        parser.error("Model directory must contain the official Mithi run.py and weights")

    import numpy as np
    import soundfile as sf
    import torch

    model_dir = args.model.resolve()
    sys.path.insert(0, str(model_dir))
    from run import Mithi

    torch.set_num_threads(args.threads)
    torch.set_num_interop_threads(1)
    tts = Mithi(str(model_dir), device="cpu")
    args.output.mkdir(parents=True, exist_ok=True)

    for event, translations in scripts.items():
        if args.event and args.event != event:
            continue
        for language, card in translations.items():
            if args.language and args.language != language:
                continue
            name = f"{event}_{language}"
            audio = tts.synthesize(card["text"], lang=language, voice=args.voice, seed=71, gap=0.28)
            audio = np.asarray(audio).reshape(-1)
            if not 24000 < len(audio) < 45 * 24000 or not np.isfinite(audio).all():
                raise ValueError(f"Unexpected audio from Mithi for {name}")
            wav = args.output / f"{name}.wav"
            temp_wav = args.output / f".{name}.new.wav"
            sf.write(temp_wav, audio, 24000, subtype="PCM_16")
            if args.wav_only:
                os.replace(temp_wav, wav)
            else:
                mp3 = args.output / f"{name}.mp3"
                temp_mp3 = args.output / f".{name}.new.mp3"
                command = ["ffmpeg", "-v", "error", "-y", "-i", str(temp_wav)]
                if language == "mr":
                    command += ["-af", "atempo=0.94"]
                command += ["-codec:a", "libmp3lame", "-b:a", "48k", str(temp_mp3)]
                try:
                    subprocess.run(command, check=True)
                    os.replace(temp_mp3, mp3)
                finally:
                    temp_wav.unlink(missing_ok=True)
                    temp_mp3.unlink(missing_ok=True)
            print(f"{name} · {len(audio) / 24000:.1f} s", flush=True)


if __name__ == "__main__":
    main()
