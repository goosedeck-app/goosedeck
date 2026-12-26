// The Games screen: a menu, plus Snake, 2048, Memory and Tic-tac-toe. Brick Breaker is in game.js, the pixel games in retro.js, and the lessons in teach.js.
function stats(values) {
  fill('#hud', ...Object.entries(values).map(([name, value]) => el('span', '', el('small', 'muted', name), ' ', el('b', '', String(value)))));
}
// Calls move(dx, dy) with one step per swipe, as soon as the direction is clear.
function onSwipe(node, move) {
  let from = null;
  node.addEventListener('pointerdown', e => { from = [e.clientX, e.clientY]; });
  node.addEventListener('pointermove', e => {
    if (!from) return;
    const dx = e.clientX - from[0], dy = e.clientY - from[1];
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 28) return;
    from = null;
    if (Math.abs(dx) > Math.abs(dy)) move(Math.sign(dx), 0); else move(0, Math.sign(dy));
  });
}

const snake = (() => {
  // By level: a smaller field with bigger squares is easier. On Easy the snake goes through walls.
  const FIELDS = [[16, 8], [20, 10], [26, 13]], PACE = [[380, 4, 230], [240, 3, 130], [170, 2, 80]];
  let COLS = 26, ROWS = 13, swiped = 0, body, dir, turns, food, state = 'new', timer, ctx, size, note;
  const at = (x, y, cells = body) => cells.some(b => b[0] === x && b[1] === y);
  function placeFood() {
    do food = [Math.floor(Math.random() * COLS), Math.floor(Math.random() * ROWS)]; while (at(...food));
  }
  function reset() {
    [COLS, ROWS] = FIELDS[arcade.level];
    const y = Math.floor(ROWS / 2);
    body = [[5, y], [4, y], [3, y]];
    dir = [1, 0];
    turns = [];
    placeFood();
    state = 'ready';
    arcade.fresh();
  }
  function draw(message) {
    const cell = (x, y, color, r) => { ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(x * size + 1.5, y * size + 1.5, size - 3, size - 3, r); ctx.fill(); };
    ctx.clearRect(0, 0, COLS * size, ROWS * size);
    cell(...food, '#F5C4B3', size / 2);
    body.forEach(([x, y], i) => cell(x, y, i ? '#9FE1CB' : '#E6F1FB', size / 4));
    note.textContent = message || '';
    stats({ Length: body.length, Best: arcade.best(body.length) });
  }
  function step() {
    dir = turns.shift() || dir;
    let x = body[0][0] + dir[0], y = body[0][1] + dir[1];
    if (!arcade.level) { x = (x + COLS) % COLS; y = (y + ROWS) % ROWS; }
    const ate = x === food[0] && y === food[1];
    const next = ate ? body : body.slice(0, -1); // the tail moves out of the way
    if (x < 0 || y < 0 || x >= COLS || y >= ROWS || at(x, y, next)) {
      state = 'over';
      draw();
      return arcade.finish(note, 'Game over – tap to play again');
    }
    body = [[x, y], ...next];
    if (ate) placeFood();
    draw();
    const [slow, gain, fast] = PACE[arcade.level];
    timer = setTimeout(step, Math.max(fast, slow - body.length * gain));
  }
  function turn(x, y) {
    if (state !== 'playing') return;
    swiped = performance.now();
    const last = turns[turns.length - 1] || dir;
    if (x !== -last[0] || y !== -last[1]) turns.push([x, y]); // no doubling straight back
  }
  return {
    get playing() { return state === 'playing'; },
    reset,
    get score() { return body && body.length > 3 ? body.length : 0; },
    start(host) {
      if (state === 'new' || state === 'over') reset();
      const canvas = el('canvas', '');
      note = el('div', 'message');
      host.replaceChildren(canvas, note);
      size = Math.floor(Math.min(host.clientWidth / COLS, host.clientHeight / ROWS));
      canvas.width = COLS * size;
      canvas.height = ROWS * size;
      canvas.className = 'field';
      ctx = canvas.getContext('2d');
      draw(state === 'paused' ? 'Paused – tap to carry on' : 'Tap to start. Swipe, or tap the side you want to go to');
      onSwipe(note, turn);
      note.onclick = e => {
        if (state === 'playing') {
          if (performance.now() - swiped < 300) return; // the end of a swipe
          // A tap turns the snake towards that side of its head.
          const box = canvas.getBoundingClientRect(), last = turns.at(-1) || dir;
          const dx = e.clientX - box.left - (body[0][0] + 0.5) * size, dy = e.clientY - box.top - (body[0][1] + 0.5) * size;
          return last[0] ? turn(0, Math.sign(dy)) : turn(Math.sign(dx), 0);
        }
        if (state === 'over') reset();
        state = 'playing';
        clearTimeout(timer);
        step();
      };
    },
    stop() { clearTimeout(timer); if (state === 'playing') state = 'paused'; },
  };
})();

