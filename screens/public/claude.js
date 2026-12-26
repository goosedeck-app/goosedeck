// The Claude screen: tap to talk or type, see the answer, and hear it. The microphone is only on between your tap and the end of your question.
const claude = (() => {
  const MIC = ['M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z', 'M6 11a6 6 0 0 0 12 0M12 17v4M9 21h6'], STOP = ['M7 7h10v10H7z'];
  const IDEAS = ['What’s on this week?', 'Do I need an umbrella tomorrow?', 'When do my teams play next?', 'Tell me a short bedtime story'];
  let now = {}, ready = null, state = 'idle', turn = 0, ear = null, sound = null;
  const box = $('#asktext'), mic = $('#mic'), log = $('#chat'), here = () => views[current] === 'claude';
  const LABELS = { idle: 'Tap to talk', starting: 'One moment…', listening: 'Listening… tap when you’re done', hearing: 'Working out what you said…', thinking: 'Thinking…', speaking: 'Tap to stop' };
  function set(next) {
    state = next;
    $('#claude').dataset.state = next;
    mic.replaceChildren(svg(next === 'listening' || next === 'speaking' ? STOP : MIC));
    mic.disabled = ['starting', 'hearing', 'thinking'].includes(next);
    mic.ariaLabel = $('#micnote').textContent = LABELS[next];
    $('#asksend').disabled = !['idle', 'speaking'].includes(next);
  }
  const say = text => fill('#claudenote', text);
  function bubble(who, ...what) {
    if (!log.querySelector('.bubble')) log.replaceChildren();
    const n = el('div', `bubble ${who}`, ...what);
    log.append(n);
    log.scrollTop = log.scrollHeight;
    return n;
  }

  // Microphone: sends half a second at a time, so the words are nearly ready when you stop talking.
  async function listen() {
    hush();
    say('');
    const mine = ++turn;
    set('starting');
    let stream, tape;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      if (mine !== turn) return stream.getTracks().forEach(t => t.stop());
      tape = new AudioContext({ sampleRate: 16000 });
      await tape.resume();
      if (mine !== turn) { tape.close(); return stream.getTracks().forEach(t => t.stop()); }
    } catch (e) {
      stream?.getTracks().forEach(t => t.stop());
      if (mine !== turn) return;
      set('idle');
      return say(e.name === 'NotAllowedError' ? 'The microphone wasn’t allowed. Tap again and choose Allow' : 'The microphone isn’t working right now');
    }
    const tap = tape.createScriptProcessor(4096, 1, 1), mic = tape.createMediaStreamSource(stream);
    let waiting = [], first = true, failed = null, sent = Promise.resolve(), began = 0, spoke = 0, quiet = 1;
    const post = end => {
      const all = new Int16Array(waiting.reduce((n, b) => n + b.length, 0));
      waiting.reduce((at, b) => { all.set(b, at); return at + b.length; }, 0);
      waiting = [];
      const query = [first && 'start', end && 'end'].filter(Boolean).join('&');
      first = false;
      sent = sent.then(async () => {
        if (failed) return {};
        const r = await fetch(`/api/hear?${query}`, { method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: all });
        const reply = await r.json();
        if (!r.ok) throw new Error(reply.error);
        return reply;
      }).catch(e => { failed = e; return {}; });
      return sent;
    };
    const off = () => { ear = null; tap.onaudioprocess = null; stream.getTracks().forEach(t => t.stop()); tape.close(); mic.disconnect(); $('#mic').style.setProperty('--loud', 0); };
    async function finish() {
      off();
      if (!spoke) { set('idle'); post(true); return say('I didn’t hear anything. Tap and try again'); }
      set('hearing');
      const { text } = await post(true);
      if (mine !== turn) return;
      set('idle');
      if (failed) return say(failed.message);
      if (!text) return say('I didn’t catch that. Try again a little closer');
      ask(text, true);
    }
    ear = { finish, cancel() { off(); post(true); } };
    tap.onaudioprocess = e => {
      const heard = e.inputBuffer.getChannelData(0), t = Date.now();
      if (!began) { began = t; set('listening'); }
      const loud = Math.sqrt(heard.reduce((n, v) => n + v * v, 0) / heard.length);
      quiet = Math.min(quiet * 1.02, Math.max(loud, .0005)); // how loud the room is by itself
      if (loud > Math.max(.006, quiet * 3)) spoke = t;
      $('#mic').style.setProperty('--loud', Math.min(1, loud * 8).toFixed(2));
      waiting.push(Int16Array.from(heard, v => Math.max(-1, Math.min(1, v)) * 32767));
      if (waiting.length >= 2) post(false);
      wake();
      if (failed || (spoke && t - spoke > 1600) || (!spoke && t - began > 7000) || t - began > 30000) finish();
    };
    mic.connect(tap);
    tap.connect(tape.destination);
  }

  async function ask(text, spoken = false) {
    hush();
    say('');
    const mine = ++turn;
    bubble('me', text);
    const wait = bubble('them', logo(true));
    set('thinking');
    const awake = setInterval(wake, 20000);
    try {
      const { text: answer } = await send('ask', { text, spoken });
      if (mine !== turn) return;
      wait.replaceChildren(answer);
      log.scrollTop += Math.min(wait.getBoundingClientRect().bottom - log.getBoundingClientRect().bottom, wait.getBoundingClientRect().top - log.getBoundingClientRect().top); // a long answer starts at its top
      set('idle');
      if (now.aloud && LANG === 'en' && ready?.speaks && here() && !asleep()) aloud();
    } catch (e) {
      if (mine !== turn) return;
      wait.classList.add('sorry');
      wait.replaceChildren(e.message);
      set('idle');
    } finally { clearInterval(awake); wake(); }
  }
  // Plays the answer part by part, getting the next part ready while one plays.
  function aloud() {
    const id = Date.now(), part = i => Object.assign(new Audio(`/say/${i}?answer=${id}`), { preload: 'auto' });
    let i = 0, next = null;
    const play = one => {
      sound = one;
      next = part(++i);
      const after = next, on = then => () => { if (sound === one) then(); };
      one.onended = on(() => (after.error ? hush() : play(after)));
      one.onerror = on(hush);
      one.ontimeupdate = wake;
      one.play().catch(on(hush));
    };
    set('speaking');
    play(part(0));
  }
  function hush() {
    if (!sound) return;
    sound.onerror = sound.onended = null;
    sound.pause();
    sound.removeAttribute('src');
    sound = null;
    if (state === 'speaking') set('idle');
  }

  function empty() {
    log.replaceChildren(el('div', 'intro', el('h2', '', 'Ask me anything'), el('p', 'muted', 'I can check your calendar, weather, teams, stocks and lists.'),
      el('div', 'chips', ...IDEAS.map(t => button('soft', () => { if (state === 'idle') ask(t); }, t)))));
  }
  const site = () => button('soft', () => openWeb('https://claude.ai/', true), 'Use the Claude website');
  async function step() { try { setup.open('claude', await get('settings')); } catch (e) { say(e.message); } }
  function draw() {
    const on = Boolean(ready?.connected), hears = on && ready.hears && now.mic;
    $('#askbar').hidden = $('#newchat').hidden = !on;
    mic.hidden = $('#micnote').hidden = !hears;
    $('#micon').hidden = !on || !ready.hears || now.mic;
    if (!on) log.replaceChildren(el('div', 'intro', el('h2', '', 'Talk to Claude right here'), el('p', 'muted', 'Connect it once with a key from your Claude account. Or open the Claude website, which has its own sign-in.'),
      button('soft big', step, 'Connect Claude'), site()));
    else if (!log.querySelector('.bubble')) empty();
  }
  async function open() {
    try { ready = await get('claude'); } catch (e) { say(e.message); }
    draw();
  }
  function close() {
    if (ear || ['starting', 'hearing'].includes(state)) { turn++; ear?.cancel(); set('idle'); }
    hush();
  }
  $('#askbar').onsubmit = e => {
    e.preventDefault();
    const text = box.value.trim();
    if (!text || $('#asksend').disabled) return;
    box.value = '';
    box.blur();
    ask(text);
  };
  mic.onclick = () => (state === 'listening' ? ear?.finish() : state === 'speaking' ? hush() : listen());
  $('#micon').onclick = step;
  $('#newchat').onclick = async () => {
    turn++;
    ear?.cancel();
    hush();
    set('idle');
    say('');
    await send('newchat', {}).catch(() => {});
    empty();
  };
  set('idle');
  return { open, close, get busy() { return state !== 'idle'; }, apply(s) { now = s; if (here()) draw(); } };
})();
