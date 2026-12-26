// The Music screen: a remote for Spotify. The sound comes from whichever speaker or phone is picked.
const music = (() => {
  let state = null, at = 0, lists = [], busy = false, qr = null; // qr: the code for setting up on a phone
  const PLAY = ['M8 5l11 7-11 7z'], PAUSE = ['M8 5v14M16 5v14'], NEXT = ['M6 5l9 7-9 7zM18 5v14'], BACK = ['M18 5l-9 7 9 7zM6 5v14'], SPEAKER = ['M5 9v6h4l5 4V5L9 9zM17 9a4 4 0 0 1 0 6'];
  const mmss = ms => `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`;
  const say = text => fill('#musicnote', text);
  const cover = url => { const i = el(url ? 'img' : 'div', 'cover'); if (url) { i.src = url; i.alt = ''; } return i; };

  async function act(what) {
    if (busy) return;
    busy = true;
    say('');
    try { await send('spotify', what); setTimeout(load, 500); }
    catch (e) { if (/speaker/.test(e.message)) speakers(what); else say(e.message); }
    finally { busy = false; }
  }
  // Pick where to play. `then` is what to do once a speaker is chosen.
  async function speakers(then) {
    try {
      const list = await get('speakers');
      fill('#playlists', el('h2', '', 'Where should it play?'), ...(list.length ? list.map(d => button('found', () => { draw(); act(then ? { ...then, device: d.id } : { action: 'move', device: d.id }); },
        el('div', 'name', el('div', 'name', d.name), el('small', 'muted', d.active ? 'Playing here' : d.type)))) : [el('p', 'muted', 'No speakers found. Open Spotify on a phone, computer or speaker first, then try again.')]),
      button('soft', () => draw(), 'Back'));
    } catch (e) { say(e.message); }
  }
  const row = (x, choose) => button('found song', choose, cover(x.image), el('div', 'name', el('div', 'name', x.name), el('small', 'muted', x.by)));

  function progress() {
    const n = state?.now, bar = $('#songbar i');
    if (!n || !bar) return;
    const ms = Math.min(n.length, n.position + (n.playing ? Date.now() - at : 0));
    bar.style.width = `${ms / n.length * 100}%`;
    $('#songtime').textContent = `${mmss(ms)} / ${mmss(n.length)}`;
  }
  function setup() {
    const box = el('input', ''), form = el('form', '', box, el('button', '', 'Save')), wrong = el('p', 'warn', '');
    wrong.setAttribute('role', 'alert');
    Object.assign(box, { maxLength: 300, placeholder: 'Client ID', autocomplete: 'off' });
    form.onsubmit = async e => {
      e.preventDefault();
      box.blur();
      wrong.textContent = '';
      if (!box.value.trim()) return;
      try { await send('spotifysetup', { clientId: box.value.trim() }); load(); } catch (x) { wrong.textContent = x.message; }
    };
    let onPhone;
    if (qr) {
      const code = el('img', '');
      Object.assign(code, { src: qr, alt: '' });
      onPhone = el('div', 'phonesetup', code, el('p', 'muted', 'Scan this with your phone’s camera. Your phone must be on the same Wi-Fi as this display.'));
    } else onPhone = button('soft big', async () => { try { qr = (await send('spotifyphone', { start: true })).qr; draw(); } catch (e) { say(e.message); } }, 'Set up on my phone');
    return [el('h2', '', 'One-time setup'), el('div', 'spsetup',
      el('div', '', el('p', 'muted', 'The easy way: your phone copies the Redirect URI and sends the Client ID here, so there’s nothing to type.'), onPhone),
      el('div', '', el('p', 'muted', 'Or on a computer:'), el('ol', '',
        el('li', '', 'On your computer, sign in at developer.spotify.com/dashboard'),
        el('li', '', 'Create an app. Any name works. Tick “Web API”'),
        el('li', '', `For the Redirect URI, enter ${state.redirect}`),
        el('li', '', 'It starts with http://, not https://'),
        el('li', '', 'Copy the app’s Client ID and enter it here. It isn’t a password, and it isn’t the Client Secret')), form, wrong)),
    el('small', 'muted', 'Spotify asks for Premium on the account that creates the app.')];
  }
  function draw() {
    if (!state) return;
    const on = state.state === 'on';
    $('#music aside').hidden = !on;
    if (state.state === 'setup') return fill('#player', el('div', 'intro', ...setup()));
    if (!on) {
      return fill('#player', el('div', 'intro', el('h2', '', 'Connect Spotify'), el('p', 'muted', 'You’ll sign in on Spotify’s own page. When it says you’re connected, press the round Home button to come back.'),
        button('soft big', async () => { try { openWeb((await send('spotifylogin', {})).url, true); } catch (e) { say(e.message); } }, 'Sign in to Spotify'),
        button('soft', async () => { await send('spotifysetup', { clientId: '' }); load(); }, 'Change the Client ID')));
    }
    const n = state.now;
    fill('#player', cover(n?.image), el('div', 'song', el('div', 'name', n?.name ?? 'Nothing playing'), el('div', 'name muted', n?.by ?? 'Pick a playlist or search for a song')),
      ...(n ? [el('div', '', el('div', '', el('i', '')), el('small', 'muted', ''))] : []),
      el('div', 'keysrow', button('soft', () => act({ action: 'previous' }), svg(BACK)), button('soft big', () => act({ action: n?.playing ? 'pause' : 'play' }), svg(n?.playing ? PAUSE : PLAY)), button('soft', () => act({ action: 'next' }), svg(NEXT))),
      // Some speakers, like a phone or this display running Spotify's own app, don't let a remote change their volume.
      el('div', 'keysrow', ...(state.device?.volume == null ? [] : [button('soft', () => volume(-10), '−')]), button('soft', () => speakers(), svg(SPEAKER), el('span', '', state.device?.name ?? 'Pick a speaker')), ...(state.device?.volume == null ? [] : [button('soft', () => volume(10), '+')])));
    if (n) { const bar = $('#player').children[2]; bar.id = 'songbar'; bar.lastChild.id = 'songtime'; progress(); }
    if ($('#playlists h2')?.textContent !== 'Your playlists') drawLists();
  }
  function volume(by) {
    if (state.device?.volume == null) return say('This speaker’s volume can’t be changed from here');
    state.device.volume = Math.max(0, Math.min(100, state.device.volume + by));
    say(`Volume ${state.device.volume}%`);
    act({ action: 'volume', volume: state.device.volume });
  }
  function drawLists() {
    fill('#playlists', el('h2', '', 'Your playlists'), ...(lists.length ? lists.map(p => row(p, () => act({ action: 'play', context: p.uri }))) : [el('div', 'muted', 'No playlists yet')]),
      button('soft', async () => { await send('spotifyleave', {}); lists = []; load(); }, 'Disconnect Spotify'));
  }
  async function load() {
    try {
      const next = await get('spotify');
      if (qr && (next.state !== 'setup' || !(await send('spotifyphone', {})).open)) { qr = null; if (next.state === 'setup') { state = null; } } // done, or the code expired
      const changed = JSON.stringify([next.state, next.device, { ...next.now, position: 0 }]) !== JSON.stringify([state?.state, state?.device, { ...state?.now, position: 0 }]);
      const fresh = next.state === 'on' && state?.state !== 'on';
      state = next;
      at = Date.now();
      if (fresh) { lists = await get('playlists'); drawLists(); }
      if (changed) draw(); else progress();
    } catch (e) { say(e.message); }
  }
  search('#songsearch', '#songfound', '#playlists', 'songs', x => [x.name, x.by], x => act({ action: 'play', ...(x.uri.includes(':track:') ? { track: x.uri } : { context: x.uri }) }));
  const showing = () => views[current] === 'music' && !asleep();
  setInterval(() => { if (showing()) load(); }, 5000);
  setInterval(() => { if (showing()) progress(); }, 1000);
  return { open: load };
})();