const merge = (() => {
  // Easy has a bigger board; Medium never adds a 4.
  let N = 4, grid, score, host, fresh;
  function add() {
    const empty = grid.flatMap((v, i) => (v ? [] : [i]));
    fresh = empty[Math.floor(Math.random() * empty.length)];
    grid[fresh] = arcade.level < 2 || Math.random() < 0.9 ? 2 : 4;
  }
  function reset() { N = arcade.level ? 4 : 5; grid = Array(N * N).fill(0); score = 0; add(); add(); arcade.fresh(); }
  // The cells of each line, starting from the edge the tiles slide towards.
  const lines = (x, y) => [...Array(N).keys()].map(a => [...Array(N).keys()].map(b => (x ? a * N + (x > 0 ? N - 1 - b : b) : (y > 0 ? N - 1 - b : b) * N + a)));
  function slide(x, y) {
    const before = grid.join();
    for (const line of lines(x, y)) {
      const tiles = line.map(i => grid[i]).filter(Boolean);
      for (let i = 0; i < tiles.length - 1; i++) {
        if (tiles[i] === tiles[i + 1]) { tiles[i] *= 2; score += tiles[i]; tiles.splice(i + 1, 1); }
      }
      line.forEach((cell, i) => { grid[cell] = tiles[i] || 0; });
    }
    if (grid.join() !== before) add();
    draw();
  }
  const stuck = () => grid.every((v, i) => v && (i % N === N - 1 || grid[i + 1] !== v) && (i >= N * (N - 1) || grid[i + N] !== v));
  function draw() {
    const board = el('div', N === 5 ? 'merge five' : 'merge', ...grid.map((v, i) => {
      const tile = el('div', `tile${i === fresh ? ' fresh' : ''}`, v ? String(v) : '');
      if (v) tile.dataset.level = Math.min(11, Math.log2(v));
      return tile;
    }));
    const over = stuck();
    host.replaceChildren(board, el('div', 'message'));
    stats({ Score: score, Best: arcade.best(score) });
    if (!over) return;
    host.lastChild.onclick = () => { reset(); draw(); };
    arcade.finish(host.lastChild, 'No moves left – tap to play again');
  }
  return {
    playing: false, reset,
    get score() { return score || 0; },
    start(h) {
      host = h;
      if (!grid) reset();
      draw();
      const pad = host.parentNode;
      if (!pad.dataset.swipes) { pad.dataset.swipes = 'on'; onSwipe(pad, (x, y) => { if (arcade.active === 'merge') slide(x, y); }); }
    },
    stop() {},
  };
})();

