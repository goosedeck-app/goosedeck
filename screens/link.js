// A small page for a phone or computer on the home Wi-Fi, open only while it's being used. Its address can't be guessed,
// and a QR code on the display leads there. With `code`, someone at a computer can type a short address and six digits instead.
import { randomBytes, randomInt } from 'node:crypto';
import { createServer } from 'node:http';
import { networkInterfaces } from 'node:os';
import qrcode from 'qrcode-generator';

const IDLE = 10 * 60000; // it closes after 10 minutes without being used
const PORT = 8089, WRONG = 10; // ten wrong codes close it

function address() {
  const found = Object.entries(networkInterfaces()).flatMap(([name, list]) => list.filter(a => a.family === 'IPv4' && !a.internal).map(a => ({ name, address: a.address })));
  // Wi-Fi first. A firewall or VPN has an address too, but a phone can't reach that one.
  const usable = found.filter(a => !/^(tun|ppp|rmnet|vEthernet)/i.test(a.name));
  return (usable.find(a => /^wl|wi-?fi/i.test(a.name)) ?? usable[0])?.address;
}

export async function received(req, most) {
  const parts = [];
  let size = 0;
  for await (const part of req) { if ((size += part.length) > most) throw new Error('Too big'); parts.push(part); }
  return Buffer.concat(parts);
}

// `answer(req, rest, reply, link)` handles everything under the secret address. `front(wrong)` makes the page that asks for the code.
export async function openLink({ answer, front, closed }) {
  const host = address();
  if (!host) throw new Error('Connect the display to Wi-Fi first');
  const secret = `/${randomBytes(16).toString('hex')}`, code = front && String(randomInt(1000000)).padStart(6, '0');
  let timer, wrong = 0;
  const link = {
    joined: false, code,
    stay() { clearTimeout(timer); timer = setTimeout(link.close, IDLE); },
    close() { clearTimeout(timer); server.close(); server.closeAllConnections(); closed(link); },
  };
  const server = createServer(async (req, res) => {
    const reply = (status, type, body, more) => { res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer', 'X-Frame-Options': 'DENY', 'X-Content-Type-Options': 'nosniff', ...more }); res.end(body); };
    try {
      if (req.url === secret || req.url.startsWith(`${secret}/`)) {
        link.joined = true;
        return await answer(req, req.url.slice(secret.length), reply, link);
      }
      if (!front || req.url !== '/') return reply(404, 'text/plain', 'Not available');
      if (req.method !== 'POST') return reply(200, 'text/html; charset=utf-8', front(false));
      const typed = new URLSearchParams(String(await received(req, 200))).get('code')?.replace(/\D/g, '');
      if (wrong >= WRONG) return reply(403, 'text/plain', 'Not available'); // it's about to close
      if (typed === code) return reply(303, 'text/plain', '', { Location: secret });
      reply(200, 'text/html; charset=utf-8', front(true));
      if (++wrong >= WRONG) setTimeout(link.close, 500);
    } catch { if (!res.headersSent) reply(400, 'text/plain', 'That didn’t work', { Connection: 'close' }); }
  });
  const listen = port => new Promise((done, fail) => { server.once('error', fail).listen(port, host, () => { server.off('error', fail); done(); }); });
  if (front) await listen(PORT).catch(() => listen(0)); else await listen(0);
  link.at = `${host}:${server.address().port}`;
  const picture = qrcode(0, 'M');
  picture.addData(`http://${link.at}${secret}`);
  picture.make();
  link.qr = `data:image/svg+xml,${encodeURIComponent(picture.createSvgTag({ scalable: true, margin: 4 }))}`;
  link.stay();
  return link;
}
