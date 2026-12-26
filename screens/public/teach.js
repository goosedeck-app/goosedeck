// The teacher: shows and reads a few cards, then asks about them. Missed questions come back at the end, after the card is shown again.
const teach = (() => {
  const AGES = ['a4', 'a6', 'a8', 'a10'], AT_ONCE = [1, 2, 3, 5]; // how many cards to learn before the questions
  const lists = {};
  // The languages to learn are all of them but the one the app is in, which the questions use.
  const LANGS = { en: 1, fr: 2, es: 3, pl: 4 }, TONGUES = { english: 'en', french: 'fr', spanish: 'es', polish: 'pl' };
  function phrases(subject, level) {
    const to = TONGUES[subject], mine = LANGS[LANG];
    return PHRASES[AGES[level]].trim().split(/^# /m).filter(Boolean).map((text, l) => {
      const [head, ...lines] = text.trim().split('\n').map(x => x.split('|').map(y => y.trim()));
      const rows = lines.map((r, i) => ({ pic: r[0], own: r[mine], word: r[LANGS[to]], clip: `${to}-${AGES[level]}-${l}-${i}` }));
      return { icon: head[0], name: head[mine], cards: rows.map((r, i) => {
        const others = [1, 2, 3].slice(0, level ? 3 : 2).map(n => rows[(i + n) % rows.length]), meaning = i % 2 === 1;
        return { ...r, to, fact: `${r.own} = ${r.word}`, meaning, ask: tr(meaning ? `What does “${r.word}” mean?` : `How do you say “${r.own}”?`), key: `${to}: ${r.own}`,
          right: meaning ? r.own : r.word, wrong: others.map(o => (meaning ? o.own : o.word)) };
      }) };
    });
  }
  function lessons(subject, level) {
    const key = `${subject} ${level}`;
    return lists[key] ??= TONGUES[subject] ? phrases(subject, level) : LESSONS[subject][AGES[level]].trim().split(/^# /m).filter(Boolean).map(text => {
      const [head, ...lines] = text.trim().split('\n'), [icon, ...name] = head.split(' ');
      return { icon, name: name.join(' '), cards: lines.map(l => { const [pic, fact, ask, right, ...wrong] = l.split('|').map(x => x.trim()); return { pic, fact, ask, right, wrong }; }) };
    });
  }
  const stars = n => '★'.repeat(n) + '☆'.repeat(3 - n);

  // Reading aloud is on by itself for ages 4 to 7, who may not read yet.
  let sound = null, choice = null;
  const tongue = () => TONGUES[arcade.active], can = () => (tongue() ? tongue() === 'en' ? arcade.speaks : arcade.clips.includes(tongue()) : arcade.speaks);
  const loud = () => can() && (choice ?? (Boolean(tongue()) || arcade.level < 2));
  function hush() { if (sound) { sound.pause(); sound.removeAttribute('src'); sound = null; } }
  // Words in another language come from recordings: the display's own voice only speaks English.
  function say(text, card) {
    hush();
    if (tongue() && !card) return;
    if (card?.to === 'en') text = card.word;
    sound = new Audio(card && card.to !== 'en' ? `/say-${card.clip}.mp3` : `/say/lesson?text=${encodeURIComponent(text.replace(/\p{Extended_Pictographic}|\uFE0F|\u200D/gu, '').replace('H₂O', 'H 2 O').replace(/\s+/g, ' ').trim())}`);
    sound.ontimeupdate = wake;
    sound.play().catch(() => {});
  }

  function subject(id) {
    let host, plan = null, at = 0, lesson = null, misses = 0, firsts = 0, timer, missed = false;
    const review = { icon: '🔁', name: 'Mixed review' };
    function reset() { clearTimeout(timer); hush(); plan = null; }
    function begin(chosen) {
      lesson = chosen;
      at = misses = firsts = 0;
      missed = false;
      if (chosen === review) plan = learn.shuffle(lessons(id, arcade.level).flatMap(l => l.cards)).slice(0, 8).map(card => ({ card, ask: true }));
      else {
        plan = [];
        for (let i = 0, n = AT_ONCE[arcade.level]; i < chosen.cards.length; i += n) {
          const some = chosen.cards.slice(i, i + n);
          plan.push(...some.map(card => ({ card })), ...learn.shuffle(some).map(card => ({ card, ask: true })));
        }
      }
      draw();
    }
    function next() { clearTimeout(timer); at++; missed = false; draw(); }
    const speaker = (text, card) => (can() ? [button('soft', () => say(text, card), card ? '🔊 Listen' : '🔊 Read it to me')] : []);

    function menu() {
      const list = lessons(id, arcade.level), done = arcade.stars(id);
      stats({ Stars: `${done.reduce((a, b) => a + b, 0)}/${list.length * 3}` });
      host.replaceChildren(el('div', 'lessons',
        ...list.map((l, i) => button(done[i] ? 'done' : '', () => begin(l), el('i', '', l.icon), el('span', '', l.name), el('small', '', stars(done[i] ?? 0)))),
        button('review', () => begin(review), el('i', '', review.icon), el('span', '', review.name), el('small', '', 'Questions from every lesson'))));
    }
    function finish() {
      const total = lesson.cards?.length ?? plan.filter(s => !s.again).length, won = misses ? misses < 3 ? 2 : 1 : 3, which = lessons(id, arcade.level).indexOf(lesson);
      if (which >= 0) arcade.learned(id, which, won);
      const words = `${['', 'Good work!', 'Great job!', 'Perfect!'][won]} You got ${firsts} of ${total} on the first try.`;
      stats({});
      host.replaceChildren(el('div', 'teach end', el('div', 'pic', '⭐'), ...(which < 0 ? [] : [el('div', 'stars', stars(won))]), el('div', 'fact', words),
        el('div', 'both', button('soft', () => { reset(); menu(); }, 'More lessons'), button('soft go', () => begin(lesson), 'Do it again'))));
      if (loud()) say(words);
    }
    function draw() {
      if (!plan) return menu();
      if (at >= plan.length) return finish();
      const { card, ask } = plan[at], spoken = card.word && card;
      stats({ [ask ? 'Question' : 'Learn']: `${at + 1}/${plan.length}` });
      if (!ask) {
        host.replaceChildren(el('div', 'teach', el('div', 'pic', card.pic), card.word ? el('div', 'fact keep', el('div', 'word', card.word), el('div', 'muted', card.own)) : el('div', 'fact keep', card.fact), el('div', 'both', ...speaker(card.fact, spoken), button('soft go', next, 'Next ›'))));
        return loud() && say(card.fact, spoken);
      }
      const hint = el('div', 'hint'), options = learn.shuffle([card.right, ...card.wrong]), words = arcade.level ? card.ask : `${card.ask} ${options.join('? ')}?`;
      let over = false;
      const buttons = options.map(text => {
        const b = button('', () => {
          if (over) return;
          const ok = text === card.right;
          b.classList.add(ok ? 'good' : 'miss');
          if (!ok) {
            b.disabled = true;
            if (!missed) { missed = true; misses++; if (!plan[at].again) plan.push({ card, ask: true, again: true }); }
            hint.replaceChildren(el('div', 'keep', tr(`Not quite. ${card.fact}`)));
            return loud() && say(`Not quite. ${card.fact}`, spoken);
          }
          over = true;
          if (!missed && !plan[at].again) { firsts++; arcade.earn(card.key ?? card.ask); }
          const well = learn.one(['Yes!', 'Great!', 'You got it!', 'Super!', 'Well done!']);
          hint.replaceChildren(el('div', 'yes', well));
          if (loud()) say(well, spoken); else hush();
          timer = setTimeout(next, 1500);
        }, text);
        return b;
      });
      host.replaceChildren(el('div', 'teach', el('div', 'ask keep', card.ask), el('div', 'answers keep', ...buttons), el('div', 'both', ...(card.word && !card.meaning ? [] : speaker(words, spoken))), hint));
      if (loud() && (!card.word || card.meaning)) say(words, spoken); else hush(); // the sound would give the answer away
    }
    return {
      playing: false, reset,
      start(h) { host = h; clearTimeout(timer); draw(); },
      stop() { clearTimeout(timer); hush(); },
    };
  }
  return {
    subject, lessons, stars, hush, TONGUES,
    get can() { return can(); },
    get loud() { return loud(); },
    turn() { choice = !loud(); hush(); return choice; },
  };
})();