// Turn over two cards at a time to find pairs. `deck` makes the cards for a level: two cards that match share a key.
function pairsGame(id, deck) {
  const COLUMNS = { 12: 4, 16: 6, 18: 6, 24: 8 };
  let cards, moves, up, busy, host, paid;
  function reset() {
    cards = learn.shuffle(deck(arcade.level)).map(c => ({ ...c, found: false }));
    moves = 0; up = []; busy = paid = false;
    arcade.fresh();
  }
  function pick(card) {
    if (busy || card.found || up.includes(card)) return;
    up.push(card);
    if (up.length === 2) {
      moves++;
      if (up[0].key === up[1].key) { up.forEach(c => { c.found = true; }); up = []; }
      else {
        const round = cards;
        busy = true;
        setTimeout(() => { if (round === cards) { up = []; busy = false; if (arcade.active === id) draw(); } }, [1500, 1100, 900, 1300][arcade.level]);
      }
    }
    draw();
  }
  function draw() {
    const done = cards.every(c => c.found);
    const board = el('div', 'memory', ...cards.map(c => {
      const b = el('button', `${c.found ? 'found' : up.includes(c) ? 'open' : ''}${id === 'match' ? ' sum' : ''}`, c.found || up.includes(c) ? c.face : '');
      b.onclick = () => pick(c);
      return b;
    }));
    board.style.gridTemplateColumns = `repeat(${COLUMNS[cards.length]}, ${cards.length > 18 ? 10 : 12}vw)`;
    host.replaceChildren(board, el('div', 'message'));
    stats({ Moves: moves, Best: Math.min(arcade.best() || Infinity, done ? moves : Infinity).toString().replace('Infinity', '–') });
    if (!done) return;
    if (id === 'match' && !paid) { paid = true; arcade.earn('', 5); }
    host.lastChild.onclick = () => { reset(); draw(); };
    arcade.finish(host.lastChild, `Done in ${moves} moves – tap to play again`);
  }
  return { playing: false, reset, get score() { return cards && cards.every(c => c.found) ? moves : 0; }, start(h) { host = h; if (!cards) reset(); draw(); }, stop() {} };
}
const ANIMALS = ['🐶', '🐱', '🦊', '🐸', '🐼', '🦁', '🐙', '🦋', '🍓', '🍕', '🚀', '⚽'];
const memory = pairsGame('memory', level => { const f = ANIMALS.slice(0, [6, 9, 12][level]); return [...f, ...f].map(face => ({ face, key: face })); });
const match = pairsGame('match', level => learn.deck(level));

const tictactoe = (() => {
  const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  const wins = { X: 0, O: 0 };
  let cells, turn, first = 'O', host, timer;
  const wonBy = mark => LINES.some(l => l.every(n => cells[n] === mark));
  // The computer plays O: anywhere on Easy; on Medium it blocks and finishes lines; on Hard it also takes the best squares.
  function computer() {
    const free = cells.flatMap((m, i) => (m ? [] : [i])), level = arcade.level;
    const ends = mark => free.find(i => { cells[i] = mark; const yes = wonBy(mark); cells[i] = ''; return yes; });
    let i = level ? ends('O') ?? ends('X') : undefined;
    if (i === undefined && level === 2 && Math.random() < 0.85) i = [4, 0, 2, 6, 8].find(n => free.includes(n));
    play(i ?? learn.one(free));
  }
  function play(i) {
    cells[i] = turn;
    if (wonBy(turn)) { wins[turn]++; arcade.won(turn === 'X' ? 0 : 1); }
    turn = turn === 'X' ? 'O' : 'X';
    draw();
  }
  function round() { cells = Array(9).fill(''); first = first === 'X' ? 'O' : 'X'; turn = first; }
  function reset() { wins.X = wins.O = 0; first = 'O'; round(); }
  function draw() {
    const line = LINES.find(([a, b, c]) => cells[a] && cells[a] === cells[b] && cells[a] === cells[c]);
    const over = line || cells.every(Boolean);
    host.replaceChildren(el('div', 'ttt', ...cells.map((mark, i) => {
      const b = el('button', `${mark}${line && line.includes(i) ? ' win' : ''}`, mark);
      b.onclick = () => {
        if (!mark && !over && !(turn === 'O' && arcade.players[1] === 'Computer')) play(i);
      };
      return b;
    })), el('div', 'message'));
    const [x, o] = arcade.players, name = mark => (mark === 'X' ? x : o);
    stats({ Turn: over ? '–' : `${name(turn)} (${turn})`, [`${x} ✕`]: wins.X, [`${o} ◯`]: wins.O });
    clearTimeout(timer);
    if (!over) { if (turn === 'O' && o === 'Computer') timer = setTimeout(computer, 700); return; }
    host.lastChild.onclick = () => { round(); draw(); };
    arcade.finish(host.lastChild, `${line ? `${name(cells[line[0]])} wins` : 'It’s a draw'} – tap for the next round`);
  }
  return { playing: false, reset, start(h) { host = h; if (!cells) round(); draw(); }, stop() { clearTimeout(timer); } };
})();

