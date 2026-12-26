# Records the language lessons' words: python record-words.py <folder with the voices>
# Needs piper-tts and soundfile, and these voices from huggingface.co/rhasspy/piper-voices:
# fr_FR-siwis-medium (CC BY 4.0), es_ES-davefx-medium (CC0), pl_PL-darkman-medium (CC0).
import io, json, pathlib, subprocess, sys, wave
import soundfile
from piper_tts import PiperVoice, SynthesisConfig

public = pathlib.Path(__file__).resolve().parent.parent / 'screens/public'
code = "const f=require('fs');console.log(JSON.stringify(new Function(f.readFileSync(process.argv[1],'utf8')+';return PHRASES')()))"
phrases = json.loads(subprocess.run(['node', '-e', code, str(public / 'phrases.js')], capture_output=True, encoding='utf8', check=True).stdout)
VOICES = {'fr': ('fr_FR-siwis-medium', 2), 'es': ('es_ES-davefx-medium', 3), 'pl': ('pl_PL-darkman-medium', 4)}
for lang, (name, column) in VOICES.items():
    voice = PiperVoice.load(str(pathlib.Path(sys.argv[1]) / f'{name}.onnx'))
    for age, text in phrases.items():
        for l, lesson in enumerate(text.strip().removeprefix('# ').split('\n# ')):
            for i, row in enumerate(lesson.strip().split('\n')[1:]):
                words = row.split('|')[column].strip()
                if words[-1] not in '.!?': words += '.'
                raw = io.BytesIO()
                with wave.open(raw, 'wb') as out: voice.synthesize_wav(words, out, syn_config=SynthesisConfig(length_scale=1.15))
                raw.seek(0)
                sound, rate = soundfile.read(raw)
                soundfile.write(public / f'say-{lang}-{age}-{l}-{i}.mp3', sound, rate)
