// Reads text and writes a wav, using RHVoice. say DATA_FOLDER VOICE < text > sound.wav
#include <cstdio>
#include <cstdlib>
#include <string>
#include <vector>
#include <cstdint>
#include "RHVoice.h"
static std::vector<short> sound; static int rate = 24000;
static int set_rate(int r, void*) { rate = r; return 1; }
static int play(const short* s, unsigned n, void*) { sound.insert(sound.end(), s, s + n); return 1; }
int main(int argc, char** argv) {
  if (argc < 3) return 2;
  RHVoice_init_params init{}; init.data_path = argv[1]; init.config_path = argv[1];
  init.callbacks.set_sample_rate = set_rate; init.callbacks.play_speech = play;
  RHVoice_tts_engine engine = RHVoice_new_tts_engine(&init);
  if (!engine) return 3;
  std::string text; char b[4096]; size_t n; while ((n = fread(b, 1, sizeof b, stdin)) > 0) text.append(b, n);
  RHVoice_synth_params p{}; p.voice_profile = argv[2]; p.relative_rate = p.relative_pitch = p.relative_volume = 1;
  RHVoice_message m = RHVoice_new_message(engine, text.data(), text.size(), RHVoice_message_text, &p, nullptr);
  if (!m || !RHVoice_speak(m) || sound.empty()) return 4;
  uint32_t bytes = sound.size() * 2, h[11] = {0x46464952, 36 + bytes, 0x45564157, 0x20746d66, 16, 0x10001, (uint32_t)rate, (uint32_t)rate * 2, 0x100002, 0x61746164, bytes};
  fwrite(h, 4, 11, stdout); fwrite(sound.data(), 2, sound.size(), stdout); fflush(stdout); _Exit(0);
}
