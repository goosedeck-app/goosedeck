// Download and display counts, from GitHub's own release numbers: Goosedeck itself counts nothing.
// Each display fetches latest.json once a night, so its downloads per day since the release are roughly the displays running it.
{
  const box = document.querySelector('#counts');
  if (box) fetch('https://api.github.com/repos/goosedeck-app/goosedeck/releases?per_page=100').then(r => (r.ok ? r.json() : Promise.reject())).then(releases => {
    const count = (r, test) => r.assets.filter(a => test(a.name)).reduce((n, a) => n + a.download_count, 0);
    const downloads = releases.reduce((n, r) => n + count(r, name => name.startsWith('goosedeck-installer-')), 0);
    const latest = releases.find(r => !r.draft && !r.prerelease);
    const days = latest ? Math.max(1, (Date.now() - Date.parse(latest.published_at)) / 864e5) : 1;
    const displays = latest ? Math.round(count(latest, name => name === 'latest.json') / days) : 0;
    if (downloads < 25) return; // too few to be worth showing yet
    const n = x => x.toLocaleString('en');
    box.textContent = `${n(downloads)} downloads so far${displays >= 5 ? ` · about ${n(displays)} displays running it` : ''}`;
    box.hidden = false;
  }).catch(() => {});
}
