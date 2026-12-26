// Typing from a phone. While it's in use, a second small server listens on the home Wi-Fi. It has one page, at an
// address nobody could guess, and that page can only send text in: it can't read anything from the display.
import { openLink, received } from './link.js';

let now = null; // { link, field, typed }

// The page always fits the space above the phone's keyboard: the box shrinks, and the words and the button never do.
const PAGE = `<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,interactive-widget=resizes-content"><title>Type on Goosedeck</title>
<style>*{box-sizing:border-box}html{height:100%;overflow:hidden;background:#081A36}body{position:fixed;top:0;left:0;width:100%;height:100%;margin:0;padding:24px;display:flex;flex-direction:column;gap:12px;color:#E6F1FB;font:18px/1.4 system-ui,sans-serif}h1{flex:none;font-size:22px;font-weight:500;margin:0}p{flex:none;color:#A9CBEE;margin:0}
form{flex:0 1 220px;min-height:0;display:flex;flex-direction:column;gap:12px}textarea{flex:1;min-height:48px;width:100%;padding:12px 14px;border:1px solid #37648f;border-radius:14px;background:#0C2B52;color:inherit;font:inherit;resize:none}button{flex:none;width:100%;padding:15px;border:0;border-radius:14px;background:#FFC98A;color:#081A36;font:inherit;font-weight:500}#said:empty{display:none}
.short{padding:12px 16px;gap:8px}.short h1{display:none}.short form{flex:1;gap:8px}.short button{padding:11px}</style>
<h1>Type here</h1><p>Going to: <b id="field"></b></p><form><textarea autofocus autocapitalize="sentences" aria-label="Text to send"></textarea><button>Send to the display</button></form><p id="said" role="status"></p>
<script>const box=document.querySelector('textarea'),said=document.querySelector('#said'),field=document.querySelector('#field'),view=window.visualViewport;
const fit=()=>{const s=document.body.style;s.height=view.height+'px';s.top=view.offsetTop+'px';document.body.classList.toggle('short',view.height<480)};if(view){view.onresize=view.onscroll=fit;fit()}
const look=async()=>{try{const r=await fetch(location.pathname+'/field');if(!r.ok)throw 0;field.textContent=await r.text()}catch{said.textContent='This link has closed. Scan a new code on the display.'}};look();setInterval(look,3000);
document.querySelector('form').onsubmit=async e=>{e.preventDefault();if(!box.value.trim())return;try{const r=await fetch(location.pathname,{method:'POST',body:box.value});if(!r.ok)throw 0;box.value='';said.textContent='Sent';box.focus()}catch{said.textContent='That didn’t send. Scan a new code on the display.'}}</script></html>`;

async function open() {
  const mine = { typed: [], field: '' };
  mine.link = await openLink({
    closed() { if (now === mine) now = null; },
    async answer(req, rest, reply, link) {
      if (rest === '/field') return reply(200, 'text/plain; charset=utf-8', mine.field);
      if (rest) return reply(404, 'text/plain', 'Not available');
      if (req.method !== 'POST') return reply(200, 'text/html; charset=utf-8', PAGE);
      const text = String(await received(req, 16000)).slice(0, 4000);
      if (mine.typed.length < 50) mine.typed.push(text.replace(/\s+/g, ' ').trim());
      link.stay();
      reply(200, 'text/plain', 'Sent');
    },
  });
  now?.link.close();
  now = mine;
}

// The display asks this once a second while phone typing is on, and gets whatever was typed since.
export async function phone({ start, stop, field }) {
  if (stop) { now?.link.close(); return { open: false }; }
  if (start && !now) await open();
  if (!now) return { open: false };
  now.field = String(field ?? '').slice(0, 80);
  return { open: true, qr: now.link.qr, joined: now.link.joined, typed: now.typed.splice(0) };
}
