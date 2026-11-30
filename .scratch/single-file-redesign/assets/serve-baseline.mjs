#!/usr/bin/env node
/* Tiny static server so the ORIGINAL multi-module app can be baselined over
   http:// while the consolidated draft is tested over file://. Throwaway. */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';

const ROOT = resolve(process.argv[2] ?? process.cwd());
const PORT = parseInt(process.argv[3] ?? '8013', 10);
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml' };

createServer(async (req, res) => {
  try {
    const rel = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const file = normalize(join(ROOT, rel === '/' ? 'index.html' : rel));
    if (!file.startsWith(normalize(ROOT))) throw new Error('traversal');
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': MIME[extname(file)] ?? 'application/octet-stream' });
    res.end(body);
  } catch (e) {
    res.writeHead(404); res.end(String(e));
  }
}).listen(PORT, () => console.log(`serving ${ROOT} at http://localhost:${PORT}`));