// The menu, who's playing at what level, and each game's top 5 (kept by the server, so they survive a restart).
const arcade = (() => {
  const skill = (...notes) => [['easy', 'Easy'], ['medium', 'Medium'], ['hard', 'Hard']].map(([id, name], i) => ({ id, name, note: notes[i] }));
  const ages = (...notes) => [['a4', 'Ages 4–5'], ['a6', 'Ages 6–7'], ['a8', 'Ages 8–9'], ['a10', 'Ages 10–12']].map(([id, name], i) => ({ id, name, note: notes[i] }));
  const GAMES = {
    snake: { name: 'Snake', group: 'Arcade', icon: ['M3 18h11a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h9', 'M20.5 6v.1'], play: snake, unit: 'long', levels: skill('Slow, and walls are safe', 'A bit faster. Mind the walls', 'Fast and tricky') },
    bricks: { name: 'Brick Breaker', group: 'Arcade', icon: ['M3 5h5M10 5h5M17 5h4M3 9h3M8 9h6M16 9h5M8 20h8', 'M13 13.2v.1'], levels: skill('Slow ball, big paddle, 6 lives', 'Medium ball, 4 lives', 'Fast ball, 3 lives'),
      play: { start: () => game.open(), stop: () => game.close(), reset: () => game.reset(), get score() { return game.score; } } },
    birds: { name: 'Sling Birds', group: 'Arcade', icon: ['M4 14a5 5 0 0 1 9-3l5 1.500-4 2.500a5 5 0 0 1-10-1z', 'M10 12.300v.1M4 8l3 2M5 5l3.500 4'], play: retro.birds, levels: skill('5 birds, a long aiming line', '4 birds, a short aiming line', '3 birds, hardly any line') },
    hoops: { name: 'Basketball', group: 'Arcade', icon: ['M12 3a9 9 0 1 0 .1 0M3 12h18M12 3v18', 'M5.500 5.800c4 3.500 4 9 0 12.500M18.500 5.800c-4 3.500-4 9 0 12.500'], play: retro.hoops, unit: 'points', levels: skill('A big, still hoop. Just aim', 'The hoop moves. Mind your power', 'A fast hoop and a small target') },
    batter: { name: 'Baseball', group: 'Arcade', icon: ['M12 3a9 9 0 1 0 .1 0', 'M6 5.500c3 4 3 9 0 13M18 5.500c-3 4-3 9 0 13'], play: retro.batter, unit: 'runs', levels: skill('Slow pitches', 'Curveballs, and some you should leave', 'Fast pitches. Watch closely') },
    memory: { name: 'Memory', group: 'Puzzles and art', icon: ['M4 7h9v13H4z', 'M9 4h11v13h-4'], play: memory, unit: 'moves', low: true, levels: skill('6 pairs', '9 pairs', '12 pairs') },
    tictactoe: { name: 'Tic-tac-toe', group: 'Puzzles and art', icon: ['M9 3v18M15 3v18M3 9h18M3 15h18'], play: tictactoe, unit: 'wins', seats: ['Who’s X?', 'Who’s O?'], levels: skill('The computer guesses', 'The computer blocks you', 'The computer plays well') },
    merge: { name: '2048', group: 'Puzzles and art', icon: ['M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z'], play: merge, levels: skill('A bigger board', 'The normal board, only 2s', 'The normal board, 2s and 4s') },
    paint: { name: 'Color by Number', group: 'Puzzles and art', quiet: true, icon: ['M12 3a9 9 0 1 0 0 18c1.500 0 2-1 1.500-2.200-.6-1.500.3-2.800 2-2.800H18a3 3 0 0 0 3-3.300C20.600 6.700 16.800 3 12 3z', 'M7.500 11v.1M10 7.300v.1M14.500 7.300v.1M17 10.500v.1'], play: paint, levels: skill('Big shapes, a few colors', 'More shapes, more colors', 'Small shapes, lots of colors') },
    geography: { name: 'Geography', group: 'Our world', lessons: true, icon: ['M12 3a9 9 0 1 0 .1 0M3 12h18', 'M12 3c-5 5-5 13 0 18M12 3c5 5 5 13 0 18'], play: teach.subject('geography'), levels: ages('Land, water and where animals live', 'Continents, oceans and Canada', 'Capitals, countries and records', 'The moving Earth, climate and people') },
    science: { name: 'Science', group: 'Our world', lessons: true, icon: ['M9 3h6M10 3v6l-5.500 9.500A1.700 1.700 0 0 0 6 21h12a1.700 1.700 0 0 0 1.500-2.500L14 9V3', 'M7.500 15h9M11 18v.1'], play: teach.subject('science'), levels: ages('Animals, plants, my body and the sky', 'Solids, life cycles, forces and space', 'Planets, food chains, water and energy', 'Cells, atoms, motion and fossils') },
    history: { name: 'History', group: 'Our world', lessons: true, icon: ['M3 9l9-5 9 5zM5 9v9M10 9v9M14 9v9M19 9v9M3 20h18'], play: teach.subject('history'), levels: ages('Long ago, first peoples and special days', 'Egypt, castles, Canada and inventions', 'Greece and Rome, explorers, building Canada', 'First civilizations, big changes, war and rights') },
    ...Object.fromEntries([['french', 'French'], ['spanish', 'Spanish'], ['polish', 'Polish'], ['english', 'English']].filter(([id]) => teach.TONGUES[id] !== LANG).map(([id, name]) => [id, { name, group: 'Languages', lessons: true,
      icon: ['M4 5h12v9H9l-3.500 3v-3H4z', 'M7.500 8.500h5M7.500 11h3M18.500 9H20v8h-1.500v3L15 17h-3'], play: teach.subject(id), levels: ages('First words', 'More words and short phrases', 'Everyday sentences', 'Real conversations') }])),
    hangman: { name: 'Hangman', group: 'Math and words', icon: ['M4 21h9M7 21V3h9v3', 'M16 6a2.2 2.2 0 1 0 .1 0M16 10.5v5M16 12l-2.5 2M16 12l2.5 2M16 15.5l-2 4M16 15.5l2 4'], play: learn.hangman, unit: 'words', levels: skill('Short words with a picture', 'Longer words with a clue', 'Big words, fewer misses') },
    quiz: { name: 'Math Quiz', group: 'Math and words', icon: ['M7 4v6M4 7h6M15 7h5M5 15l4 4M9 15l-4 4M15 17h5M17.5 14v.1M17.5 20v.1'], play: learn.quiz, unit: 'points', levels: ages('Counting and adding to 10', 'Adding and taking away to 20', 'Times tables, dividing, bigger sums', 'Fractions, percent, negatives') },
    make: { name: 'Make the Number', group: 'Math and words', icon: ['M4 5h6v6H4zM14 5h6v6h-6zM4 17h7M7.5 14v6M15 15.5h6M15 18.5h6'], play: learn.make, unit: 'points', levels: ages('Two numbers, up to 10', 'Add up to 20', 'Three numbers, up to 100', 'Find what multiplies') },
    line: { name: 'Number Line', group: 'Math and words', icon: ['M2 17h20M5 15v4M12 15v4M19 15v4', 'M5 12q3.5-8 7 0q3.5-8 7 0'], play: learn.line, unit: 'points', levels: ages('Hop up to 10', 'Hop up to 20', 'Skip counting', 'Below zero') },
    pizza: { name: 'Pizza Fractions', group: 'Math and words', icon: ['M12 3a9 9 0 1 0 .1 0M12 12V3M12 12l7.8 4.5M12 12l-7.8 4.5', 'M15.5 8.5v.1M8.5 8.5v.1M12 16.5v.1'], play: learn.pizza, unit: 'points', levels: ages('Count the slices', 'Halves, thirds, quarters', 'Fifths, sixths, eighths', 'Equal fractions') },
    match: { name: 'Math Match', group: 'Math and words', icon: ['M3 7h8v12H3zM13 5h8v12h-8z', 'M7 11v4M5 13h4M15 10h4M15 13h4'], play: match, unit: 'moves', low: true, levels: ages('Numbers and apples', 'Adding pairs', 'Times table pairs', 'Fractions and percents') },
  };
  // The two sides of the Games screen, and what's on each.
  const SIDES = { play: ['Play', ['Arcade', 'Puzzles and art']], learn: ['Learn', ['Our world', 'Languages', 'Math and words']] };
  let active = null, everyone = [], boards = {}, run = '', side = 'play', progress = {}, speaks = false, clips = [];
  let picked = []; // who has been chosen so far
  const seated = {}; // who is playing each game, and at what level: { names, level }
  const seats = () => GAMES[active].seats ?? ['Who’s playing?'];
  const ready = () => Boolean(active && seated[active]);
  const solo = names => !GAMES[active].seats || names.includes('Computer'); // two people playing each other need no level

  // The last level each person used: one for each game, but the same age for all the lessons and math.
  const memo = name => `level ${name} ${GAMES[active].levels[0].id === 'a4' ? 'math' : active}`;
  function usual(name) { try { return Number(localStorage[memo(name)]) || 0; } catch (e) { return 0; } }
  // Scores from before there were levels were all played at today's Hard.
  function boardOf(id, names, level) {
    if (GAMES[id].seats) return names.includes('Computer') ? `${id}:${GAMES[id].levels[level].id}` : id;
    const { id: name } = GAMES[id].levels[level];
    return name === 'hard' ? id : `${id}:${name}`;
  }
  const board = () => boardOf(active, seated[active].names, seated[active].level);

  async function save(player, score) {
    if (player === 'Computer') return;
    const key = board();
    try { boards[key] = await send('score', { game: key, player, id: run, score }); } catch (e) { /* the old list stays */ }
  }
  // Saves the score so far. Safe to repeat: the same run is updated, not added again.
  async function keep() {
    if (ready() && !GAMES[active].seats && GAMES[active].play.score) await save(seated[active].names[0], GAMES[active].play.score);
  }
  const starsOf = (name, id, level) => Array.from({ length: 4 }, (_, i) => progress[name]?.[`${id}:${GAMES[id].levels[level].id}:${i}`] ?? 0);
  function top(key, title) {
    if (GAMES[active].lessons) {
      const rows = picked.length ? GAMES[active].levels.map((l, i) => [l.name, starsOf(picked[0], active, i)]) : everyone.map(name => [name, GAMES[active].levels.flatMap((_, i) => starsOf(name, active, i))]);
      return el('div', 'top', el('small', 'muted', picked.length ? `${picked[0]}’s stars` : 'Stars so far'), ...rows.map(([name, list]) => el('div', 'row', el('span', 'name', name), el('span', '', `★ ${list.reduce((a, b) => a + b, 0)}/${list.length * 3}`))));
    }
    if (GAMES[active].quiet) return el('div', 'muted', 'Take your time. Pictures you start are saved, so you can finish them later.');
    const { unit } = GAMES[active], list = boards[key] ?? [];
    return el('div', 'top', el('small', 'muted', title), ...(list.length ? list.map((s, i) =>
      el('div', `row${s.id && s.id === run ? ' now' : ''}`, el('span', 'place', String(i + 1)), el('span', 'name', s.player), el('span', '', s.score.toLocaleString(), ...(unit ? [el('small', 'muted', ` ${s.score === 1 ? unit.replace(/s$/, '') : unit}`)] : [])))) : [el('div', 'muted', 'No scores yet. Be the first!')]));
  }
  const levelName = () => (solo(seated[active].names) ? GAMES[active].levels[seated[active].level].name : '');
  let saved = Promise.resolve();
  async function finish(node, text) {
    const id = active;
    node.replaceChildren(el('div', '', text));
    node.dataset.text = text;
    await (GAMES[id].seats ? saved : keep());
    if (node.isConnected && active === id && ready() && node.dataset.text === text) node.append(top(board(), ['Top 5', levelName()].filter(Boolean).join(' · ')));
  }

  // Which side a game is on, and how old its level is for: Hangman's levels aren't ages, so they get one.
  const isPlay = id => SIDES.play[1].includes(GAMES[id].group), ageOf = level => (active === 'hangman' ? [1, 2, 3][level] : level);
  const away = to => { leave(); active = null; if (to) side = to; open(); };
  function wall(name) { fill('#players', parents.wall(name, () => { picked = []; open(); choose(name); }, () => away('learn'))); }
  // With the parental control on, children need time to play, and anyone else needs the PIN unless a child is playing too.
  async function choose(name) {
    if (parents.on && isPlay(active) && !(name === 'Computer' && picked.length)) { // only as the other player
      if (parents.kid(name)) { if (!parents.of(name).seconds) return wall(name); }
      else if (!picked.some(parents.kid)) { const id = active; if (!await parents.parent('Parent PIN') || active !== id) return; }
    }
    picked.push(name);
    if (picked.length < seats().length || solo(picked)) return open();
    begin(0);
  }
  function begin(level) {
    if (solo(picked)) { try { localStorage[memo(picked[0])] = level; } catch (e) { /* not remembered */ } }
    seated[active] = { names: picked, level };
    picked = [];
    GAMES[active].play.reset();
    open();
  }
  function drawPicker() {
    const { levels } = GAMES[active];
    if (picked.length === seats().length) {
      const last = usual(picked[0]);
      const cards = levels.map((l, i) => button(`card level${i === last ? ' last' : ''}`, () => begin(i), el('span', '', l.name), el('small', 'muted', !isPlay(active) && parents.tooEasy(picked[0], ageOf(i)) ? 'Just for practice: no points' : l.note)));
      return fill('#players', el('div', 'who', el('h2', '', `${picked[0]}, pick your level`), el('div', 'levels', ...cards)), el('aside', 'card', top(boardOf(active, picked, last), `Top 5 · ${levels[last].name}`)));
    }
    const names = [...(picked.length ? ['Computer'] : []), ...everyone.filter(name => name === 'Guest' || !picked.includes(name))];
    // Shows the first level that has scores.
    const keys = GAMES[active].seats ? [[active, 'Top 5']] : levels.map((l, i) => [boardOf(active, [], i), `Top 5 · ${l.name}`]);
    const [key, title] = keys.find(([k]) => boards[k]?.length) ?? keys[0];
    fill('#players', el('div', 'who', el('h2', '', seats()[picked.length]), el('div', 'faces', ...names.map(name => {
      const b = button('card', () => choose(name), el('i', '', name === 'Computer' ? '🤖' : name[0]), el('span', '', name));
      b.dataset.n = everyone.indexOf(name);
      return b;
    }))), el('aside', 'card', top(key, title)));
  }
  function open() {
    const g = GAMES[active], on = ready();
    $('#menu').hidden = $('#side').hidden = Boolean(g);
    $('#players').hidden = !g || on;
    $('#pad').hidden = !on || active === 'bricks';
    $('#bricks').hidden = !on || active !== 'bricks';
    $('#back').hidden = !g;
    $('#again').hidden = $('#who').hidden = !on;
    $('#gamename').textContent = g ? g.name : 'Games';
    $('#again').textContent = g?.lessons ? 'All lessons' : 'Restart';
    $('#aloud').hidden = !on || !g.lessons || !teach.can;
    if (on && g.lessons) voice();
    chip();
    $('#gamename').hidden = Boolean(on && (g.lessons || !$('#bank').hidden)); // room for the points or time left
    if (!on) fill('#hud');
    if (on) { $('#who').textContent = [seated[active].names.join(' & '), levelName()].filter(Boolean).join(' · '); g.play.start($('#play')); }
    else if (g) drawPicker();
  }
  function chip() {
    const name = ready() ? seated[active].names.find(parents.kid) : null, text = name ? parents.chip(name, isPlay(active)) : '';
    $('#bank').hidden = !text;
    $('#bank').textContent = text;
  }
  function voice() { $('#aloud').textContent = teach.loud ? '🔊' : '🔇'; $('#aloud').ariaLabel = teach.loud ? '🔊 Reading aloud' : '🔇 Not reading'; }
  function close() { if (ready()) { GAMES[active].play.stop(); keep(); } }
  function leave() { close(); delete seated[active]; picked = []; }
  // A grown-up's PIN is good for one sitting, so a child can't carry on with their game later.
  function rest() { close(); if (ready() && parents.on && isPlay(active) && !seated[active].names.some(parents.kid)) { delete seated[active]; return true; } }

  function drawMenu() {
    fill('#side', ...Object.entries(SIDES).map(([id, [name]]) => { const b = button('', () => { side = id; drawMenu(); }, name); b.ariaPressed = String(id === side); return b; }));
    fill('#menu', ...SIDES[side][1].map(group => el('section', side, el('small', 'muted', group), el('div', '',
      ...Object.entries(GAMES).filter(([, g]) => g.group === group).map(([id, g]) => button('card', () => { active = id; picked = []; open(); }, svg(g.icon), el('span', '', g.name)))))));
  }
  drawMenu();
  $('#back').onclick = () => away();
  $('#aloud').onclick = () => { teach.turn(); voice(); };
  $('#who').onclick = () => { leave(); open(); };
  $('#again').onclick = () => { close(); GAMES[active].play.reset(); open(); };
  poll('scores', 10, d => { everyone = d.players; boards = d.boards; progress = d.learned; speaks = d.speaks; clips = d.clips; parents.apply(d.parents); if (active && !ready() && !$('#players .wall')) drawPicker(); });
  return {
    open, close: rest, finish,
    rest() { if (rest()) open(); },
    fresh() { run = `${Date.now()}`; },
    won(seat) { saved = save(seated.tictactoe.names[seat], 1); },
    best: (score = 0) => { const first = boards[board()]?.[0]?.score ?? 0; return GAMES[active].low ? first : Math.max(score, first); },
    get player() { return seated[active]?.names[0]; },
    get level() { return seated[active]?.level ?? 0; },
    get players() { return seated.tictactoe?.names ?? ['X', 'O']; },
    get active() { return active; },
    get playing() { return game.playing || Boolean(GAMES[active]?.play.playing); },
    get speaks() { return speaks; },
    get clips() { return clips; },
    get people() { return everyone; },
    get playersNow() { return ready() && isPlay(active) ? seated[active].names : []; },
    // Shows the points or time left. When a child's time is up, the game is saved and closed.
    time(over) { if (!over) return chip(); const id = active; leave(); active = id; open(); wall(over); },
    earn(card = '', n = 1) { return parents.earn(seated[active].names[0], ageOf(seated[active].level), card, n); },
    stars: id => starsOf(seated[id].names[0], id, seated[id].level),
    // Keeps the best result for each lesson.
    async learned(id, lesson, stars) {
      const { names: [player], level } = seated[id], key = `${id}:${GAMES[id].levels[level].id}:${lesson}`;
      (progress[player] ??= {})[key] = Math.max(stars, progress[player][key] ?? 0);
      try { progress = await send('learned', { player, lesson: key, stars }); } catch (e) { /* shown now, but not kept */ }
    },
  };
})();
