// The Ideas page, as a demo: made-up ideas, votes and new ideas kept only in this browser. Live, these would come from GitHub Discussions.
{
  const board = document.querySelector('#board');
  if (board) {
    const STATUS = { new: 'New', considering: 'Considering', planned: 'Planned', building: 'Being built', done: 'Done' };
    const DAY = 864e5, now = Date.now();
    const SEED = [
      { id: 41, title: 'Make the display a Spotify speaker', details: 'Pick the Echo itself as the speaker in the Music remote, so it plays out loud without a phone.', votes: 128, status: 'building', comments: 23, age: 9 },
      { id: 37, title: 'Chore chart with photo check-off', details: 'Kids snap a photo of the clean room to tick off the chore and earn points.', votes: 96, status: 'planned', comments: 14, age: 21 },
      { id: 44, title: 'Bedtime countdown', details: 'A gentle timer on the screen that dims the lights and says goodnight.', votes: 81, status: 'considering', comments: 9, age: 6 },
      { id: 29, title: 'Weekly meal planner', details: 'Plan dinners for the week and add what’s missing to the shopping list.', votes: 74, status: 'planned', comments: 11, age: 34 },
      { id: 46, title: 'Read stories aloud', details: 'Picture books that the display reads in a warm voice, page by page.', votes: 63, status: 'considering', comments: 7, age: 3 },
      { id: 18, title: 'Calendar colours for each person', details: 'Show Mom, Dad and each kid in their own colour.', votes: 58, status: 'done', comments: 6, age: 60 },
      { id: 39, title: 'Shared photo albums from phones', details: 'Add an album once and new photos show up by themselves.', votes: 52, status: 'considering', comments: 12, age: 15 },
      { id: 47, title: 'Timers by voice while cooking', details: '“Set a timer for ten minutes” without touching the screen with messy hands.', votes: 33, status: 'new', comments: 2, age: 1 },
      { id: 22, title: 'French and Spanish lessons for kids', details: 'Short lessons in the Learn side, by age.', votes: 27, status: 'done', comments: 4, age: 48 },
    ];
    const saved = (k, d) => { try { return JSON.parse(localStorage[k] ?? 'null') ?? d; } catch { return d; } };
    const mine = saved('ideas.mine', []), voted = new Set(saved('ideas.voted', []));
    const keep = () => { localStorage['ideas.mine'] = JSON.stringify(mine); localStorage['ideas.voted'] = JSON.stringify([...voted]); };
    let sort = 'top', show = 'all';
    const ago = t => { const d = Math.round((now - t) / DAY); return d < 1 ? 'today' : d === 1 ? 'yesterday' : d < 30 ? `${d} days ago` : `${Math.round(d / 30)} month${d < 45 ? '' : 's'} ago`; };
    const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
    const ideas = () => [...SEED.map(i => ({ ...i, time: now - i.age * DAY })), ...mine];

    function draw() {
      const list = ideas().filter(i => show === 'all' || i.status === show).sort(sort === 'top' ? (a, b) => (b.votes + voted.has(b.id)) - (a.votes + voted.has(a.id)) : (a, b) => b.time - a.time);
      board.replaceChildren(...list.map(i => {
        const on = voted.has(i.id), li = el('li', `idea${i.yours ? ' yours' : ''}`);
        const vote = el('button', `idea-vote${on ? ' on' : ''}`);
        vote.setAttribute('aria-pressed', on);
        vote.setAttribute('aria-label', `${on ? 'Remove your vote for' : 'Vote for'} ${i.title}`);
        vote.append(el('span', 'idea-up', '▲'), el('b', '', String(i.votes + on)));
        vote.onclick = () => { on ? voted.delete(i.id) : voted.add(i.id); keep(); draw(); };
        const body = el('div', 'idea-body');
        body.append(el('h3', '', i.title));
        if (i.details) body.append(el('p', '', i.details));
        const meta = el('div', 'idea-meta');
        meta.append(el('span', `idea-tag ${i.status}`, i.yours ? 'Waiting for review' : STATUS[i.status]), el('span', '', i.yours ? `You · ${ago(i.time)}` : `#${i.id} · ${ago(i.time)}`));
        if (i.comments) meta.append(el('span', '', `${i.comments} comment${i.comments === 1 ? '' : 's'}`));
        body.append(meta);
        li.append(vote, body);
        return li;
      }));
      if (!list.length) board.append(el('li', 'idea-none', 'No ideas here yet.'));
    }
    document.querySelectorAll('[data-sort]').forEach(b => b.onclick = () => { sort = b.dataset.sort; document.querySelectorAll('[data-sort]').forEach(x => x.setAttribute('aria-selected', x === b)); draw(); });
    document.querySelectorAll('[data-status]').forEach(b => b.onclick = () => { show = b.dataset.status; document.querySelectorAll('[data-status]').forEach(x => x.classList.toggle('on', x === b)); draw(); });
    const form = document.querySelector('#suggest'), said = form.querySelector('.idea-said');
    form.onsubmit = e => {
      e.preventDefault();
      const title = form.elements.title.value.trim(), details = form.elements.details.value.trim();
      if (!title) return;
      const id = `mine-${Date.now()}`;
      mine.push({ id, title, details, votes: 0, status: 'new', comments: 0, time: Date.now(), yours: true });
      voted.add(id);
      keep();
      form.reset();
      said.textContent = 'Thanks! In the demo it’s added here with your vote. Live, a person reads it first, then it shows up for everyone.';
      sort = 'new'; show = 'all';
      document.querySelectorAll('[data-sort]').forEach(x => x.setAttribute('aria-selected', x.dataset.sort === 'new'));
      document.querySelectorAll('[data-status]').forEach(x => x.classList.toggle('on', x.dataset.status === 'all'));
      draw();
    };
    draw();
  }
}
