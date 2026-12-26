// The Ideas page. Ideas are GitHub issues labelled "idea", and a vote is a thumbs-up on the issue.
// Status comes from labels (considering, planned, building), or "done" when an issue is closed as completed.
// Issues closed as not planned, spam included, are left out.
{
  const board = document.querySelector('#board');
  if (board) {
    const REPO = 'goosedeck-app/goosedeck', WEB = `https://github.com/${REPO}`;
    const STATUS = { new: 'New', considering: 'Considering', planned: 'Planned', building: 'Being built', done: 'Done' };
    const DAY = 864e5;
    let ideas = [], sort = 'top', show = 'all';
    const ago = t => { const d = Math.round((Date.now() - t) / DAY); return d < 1 ? 'today' : d === 1 ? 'yesterday' : d < 30 ? `${d} days ago` : d < 365 ? `${Math.round(d / 30)} month${d < 45 ? '' : 's'} ago` : `${Math.round(d / 365)} year${d < 548 ? '' : 's'} ago`; };
    const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
    const statusOf = i => i.state === 'closed' ? 'done' : ['building', 'planned', 'considering'].find(s => i.labels.some(l => l.name === s)) ?? 'new';
    // The idea form puts the details under a heading. Keep plain text only, and not too much of it.
    const detailsOf = body => {
      const text = (body ?? '').replace(/^### A little more\s*/m, '').replace(/^_No response_$/m, '').replace(/<!--[\s\S]*?-->/g, '')
        .replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[#>*_`~]/g, '').replace(/\s+/g, ' ').trim();
      return text.length > 240 ? `${text.slice(0, 237).trimEnd()}…` : text;
    };

    function draw() {
      const list = ideas.filter(i => show === 'all' || i.status === show).sort(sort === 'top' ? (a, b) => b.votes - a.votes || b.time - a.time : (a, b) => b.time - a.time);
      board.replaceChildren(...list.map(i => {
        const li = el('li', 'idea'), vote = el('a', 'idea-vote');
        vote.href = i.url;
        vote.target = '_blank';
        vote.rel = 'noopener';
        vote.setAttribute('aria-label', `${i.votes} vote${i.votes === 1 ? '' : 's'}. Vote for ${i.title} on GitHub`);
        vote.append(el('span', 'idea-up', '▲'), el('b', '', String(i.votes)));
        const body = el('div', 'idea-body'), h = el('h3'), link = el('a', '', i.title);
        link.href = i.url;
        link.target = '_blank';
        link.rel = 'noopener';
        h.append(link);
        body.append(h);
        if (i.details) body.append(el('p', '', i.details));
        const meta = el('div', 'idea-meta');
        meta.append(el('span', `idea-tag ${i.status}`, STATUS[i.status]), el('span', '', `#${i.number} · ${ago(i.time)}`));
        if (i.comments) meta.append(el('span', '', `${i.comments} comment${i.comments === 1 ? '' : 's'}`));
        body.append(meta);
        li.append(vote, body);
        return li;
      }));
      if (!list.length) board.append(el('li', 'idea-none', ideas.length ? 'No ideas here yet.' : 'No ideas yet. Be the first to suggest one.'));
    }

    async function load() {
      board.replaceChildren(el('li', 'idea-none', 'Loading ideas from GitHub…'));
      try {
        const found = [];
        for (let page = 1; page <= 5; page++) {
          const r = await fetch(`https://api.github.com/repos/${REPO}/issues?labels=idea&state=all&per_page=100&page=${page}`, { headers: { Accept: 'application/vnd.github+json' } });
          if (!r.ok) throw new Error(r.status);
          const batch = await r.json();
          found.push(...batch);
          if (batch.length < 100) break;
        }
        ideas = found.filter(i => !i.pull_request && !(i.state === 'closed' && i.state_reason !== 'completed')).map(i => ({
          number: i.number, url: i.html_url, title: i.title, details: detailsOf(i.body), votes: i.reactions?.['+1'] ?? 0,
          comments: i.comments, time: Date.parse(i.created_at), status: statusOf(i),
        }));
        draw();
      } catch {
        const li = el('li', 'idea-none', 'The ideas couldn’t be loaded right now. ');
        const a = el('a', '', 'See them on GitHub');
        a.href = `${WEB}/issues?q=label%3Aidea`;
        li.append(a);
        board.replaceChildren(li);
      }
    }

    document.querySelectorAll('[data-sort]').forEach(b => b.onclick = () => { sort = b.dataset.sort; document.querySelectorAll('[data-sort]').forEach(x => x.setAttribute('aria-selected', x === b)); draw(); });
    document.querySelectorAll('[data-status]').forEach(b => b.onclick = () => { show = b.dataset.status; document.querySelectorAll('[data-status]').forEach(x => x.classList.toggle('on', x === b)); draw(); });
    // Suggesting opens GitHub's idea form with what was typed already filled in.
    const form = document.querySelector('#suggest');
    form.onsubmit = e => {
      e.preventDefault();
      const title = form.elements.title.value.trim(), details = form.elements.details.value.trim();
      if (!title) return;
      const q = new URLSearchParams({ template: 'idea.yml', title });
      if (details) q.set('details', details);
      window.open(`${WEB}/issues/new?${q}`, '_blank', 'noopener');
    };
    load();
  }
}
