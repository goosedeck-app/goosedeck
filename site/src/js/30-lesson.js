// A lesson to try. Questions, facts and answers are the app's own, for ages 8 to 9.
{
  const box = document.getElementById('learn-first');
  if (box) {
    const CARDS = `Edmonton is the capital of Alberta. | What is the capital of Alberta? | Edmonton | Calgary | Regina | Banff
Jupiter is the biggest planet. All the other planets could fit inside it. | Which is the biggest planet? | Jupiter | Saturn | Earth | Neptune
Japan is a country made of thousands of islands. Its capital is Tokyo. | What is Japan made of? | Islands | Deserts | One giant mountain | Ice
Light travels much faster than sound. That’s why you see lightning before you hear thunder. | Why do you see lightning before thunder? | Light is faster than sound | Thunder is far away | Your eyes are bigger | Clouds hide the sound
A comet is a ball of ice and dust. Near the Sun, it can grow a glowing tail. | What is a comet made of? | Ice and dust | Pure gold | Fire | Clouds
Egypt is in Africa. The Nile River runs through it. | Which river runs through Egypt? | The Nile | The Amazon | The Thames | The Mississippi
Canada has the longest coastline of any country. | Which country has the longest coastline? | Canada | Australia | Russia | Brazil
Mushrooms and bacteria break down dead things. They’re called decomposers. | What do decomposers do? | Break down dead things | Hunt at night | Make sunlight | Build nests
The Sahara is the largest hot desert in the world. | What is the largest hot desert? | The Sahara | The Gobi | The Mojave | The Kalahari
Mercury is the closest planet to the Sun. | Which planet is closest to the Sun? | Mercury | Venus | Earth | Mars`.split('\n').map(l => { const [fact, ask, right, ...wrong] = l.split(' | '); return { fact, ask, right, wrong }; });
    const START = 6, NEED = 10, $ = s => box.querySelector(s);
    const row = $('.row'), panes = [...row.children], tally = $('.tally b'), quiz = $('.quiz'), ask = $('.quiz h3'), say = $('.say'), next = $('.next'), answers = $('.answers'), birds = $('.plain figure + figure img');
    const clock = Object.assign(document.createElement('p'), { className: 'clock', hidden: true });
    clock.setAttribute('aria-hidden', 'true'); // the words beside it say the same
    quiz.append(clock);
    let points = START, turn = 0, timer = 0, shown = 0, scene = '', game = '';

    const picture = canvas => new Promise(done => canvas.toBlob(b => done(b ? `url(${URL.createObjectURL(b)})` : ''), 'image/webp', 0.9));
    addEventListener('view', async e => {
      const mine = ++shown, url = await picture(e.detail.canvas), old = scene;
      if (mine !== shown) return; // another place was picked meanwhile
      scene = url;
      row.style.setProperty('--scene', scene);
      if (old) setTimeout(() => URL.revokeObjectURL(old.slice(4, -1)), 2000);
    });
    // The playing field of the real Sling Birds screen, without the buttons around it.
    async function field() {
      if (game) return;
      const img = new Image(), c = Object.assign(document.createElement('canvas'), { width: 1824, height: 818 });
      img.src = birds.src;
      try { await img.decode(); const k = img.naturalWidth / 1920; c.getContext('2d').drawImage(img, 48 * k, 178 * k, 1824 * k, 818 * k, 0, 0, 1824, 818); game = await picture(c); row.style.setProperty('--game', game); } catch (e) { /* the view stays in the windows */ }
    }

    const glow = (pane, wait = 0) => { pane.classList.remove('glow'); void pane.offsetWidth; pane.style.setProperty('--wait', `${wait}ms`); pane.classList.add('glow'); };
    function count() {
      panes.forEach((p, i) => { const on = i < points; if (on && !p.classList.contains('lit') && points > START) glow(p); p.classList.toggle('lit', on); });
      tally.textContent = `${points} of ${NEED} points`;
      row.setAttribute('aria-label', `Ten windows, one for each point. ${points === NEED ? 'All ten' : points} are lit.`);
    }
    function question() {
      const card = CARDS[turn++ % CARDS.length], all = [card.right, ...card.wrong];
      for (let i = all.length - 1; i; i--) { const j = Math.floor(Math.random() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
      ask.textContent = card.ask;
      say.textContent = '';
      next.hidden = true;
      answers.replaceChildren(...all.map(text => {
        const b = Object.assign(document.createElement('button'), { type: 'button', textContent: text });
        b.onclick = () => { if (next.hidden) answer(card, b); };
        return b;
      }));
    }
    function answer(card, picked) {
      const ok = picked.textContent === card.right;
      for (const b of answers.children) {
        if (b === picked) b.setAttribute('aria-disabled', 'true'); else b.disabled = true; // the pressed one keeps the keyboard's place
        if (b.textContent === card.right) b.classList.add('right'); else if (b === picked) b.classList.add('miss');
      }
      if (ok) { points++; count(); }
      if (points === NEED - 1) field();
      const left = NEED - points;
      say.textContent = !ok ? `Not quite. ${card.fact} No point this time. Try the next one.` : left ? `Yes, that’s a point. ${left} more to go.` : 'Yes, that’s ten points, enough for 15 minutes of games.';
      next.textContent = left ? 'Next question' : 'Play for 15 minutes';
      next.hidden = false;
    }
    async function play() {
      next.disabled = true;
      await field();
      next.disabled = false;
      row.classList.add('open');
      // One after another, each window flashes and the game is behind it.
      panes.forEach((p, i) => { glow(p, i * 70); setTimeout(() => p.classList.toggle('game', row.classList.contains('open')), still ? 0 : i * 70 + 180); });
      row.setAttribute('aria-label', 'The ten windows have joined into one picture: the game Sling Birds.');
      quiz.classList.add('won');
      ask.textContent = 'The games are open';
      say.textContent = 'Maya’s ten points bought 15 minutes. When the time is up, the game saves and closes.';
      next.textContent = 'Start again';
      tally.textContent = 'Playing Sling Birds';
      let seconds = 900;
      const tick = () => { clock.textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`; if (seconds) seconds--; };
      tick();
      clock.hidden = false;
      timer = setInterval(() => { if (!document.hidden) tick(); }, 1000);
    }
    function again() {
      clearInterval(timer);
      clock.hidden = true;
      quiz.classList.remove('won');
      row.classList.remove('open');
      panes.forEach(p => p.classList.remove('glow', 'game'));
      points = START;
      count();
      question();
    }
    next.onclick = async () => {
      if (row.classList.contains('open')) again(); else if (points === NEED) await play(); else question();
      ask.focus({ preventScroll: true });
    };
    $('.plain').hidden = true;
    quiz.hidden = false;
    question();
  }
}
