// The parental control: right answers earn points, points buy playing time, and a PIN protects the rules.
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

const OFF = { on: false, points: 10, minutes: 15, kids: {} }; // kids: each one's age group, 0 (ages 4–5) to 3 (ages 10–12)
let wrong = 0, wait = 0;

export default ({ rulesFile, bankFile, stored, save }) => {
  const rules = async () => ({ ...OFF, ...await stored(rulesFile, {}) });
  const hash = (pin, salt) => scryptSync(pin, salt, 32).toString('hex');
  async function check(pin) {
    const { hash: right, salt } = await rules();
    if (!right) throw new Error('Choose a PIN first');
    if (Date.now() < wait) throw new Error('Too many tries. Wait a minute');
    if (/^\d{4}$/.test(pin) && timingSafeEqual(Buffer.from(hash(pin, salt)), Buffer.from(right))) { wrong = 0; return; }
    if (++wrong >= 5) { wrong = 0; wait = Date.now() + 60000; }
    throw new Error('That’s not the PIN');
  }
  // Changes one child's points or time. Saving waits its turn, so quick answers all count.
  async function bank(player, change) {
    const { on, kids, ...rest } = await rules();
    if (!on || !Object.hasOwn(kids, player)) throw new Error('Not needed');
    await save(bankFile, async () => {
      const all = await stored(bankFile, {}), today = new Date().toDateString(), mine = { points: 0, seconds: 0, ...all[player] };
      if (mine.day !== today) Object.assign(mine, { day: today, cards: [] });
      change(mine, { age: kids[player], ...rest });
      return { ...all, [player]: mine };
    });
    return view();
  }
  async function view() {
    const { hash: pin, salt, ...rest } = await rules(), all = await stored(bankFile, {});
    return { ...rest, pin: Boolean(pin), bank: Object.fromEntries(Object.keys(rest.kids).map(k => [k, { points: all[k]?.points ?? 0, seconds: all[k]?.seconds ?? 0 }])) };
  }
  return {
    view,
    async post({ what, pin, player, ...more }) {
      if (what === 'check') { await check(pin); return view(); }
      if (what === 'pin') { // the first one, or a new one
        if ((await rules()).hash) await check(pin);
        if (!/^\d{4}$/.test(more.next)) throw new Error('A PIN is four numbers');
        const salt = randomBytes(16).toString('hex');
        await save(rulesFile, async () => ({ ...await rules(), salt, hash: hash(more.next, salt) }));
        return view();
      }
      if (what === 'rules') {
        await check(pin);
        const { on, points, minutes, kids } = more;
        if (typeof on !== 'boolean' || ![5, 10, 20, 30].includes(points) || ![10, 15, 30].includes(minutes) || typeof kids !== 'object' || !Object.entries(kids ?? {}).every(([k, v]) => k.length <= 16 && k !== 'Guest' && !/^computer$/i.test(k) && [0, 1, 2, 3].includes(v))) throw new Error('Not a rule');
        await save(rulesFile, async () => ({ ...await rules(), on, points, minutes, kids }));
        return view();
      }
      if (what === 'gift') { await check(pin); return bank(player, (b, r) => { b.seconds += r.minutes * 60; }); }
      if (what === 'earn') { // a card earns once a day, and lessons for younger children don't count
        const { n = 1, card = '', age } = more;
        if (!Number.isInteger(n) || n < 1 || n > 5 || typeof card !== 'string' || card.length > 200) throw new Error('Not an answer');
        return bank(player, (b, r) => {
          if (!(age >= r.age) || (card && b.cards.includes(card))) return;
          if (card) b.cards.push(card);
          b.points += n;
        });
      }
      if (what === 'buy') return bank(player, (b, r) => { if (b.points < r.points) throw new Error('Not enough points yet'); b.points -= r.points; b.seconds += r.minutes * 60; });
      if (what === 'spend') return bank(player, b => { b.seconds = Math.max(0, b.seconds - Math.min(30, Math.max(0, Math.round(more.seconds) || 0))); });
      throw new Error('Not allowed');
    },
  };
};
