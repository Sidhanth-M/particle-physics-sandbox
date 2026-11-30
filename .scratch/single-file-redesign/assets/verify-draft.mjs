#!/usr/bin/env node
/**
 * Headless page verifier for ticket 08 (throwaway tooling).
 *
 * Usage: node verify-draft.mjs <url> <screenshot.png> [waitMs]
 *
 * Opens <url> in headless Chrome via raw CDP (Node's global WebSocket), polls
 * window.__selfcheck until it appears, then reports:
 *   - selfcheck pass/fail summary + failing check names
 *   - every network request the page made (performance resource entries)
 *   - console error / warning messages
 *   - a few DOM sanity probes (material chips, inspector, canvas)
 *   - a screenshot
 */
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [, , url, shotPath, waitMs = '90000'] = process.argv;
if (!url || !shotPath) {
  console.error('usage: node verify-draft.mjs <url> <screenshot.png> [waitMs]');
  process.exit(2);
}

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const PORT = 9337;

const profile = mkdtempSync(join(tmpdir(), 'simcheck-'));
const chrome = spawn(CHROME, [
  '--headless=new',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${profile}`,
  '--no-first-run', '--no-default-browser-check', '--disable-extensions',
  '--window-size=1600,1000',
  url,
], { stdio: 'ignore' });
const cleanup = () => { try { chrome.kill(); } catch {} };
process.on('exit', cleanup);

// wait for the debugger endpoint, then find the page target
let target = null;
for (let i = 0; i < 100 && !target; i++) {
  await new Promise(r => setTimeout(r, 150));
  try {
    const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
    target = list.find(t => t.type === 'page');
  } catch { /* not up yet */ }
}
if (!target) { console.error('chrome devtools endpoint never came up'); process.exit(1); }

const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });

let msgId = 0;
const pending = new Map();
const consoleMsgs = [];
ws.onmessage = ev => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
  if (msg.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(msg.params.type)) {
    consoleMsgs.push(`${msg.params.type}: ${msg.params.args.map(a => a.value ?? a.description ?? '').join(' ')}`);
  }
  if (msg.method === 'Log.entryAdded') {
    consoleMsgs.push(`${msg.params.entry.level}: ${msg.params.entry.text}`);
  }
  if (msg.method === 'Runtime.exceptionThrown') {
    const d = msg.params.exceptionDetails;
    consoleMsgs.push(`UNCAUGHT: ${d.exception?.description ?? d.text} @ ${d.url ?? '?'}:${d.lineNumber}:${d.columnNumber}`);
  }
};
const send = (method, params = {}) => new Promise(res => {
  const id = ++msgId;
  pending.set(id, res);
  ws.send(JSON.stringify({ id, method, params }));
});
const evaluate = async expression => {
  const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  return r.result?.result?.value ?? r.result?.result?.description;
};

await send('Runtime.enable');
await send('Log.enable');
await send('Page.enable');

// poll for the selfcheck hook the app sets when ?selfcheck finishes
const deadline = Date.now() + parseInt(waitMs);
let sc = null;
while (Date.now() < deadline) {
  await new Promise(r => setTimeout(r, 700));
  try { sc = await evaluate('window.__selfcheck ? "ready" : "pending"'); } catch {}
  if (sc === 'ready') break;
}

const reportJson = await evaluate(`JSON.stringify({
  selfcheck: window.__selfcheck ?? null,
  failedNames: (window.__selfcheck?.results ?? []).filter(r => !r.ok).map(r => r.name + ' :: ' + r.error),
  networkRequests: performance.getEntriesByType('resource').map(r => r.name),
  navigationEntries: performance.getEntriesByType('navigation').map(r => r.name),
  chips: document.querySelectorAll('#matGroups .chip').length,
  tools: document.querySelectorAll('#toolRail .rail-btn').length,
  codexRows: document.querySelectorAll('#codexBody *').length,
  rendererVal: document.getElementById('rendererVal')?.textContent ?? null,
  fpsVal: document.getElementById('fpsVal')?.textContent ?? null,
  countVal: document.getElementById('countVal')?.textContent ?? null,
})`);

const shot = await send('Page.captureScreenshot', { format: 'png' });
if (shot.result?.data) writeFileSync(shotPath, Buffer.from(shot.result.data, 'base64'));

console.log(reportJson ?? '(evaluate returned nothing)');
console.error('--- console errors/warnings ---');
console.error(consoleMsgs.length ? consoleMsgs.join('\n') : '(none)');
console.error(`--- screenshot: ${shotPath} ---`);
cleanup();
process.exit(0);
