# Citizen Voice Guide

The guide offers captions and on-demand speech in English, Hindi and Marathi. The JSON file at [voiceScripts.json](../frontend/src/config/voiceScripts.json) contains 15 topics and all 45 translations. Captions and audio generation use the same text. The panel remembers its language in the current tab.

## Follow the guide

Open the round voice button on the home page. The first topic explains how to find a scheme. Press **Play** for audio or use the caption and buttons directly. Select **Find schemes for me** to answer questions, or **Browse all schemes** to search by name or filter the directory.

A first-time visitor can create a synthetic demo profile. After sign-in the home page opens. When a visitor started from a scheme, the guide can reopen that scheme. In the finder the guide points to the relevant question and leaves answers and submission under the visitor’s control.

From a scheme, open the eligibility conditions or checklist. Mark the sample records you have, select **Show remaining only** to review missing records, and choose **Check application readiness**. The guide carries the selected scheme through these pages. The issuing department makes the final decision.

The route actions and labels live in [guideActions.ts](../frontend/src/config/guideActions.ts). The links, captions and controls work without playing audio. The existing clips are synthesized and the text and buttons change with the selected guide language.

## Regenerate recordings

Use Python 3.12 and FFmpeg for the compressed website files. Create a dedicated Python environment for the voice tools. Mithi's English dependency Misaki requires a Python version earlier than 3.13. Install the free dependencies and download the model once. Run these commands from the repository root.

```powershell
py -3.12 -m venv .local-runtime/voice-py312
$voicePython = '.local-runtime/voice-py312/Scripts/python.exe'
& $voicePython -m pip install torch --index-url https://download.pytorch.org/whl/cpu
& $voicePython -m pip install "transformers>=5,<6" safetensors sentencepiece numpy soundfile "misaki[en]>=0.9.4" espeakng-loader phonemizer-fork "spacy==3.8.11" num2words huggingface_hub
& $voicePython -m spacy download en_core_web_sm
& '.local-runtime/voice-py312/Scripts/hf.exe' download Oomni/mithi-v2-flash --revision 1fc0dd68496a2483508ec764d310146c41ff90be --exclude "assets/*" --local-dir .local-runtime/mithi-v2-flash
& $voicePython scripts/generate_voice_guide.py
```

The generator loads Charvi once, runs inference on the CPU and encodes mono 24 kHz recordings as MP3 for playback. The published names follow `topic_language.mp3`. To generate uncompressed 24 kHz WAV masters, pass `--wav-only --output .local-runtime/voice-masters`. To compare voices, pass `--event welcome --voice ahana --output .local-runtime/voice-audition/ahana`. Vaidehi, Malini and Jahnavi are also supported. Keep audition files outside the site unless you choose to publish them.

The model license has no licensing charge. Generation uses local compute. Website visitors download static audio from the site and do not run the speech model. Hosting and bandwidth follow the site's hosting plan.

## Check a release

- Open the guide on Home and confirm audio starts only after pressing Play. Pause, resume, replay, mute and stop.
- Change language and topic while playing. Confirm that the previous clip stops and captions update. Navigate to another page and confirm playback stops.
- Check the landing page, both scheme finder steps, results, scheme details, checklist, readiness and Help. Try touch and keyboard navigation at mobile and desktop widths.
- Start signed out, select a scheme, create a synthetic profile and use the guide to return to the same scheme. Confirm the browser focuses the requested field when you use the guide.
- Exercise the document list at 320 px, 390 px, tablet and desktop widths. Check dark mode, the largest text setting and the keyboard-accessible slider names. Verify that the guide opens readiness for the scheme chosen in the checklist.
- Ask fluent speakers to review pronunciation, pace and meaning in English, Hindi and Marathi before calling the recordings language-reviewed.

## Attribution

Audio uses the Charvi voice from [Oomni Mithi v2 Flash](https://huggingface.co/Oomni/mithi-v2-flash), licensed under [Apache 2.0](https://huggingface.co/Oomni/mithi-v2-flash/blob/1fc0dd68496a2483508ec764d310146c41ff90be/LICENSE). The model card credits Maya Research, hexgrad, AI4Bharat, Misaki and espeak-ng. The guides explain how to use NagrikSetu and direct users to the appropriate department for decisions and applications.
