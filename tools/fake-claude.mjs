// A pretend Claude for trying the screens without a key: node tools/fake-claude.mjs PORT. Any key ending in "good" works.
import { createServer } from 'node:http';
const last = m => m.at(-1), words = m => (typeof m.content === 'string' ? m.content : '');
createServer(async (req, res) => {
  let text = ''; for await (const p of req) text += p;
  const send = (status, body) => { res.writeHead(status, { 'content-type': 'application/json' }); res.end(JSON.stringify(body)); };
  const fail = (status, type, message) => send(status, { type: 'error', error: { type, message } });
  if (!/good$/.test(req.headers.authorization ?? '')) return fail(401, 'authentication_error', 'invalid x-api-key');
  if (req.method === 'GET') return send(200, { type: 'model', id: 'claude-opus-5-6', display_name: 'Claude Opus 5.6', created_at: '2026-12-01T00:00:00Z' });
  const b = JSON.parse(text), m = last(b.messages), q = words(m);
  console.log(JSON.stringify({ turns: b.messages.length, tools: b.tools.map(t => t.name), q: q || 'tool result', result: q ? undefined : m.content.map(c => c.content.slice(0, 1500)), beta: req.headers['anthropic-beta'], keys: Object.keys(b) }));
  const reply = (stop_reason, content) => setTimeout(() => send(200, { id: 'msg_1', type: 'message', role: 'assistant', model: b.model, stop_reason, stop_sequence: null, content, usage: { input_tokens: 9, output_tokens: 9 } }), 700);
  const think = { type: 'thinking', thinking: '', signature: 'abc' };
  if (/no credit/.test(q)) return fail(400, 'invalid_request_error', 'Your credit balance is too low to access the Anthropic API.');
  if (/refuse/.test(q)) return reply('refusal', []);
  const wanted = Object.entries({ calendar: /calendar|week/, weather: /umbrella|rain/, sports: /teams|leafs/i, stocks: /stock/, family_lists: /shopping|buy/ }).find(([n, w]) => w.test(q) && b.tools.some(t => t.name === n));
  if (wanted) return reply('tool_use', [think, { type: 'tool_use', id: `toolu_${b.messages.length}`, name: wanted[0], input: wanted[0] === 'calendar' ? { from: new Date().toISOString().slice(0, 10), days: 7 } : {} }]);
  reply('end_turn', [think, { type: 'text', text: q ? `You asked: ${q.replace(/^\[.*?\] /, '')} This is message ${b.messages.length}.` : 'I looked it up. You have two things tomorrow: the dentist at ten thirty, and hockey practice at five.' }]);
}).listen(Number(process.argv[2]), '127.0.0.1');
