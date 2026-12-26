// Hangman and the math games. Each math game asks 10 questions, and shows how to work one out after a miss.
const learn = (() => {
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const one = list => list[rnd(0, list.length - 1)];
  function shuffle(list) {
    const out = [...list];
    for (let i = out.length - 1; i > 0; i--) { const j = rnd(0, i); [out[i], out[j]] = [out[j], out[i]]; }
    return out;
  }
  const p = (...text) => el('div', '', ...text);

  // make(level) returns { ask, body(answer), right, help() }. body calls answer(true or false, its own hint if it has one).
  function lesson(make) {
    const TOTAL = 10;
    let host, n = 0, score = 0, streak = 0, missed, q, waiting = false, timer;
    function next() {
      const before = q?.ask;
      for (let i = 0; i < 20 && (!q || q.ask === before); i++) q = make(arcade.level);
      missed = false;
    }
    function reset() { clearTimeout(timer); waiting = false; n = score = streak = 0; q = null; next(); arcade.fresh(); }
    function advance() { waiting = false; n++; if (n < TOTAL) next(); draw(); }
    function hud() { stats({ Question: `${Math.min(n + 1, TOTAL)}/${TOTAL}`, Points: score, Best: arcade.best(score) }); }
    function draw() {
      hud();
      if (n >= TOTAL) {
        host.replaceChildren(el('div', 'message'));
        host.lastChild.onclick = () => { reset(); draw(); };
        return arcade.finish(host.lastChild, `All done! ${score} points – tap to play again`);
      }
      const hint = el('div', 'hint');
      const answer = (ok, own) => {
        if (waiting) return;
        if (!ok) {
          missed = true;
          streak = 0;
          return hint.replaceChildren(p('Not quite. Here’s how:'), own ?? q.help());
        }
        score += missed ? 3 : 10 + Math.min(streak, 5);
        if (!missed) { streak++; arcade.earn(); }
        waiting = true;
        hint.replaceChildren(el('div', 'yes', `${one(['Yes!', 'Great!', 'You got it!', 'Super!', 'Well done!'])} ${q.right}`));
        hud();
        timer = setTimeout(advance, missed ? 2600 : 1500);
      };
      host.replaceChildren(el('div', 'lesson', el('div', 'ask', q.ask), q.body(answer), hint));
    }
    return { playing: false, reset, get score() { return score; }, start(h) { host = h; if (!q) reset(); if (waiting) advance(); else draw(); }, stop() { clearTimeout(timer); } };
  }

  const THINGS = ['🍎', '⭐', '🐟', '🎈', '🍪', '🐞', '🌸', '🚗'];
  const group = (n, thing, from = 0) => el('span', 'group', ...Array.from({ length: n }, (_, i) => el('span', '', thing, ...(from ? [el('small', '', String(from + i))] : []))));
  const counting = (start, by, times) => Array.from({ length: times }, (_, i) => start + by * (i + 1)).join(', ');
  function choices(right, answer) {
    const near = shuffle([right - 2, right - 1, right + 1, right + 2, right + 3, right + 10, right - 10].filter(v => right < 0 || v >= 0)).slice(0, 3);
    return el('div', 'choices', ...shuffle([right, ...near]).map(v => {
      const b = button('', () => { b.classList.add(v === right ? 'good' : 'miss'); answer(v === right); }, String(v));
      return b;
    }));
  }
  const sum = (ask, right, help, show) => ({ ask: `${ask}`, right: `${ask.replace(' = ?', '')} = ${right}`, help, body: answer => el('div', 'stack', ...(show ? [show] : []), choices(right, answer)) });

  const QUIZ = [
    () => {
      const thing = one(THINGS);
      if (Math.random() < 0.4) {
        const n = rnd(2, 10);
        return { ...sum(`How many ${thing} are there?`, n, () => group(n, thing, 1), group(n, thing)), right: `There are ${n}.` };
      }
      const a = rnd(1, 5), b = rnd(1, 5);
      return sum(`${a} + ${b} = ?`, a + b, () => p('Count them all: ', group(a + b, thing, 1)), el('div', 'both', group(a, thing), '+', group(b, thing)));
    },
    () => {
      if (Math.random() < 0.5) {
        const a = rnd(2, 12), b = rnd(2, Math.min(9, 20 - a)), up = 10 - a;
        return sum(`${a} + ${b} = ?`, a + b, () => p(up > 0 && b > up ? `${a} + ${up} makes 10. Then ${b - up} more makes ${a + b}.` : `Start at ${a} and count up ${b}: ${counting(a, 1, b)}.`));
      }
      const a = rnd(6, 20), b = rnd(1, Math.min(9, a - 1));
      return sum(`${a} − ${b} = ?`, a - b, () => p(`Start at ${a} and count back ${b}: ${counting(a, -1, b)}.`));
    },
    () => {
      const kind = rnd(0, 2), a = rnd(2, 10), b = rnd(2, 10);
      if (kind === 0) return sum(`${a} × ${b} = ?`, a * b, () => el('div', 'stack', p(`${a} groups of ${b}. Count by ${b}s: ${counting(0, b, a)}.`), ...(a <= 4 ? [el('div', 'rows', ...Array.from({ length: a }, () => group(b, '🔵')))] : [])));
      if (kind === 1) return sum(`${a * b} ÷ ${a} = ?`, b, () => p(`How many ${a}s make ${a * b}? Count by ${a}s: ${counting(0, a, b)}. That’s ${b} of them.`));
      const x = rnd(11, 70), y = rnd(11, 99 - x), t = v => v - v % 10;
      return sum(`${x} + ${y} = ?`, x + y, () => p(`Tens first: ${t(x)} + ${t(y)} = ${t(x) + t(y)}. Then ones: ${x % 10} + ${y % 10} = ${x % 10 + y % 10}. Put them together: ${x + y}.`));
    },
    () => {
      const kind = rnd(0, 4), a = rnd(3, 9), b = rnd(3, 9);
      if (kind === 0) {
        const x = rnd(12, 49), t = x - x % 10;
        return sum(`${x} × ${a} = ?`, x * a, () => p(`Split ${x} up: ${t} × ${a} = ${t * a}, and ${x % 10} × ${a} = ${x % 10 * a}. Add them: ${x * a}.`));
      }
      if (kind === 1) {
        const [pc, parts, word] = one([[50, 2, 'half'], [25, 4, 'a quarter'], [10, 10, 'a tenth'], [20, 5, 'a fifth']]), whole = parts * rnd(2, 12);
        return sum(`${pc}% of ${whole} = ?`, whole / parts, () => p(`${pc}% is the same as ${word}. ${whole} ÷ ${parts} = ${whole / parts}.`));
      }
      if (kind === 2) {
        const [top, bottom] = one([[2, 3], [3, 4], [2, 5], [3, 5], [5, 6]]), each = rnd(2, 9);
        return sum(`${top}/${bottom} of ${bottom * each} = ?`, top * each, () => p(`Split ${bottom * each} into ${bottom} equal parts: ${each} in each. Then take ${top} of them: ${top} × ${each} = ${top * each}.`));
      }
      if (kind === 3) {
        const c = rnd(2, 12);
        return sum(`${c} + ${a} × ${b} = ?`, c + a * b, () => p(`Multiply before you add: ${a} × ${b} = ${a * b}. Then ${c} + ${a * b} = ${c + a * b}.`));
      }
      const x = rnd(2, 9), y = rnd(x + 1, 15);
      return sum(`${x} − ${y} = ?`, x - y, () => p(`Go back ${x} to reach 0. There are still ${y - x} to go, so you land on ${x - y}.`));
    },
  ];

  // Tap tiles that add up (or, for the oldest, multiply) to the target.
  function makeNumber(level) {
    const times = level === 3;
    let target, parts, range;
    if (times) { parts = [rnd(3, 12), rnd(3, 12)]; target = parts[0] * parts[1]; range = [2, 12]; }
    else if (level === 2) { target = rnd(40, 100); const a = rnd(8, Math.floor(target / 2)), b = rnd(5, Math.floor((target - a) / 2)); parts = [a, b, target - a - b]; range = [5, 45]; }
    else { target = level ? rnd(10, 20) : rnd(4, 10); const a = rnd(1, target - 1); parts = [a, target - a]; range = [1, level ? 12 : 9]; }
    const tiles = shuffle([...parts, ...Array.from({ length: (level ? 8 : 5) - parts.length }, () => rnd(...range))]);
    const sign = times ? ' × ' : ' + ', solved = `${parts.join(sign)} = ${target}`;
    let right = solved;
    return {
      ask: times ? `Tap two numbers that multiply to ${target}` : `Tap numbers that add up to ${target}`,
      get right() { return right; },
      help: () => p(solved),
      body(answer) {
        const on = new Set(), total = el('div', 'total', '\u00a0');
        let done = false;
        const all = tiles.map((v, i) => button('numtile', () => {
          if (done) return;
          if (on.has(i)) on.delete(i); else on.add(i);
          const used = [...on].map(k => tiles[k]), made = used.reduce((x, y) => (times ? x * y : x + y), times ? 1 : 0);
          total.textContent = used.length ? `${used.join(sign)}${used.length > 1 ? ` = ${made}` : ''}` : '\u00a0';
          if (made === target && used.length > 1) { done = true; right = `${used.join(sign)} = ${target}`; answer(true); }
          else if (times && used.length === 2) { on.clear(); answer(false, p(`${used.join(' × ')} is ${made}. We need ${target}. Try counting by one of the numbers to see if you land on ${target}.`)); }
          else if (!times && made > target) answer(false, p(`${made} is ${made - target} too many. Tap a number again to take it off.`));
          all.forEach((b, k) => b.classList.toggle('on', on.has(k)));
        }, String(v), ...(level ? [] : [el('small', '', '●'.repeat(v))])));
        return el('div', 'stack', el('div', 'tilesrow', ...all), total);
      },
    };
  }

  // Tap slices to show a fraction.
  function pizza(level) {
    let top, bottom, slices, ask, why;
    if (level === 0) {
      slices = bottom = rnd(4, 8); top = rnd(1, slices);
      ask = `Put pepperoni on ${top} ${top === 1 ? 'slice' : 'slices'}`;
      why = () => p(`Count as you tap: ${counting(0, 1, top)}. Then stop.`);
    } else {
      [top, bottom] = one(level === 1 ? [[1, 2], [1, 4], [2, 4], [3, 4], [1, 3], [2, 3]] : level === 2 ? [[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6], [3, 8], [5, 8], [7, 8]] : [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [5, 6]]);
      slices = level < 3 ? bottom : one([8, 12].filter(n => n % bottom === 0));
      ask = `Put pepperoni on ${top}/${bottom} of the pizza`;
      const each = slices / bottom;
      why = () => p(each === 1 ? `The bottom number says the pizza has ${bottom} equal slices. The top number says to cover ${top} of them.`
        : `There are ${slices} slices. ${slices} ÷ ${bottom} = ${each}, so 1/${bottom} is ${each} slices, and ${top}/${bottom} is ${top} × ${each} = ${top * each}.`);
    }
    const need = top * slices / bottom;
    return {
      ask, help: why, right: level ? `${top}/${bottom} is ${need} of ${slices} slices.` : `That’s ${need}.`,
      body(answer) {
        const box = el('div', 'pizza'), at = i => [100 + 90 * Math.sin(i / slices * 2 * Math.PI), 100 - 90 * Math.cos(i / slices * 2 * Math.PI)].map(v => v.toFixed(1)).join(' ');
        // Only numbers go into this markup.
        box.innerHTML = `<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="97"/>${Array.from({ length: slices }, (_, i) => {
          const mid = (i + 0.5) / slices * 2 * Math.PI, dot = (r, turn) => `<circle class="pep" cx="${(100 + r * Math.sin(mid + turn)).toFixed(1)}" cy="${(100 - r * Math.cos(mid + turn)).toFixed(1)}" r="7"/>`;
          return `<g><path d="M100 100L${at(i)}A90 90 0 0 1 ${at(i + 1)}Z"/>${dot(42, 0)}${dot(70, 0.14)}</g>`;
        }).join('')}</svg>`;
        box.querySelectorAll('g').forEach(g => { g.onclick = () => g.classList.toggle('on'); });
        return el('div', 'both', box, button('soft done', () => answer(box.querySelectorAll('g.on').length === need), 'Done'));
      },
    };
  }

  // A frog on a number line: tap where it lands.
  function numberLine(level) {
    let low = 0, high = [10, 20, 24, 10][level], start, by = 1, times;
    if (level === 2) { by = rnd(2, 6); times = rnd(2, Math.floor(24 / by)); start = 0; }
    else {
      if (level === 3) low = -10;
      times = rnd(2, level ? 8 : 4);
      const back = Math.random() < (level ? 0.5 : 0.3);
      by = back ? -1 : 1;
      start = back ? rnd(level === 3 ? low + times : times, level === 3 ? Math.min(high, 5) : high) : rnd(low, high - times);
    }
    const end = start + by * times, W = 1140, x = v => 40 + (v - low) / (high - low) * (W - 80);
    const ask = level === 2 ? `The frog starts at 0 and makes ${times} hops of ${by}. Where does it land?` : `The frog starts at ${start} and hops ${by > 0 ? 'forward' : 'back'} ${times}. Where does it land?`;
    const math = level === 2 ? `${times} × ${by} = ${end}` : `${start} ${by > 0 ? '+' : '−'} ${times} = ${end}`;
    const picture = hops => {
      const gap = (W - 80) / (high - low), arcs = hops ? Array.from({ length: times }, (_, i) => {
        const a = x(start + by * i), b = x(start + by * (i + 1));
        return `<path class="hop" d="M${a} 118Q${(a + b) / 2} ${118 - Math.min(90, 26 + Math.abs(b - a) * 0.7)} ${b} 118"/>`;
      }).join('') : '';
      return `<svg viewBox="0 0 ${W} 200"><path class="axis" d="M${x(low)} 130H${x(high)}"/>${arcs}${Array.from({ length: high - low + 1 }, (_, i) => low + i).map(v =>
        `<g data-v="${v}"><rect x="${x(v) - gap / 2}" y="60" width="${gap}" height="140"/><path class="axis" d="M${x(v)} 121v18"/><text x="${x(v)}" y="172">${v}</text></g>`).join('')}<text class="frog" x="${x(hops ? end : start)}" y="116">🐸</text></svg>`;
    };
    return {
      ask, right: math, help: () => p(`Count each hop: ${counting(start, by, times)}. So ${math}.`),
      body(answer) {
        const box = el('div', 'line');
        const draw = hops => {
          box.innerHTML = picture(hops);
          box.querySelectorAll('g[data-v]').forEach(g => { g.onclick = () => { const ok = Number(g.dataset.v) === end; if (ok) draw(true); answer(ok); if (!ok) draw(true); }; });
        };
        draw(false);
        return box;
      },
    };
  }

  // Pairs for Math Match: a question and its answer share a key.
  function deck(level) {
    const pairs = new Map();
    if (level === 0) for (let n = 1; n <= 6; n++) pairs.set(n, [String(n), '🍎'.repeat(n)]);
    else if (level === 3) for (const [a, b] of [['1/2', '50%'], ['1/4', '25%'], ['3/4', '75%'], ['1/5', '20%'], ['1/10', '10%'], ['2/5', '40%'], ['3/5', '60%'], ['4/5', '80%'], ['3/10', '30%']]) pairs.set(b, [a, b]);
    else while (pairs.size < (level === 1 ? 6 : 9)) {
      const a = rnd(2, 9), b = rnd(2, 9), v = level === 1 ? a + b : a * b;
      if (!pairs.has(v)) pairs.set(v, [level === 1 ? `${a} + ${b}` : `${a} × ${b}`, String(v)]);
    }
    return [...pairs].flatMap(([key, faces]) => faces.map(face => ({ face, key })));
  }

  const WORDS = [
    { cat: '🐱', dog: '🐶', sun: '☀️', bus: '🚌', pig: '🐷', cow: '🐮', bee: '🐝', egg: '🥚', hat: '🎩', key: '🔑', fish: '🐟', frog: '🐸', star: '⭐', moon: '🌙', cake: '🎂', tree: '🌳', bear: '🐻', duck: '🦆', lion: '🦁', ball: '⚽', boat: '⛵', bell: '🔔', book: '📖', milk: '🥛', corn: '🌽', bike: '🚲', door: '🚪', fox: '🦊' },
    { tiger: 'animal', horse: 'animal', zebra: 'animal', monkey: 'animal', rabbit: 'animal', turtle: 'animal', apple: 'food', pizza: 'food', banana: 'food', cookie: 'food', cheese: 'food', carrot: 'food', hockey: 'sport', soccer: 'sport', tennis: 'sport', school: 'place', beach: 'place', castle: 'place', planet: 'space', rocket: 'space', guitar: 'music', piano: 'music', winter: 'season', spring: 'season', yellow: 'colour', purple: 'colour', pencil: 'at school', robot: 'machine' },
    { elephant: 'animal', dinosaur: 'animal', crocodile: 'animal', butterfly: 'insect', penguin: 'bird', dolphin: 'sea animal', octopus: 'sea animal', chocolate: 'food', spaghetti: 'food', sandwich: 'food', pancakes: 'food', basketball: 'sport', baseball: 'sport', gymnastics: 'sport', toronto: 'city', chicago: 'city', australia: 'country', library: 'place', hospital: 'place', astronaut: 'job', firefighter: 'job', scientist: 'job', telescope: 'space', volcano: 'nature', rainbow: 'nature', snowflake: 'winter', umbrella: 'thing', trampoline: 'fun', multiply: 'math', triangle: 'math' },
  ];
  const hangman = (() => {
    const LIVES = [10, 8, 7];
    const PARTS = ['M10 190h110', 'M40 190V14', 'M40 14h84', 'M124 14v24', 'M124 38a19 19 0 1 0 .1 0M117 53v.1M131 53v.1M117 64q7 6 14 0', 'M124 76v54', 'M124 90l-26 20', 'M124 90l26 20', 'M124 130l-22 34', 'M124 130l22 34'];
    let host, bag = [], word, hint, tried, score = 0, over, timer, solved = false;
    function pick() {
      const words = WORDS[arcade.level];
      if (!bag.length || !words[bag[0]]) bag = shuffle(Object.keys(words));
      word = bag.pop();
      hint = words[word];
      tried = new Set();
      solved = false;
    }
    function reset() { clearTimeout(timer); bag = []; score = 0; over = false; pick(); arcade.fresh(); }
    function draw() {
      const misses = [...tried].filter(l => !word.includes(l)).length, left = LIVES[arcade.level] - misses;
      const shown = PARTS.slice(0, 10 - Math.max(0, left));
      over = left <= 0;
      stats({ 'Words in a row': score, 'Misses left': Math.max(0, left), Best: arcade.best(score) });
      const keys = [...'abcdefghijklmnopqrstuvwxyz'].map(l => {
        const b = button(tried.has(l) ? (word.includes(l) ? 'good' : 'miss') : '', () => {
          if (over || solved || tried.has(l)) return;
          tried.add(l);
          if ([...word].every(x => tried.has(x))) { solved = true; score++; arcade.earn(); timer = setTimeout(() => { pick(); draw(); }, 1600); }
          draw();
        }, l.toUpperCase());
        return b;
      });
      host.replaceChildren(el('div', 'hang', svg(shown, '0 0 170 200'),
        el('div', 'stack', el('div', 'letters', ...[...word].map(l => el('span', tried.has(l) ? 'got' : '', tried.has(l) || over ? l.toUpperCase() : ''))),
          el('div', solved ? 'yes' : 'clue', solved ? 'You got it!' : arcade.level ? `Clue: ${hint}` : hint)),
        el('div', 'keys', ...keys)), el('div', 'message'));
      if (!over) return;
      host.lastChild.onclick = () => { reset(); draw(); };
      arcade.finish(host.lastChild, `The word was ${word.toUpperCase()} – tap to play again`);
    }
    return { playing: false, reset, get score() { return score; }, start(h) { host = h; if (!word || over) reset(); else if (solved) pick(); draw(); }, stop() { clearTimeout(timer); } };
  })();

  return { hangman, quiz: lesson(level => QUIZ[level]()), make: lesson(makeNumber), pizza: lesson(pizza), line: lesson(numberLine), deck, shuffle, one };
})();
