// Turns speech into text on the display itself, with Vosk (https://alphacephei.com/vosk). Built by tools/build-listen.sh.
// listen MODEL-FOLDER: prints "ready", then reads pieces of sound from stdin: 4 bytes of length, then 16 kHz mono 16-bit sound.
// Each finished phrase is printed as "+{json}". A piece of length 0 ends the clip, and the rest is printed as "={json}".
typedef struct VoskModel VoskModel; typedef struct VoskRecognizer VoskRecognizer;
extern void vosk_set_log_level(int); extern VoskModel *vosk_model_new(const char *);
extern VoskRecognizer *vosk_recognizer_new(VoskModel *, unsigned rate); // the rate is a float, passed as its bits (Android's soft-float calls)
extern int vosk_recognizer_accept_waveform(VoskRecognizer *, const char *, int);
extern const char *vosk_recognizer_result(VoskRecognizer *), *vosk_recognizer_final_result(VoskRecognizer *);
extern int read(int, void *, unsigned), write(int, const void *, unsigned); extern unsigned strlen(const char *);
static int all(void *to, unsigned n) { char *p = to; while (n) { int got = read(0, p, n); if (got <= 0) return 0; p += got; n -= got; } return 1; }
static void say(const char *s) { for (; *s; s++) { char c = *s == '\n' ? ' ' : *s; write(1, &c, 1); } }
static int run(int argc, char **argv, char **env) {
  static char part[6400]; unsigned left;
  if (argc < 2) return 2;
  vosk_set_log_level(-1);
  VoskModel *model = vosk_model_new(argv[1]);
  VoskRecognizer *ear = model ? vosk_recognizer_new(model, 0x467A0000u) : 0; // 16000.0f
  if (!ear) return 1;
  write(1, "ready\n", 6);
  while (all(&left, 4)) {
    if (!left) { say("="); say(vosk_recognizer_final_result(ear)); write(1, "\n", 1); }
    while (left) {
      unsigned n = left < sizeof part ? left : sizeof part;
      if (!all(part, n)) return 0;
      left -= n;
      if (vosk_recognizer_accept_waveform(ear, part, n) > 0) { say("+"); say(vosk_recognizer_result(ear)); write(1, "\n", 1); }
    }
  }
  return 0;
}
// A small start-up, so it can be built without Android's whole toolkit.
typedef void (*hook)(void);
static hook none[] = { (hook)-1, 0 };
static struct { hook *before, *start, *end; } hooks = { none, none, none };
extern void __libc_init(void *, hook, int (*)(int, char **, char **), void *);
__attribute__((used)) void begin(void *stack) { __libc_init(stack, 0, run, &hooks); }
__attribute__((naked)) void _start(void) { __asm__("mov r0, sp\n bl begin"); }
