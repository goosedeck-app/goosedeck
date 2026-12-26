// Setting up Spotify from a phone. Spotify makes everyone create their own small "app" on its website, and it only
// works if the Redirect URI is typed exactly right. This page lets the phone copy it with one tap, then sends the
// app's Client ID back to the display, so nothing has to be typed. It can only send a Client ID in: it can't read anything.
import { openLink, received } from './link.js';

let now = null;

const page = redirect => `<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Set up Spotify</title>
<style>*{box-sizing:border-box}body{margin:0;padding:22px;background:#081A36;color:#E6F1FB;font:18px/1.45 system-ui,sans-serif}h1{font-size:24px;font-weight:500;margin:0 0 6px}ol{padding-left:24px;margin:0}li{margin:0 0 22px}li::marker{color:#FFC98A;font-weight:600}
a.go,button{display:block;width:100%;margin-top:10px;padding:14px;border:0;border-radius:14px;background:#FFC98A;color:#081A36;font:inherit;font-weight:500;text-align:center;text-decoration:none}
input{width:100%;margin-top:10px;padding:12px 14px;border:1px solid #37648f;border-radius:14px;background:#0C2B52;color:inherit;font:16px ui-monospace,monospace}p{color:#A9CBEE;margin:0 0 18px}.done{color:#9BE7A6}.warn{color:#FFB4A8}</style>
<h1>Set up Spotify</h1><p>Do each step on this phone. Spotify asks for Premium on the account you use.</p><ol>
<li>Open Spotify’s developer site and sign in with your Spotify account.<a class="go" href="https://developer.spotify.com/dashboard" target="_blank" rel="noopener noreferrer">Open developer.spotify.com</a></li>
<li>Tap <b>Create app</b>. Any name and description work.</li>
<li>Copy this, then paste it under <b>Redirect URIs</b> and tap <b>Add</b>:<input id="uri" readonly value="${redirect}" aria-label="Redirect URI"><button type="button" id="copy">Copy</button></li>
<li>Tick <b>Web API</b>, agree to the terms, and tap <b>Save</b>.</li>
<li>On your app’s page, copy the <b>Client ID</b> (not the Client Secret) and paste it here:<form><input id="id" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Client ID" aria-label="Client ID"><button>Send to the display</button></form><p id="said" role="status"></p></li></ol>
<script>const uri=document.querySelector('#uri'),copy=document.querySelector('#copy'),said=document.querySelector('#said'),id=document.querySelector('#id');
copy.onclick=async()=>{let ok=false;try{await navigator.clipboard.writeText(uri.value);ok=true}catch{uri.focus();uri.setSelectionRange(0,uri.value.length);try{ok=document.execCommand('copy')}catch{}}copy.textContent=ok?'Copied':'Press and hold the address above to copy it'};
document.querySelector('form').onsubmit=async e=>{e.preventDefault();if(!id.value.trim())return;said.className='';said.textContent='Sending…';
try{const r=await fetch(location.pathname,{method:'POST',body:id.value});const t=await r.text();said.className=r.ok?'done':'warn';said.textContent=r.ok?'Done. Now tap “Sign in to Spotify” on the display.':t}catch{said.className='warn';said.textContent='That didn’t send. Scan a new code on the display.'}}</script></html>`;

// `check(text)` saves the Client ID found in the text, or throws with a message to show on the phone.
export async function spotifyPhone({ start, stop }, { redirect, check }) {
  if (stop) { now?.close(); return { open: false }; }
  if (start && !now) {
    now = await openLink({
      closed(link) { if (now === link) now = null; },
      async answer(req, rest, reply, link) {
        if (rest) return reply(404, 'text/plain', 'Not available');
        if (req.method !== 'POST') return reply(200, 'text/html; charset=utf-8', page(redirect));
        link.stay();
        try { await check(String(await received(req, 2000))); }
        catch (e) { return reply(400, 'text/plain; charset=utf-8', e.message); }
        reply(200, 'text/plain', 'Saved');
        setTimeout(link.close, 2000); // it did its job
      },
    });
  }
  return now ? { open: true, qr: now.qr, joined: now.joined } : { open: false };
}
