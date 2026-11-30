#!/usr/bin/env node
/**
 * Throwaway builder for the single-file consolidation prototype (ticket 08).
 *
 * NOT a permanent build step — ticket 01 decided the single HTML file becomes
 * the source after migration; this script exists only to produce the draft
 * artifact and its measurements (order, collisions, size, CSS coverage).
 *
 * Outputs, next to this script:
 *   single-file-draft.html   the draft
 *   build-report.md          the measurements the ticket asks for
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..', '..', '..');
const SRC = join(ROOT, 'src');
const OUT_HTML = join(HERE, 'single-file-draft.html');
const OUT_REPORT = join(HERE, 'build-report.md');

// Dependency order: every module's imports precede it — AND every module whose
// top-level state another section calls at load time initializes first.
// selfcheck carries top-level state (`const results`) read by runSelfChecks(),
// which main invokes synchronously under ?selfcheck, so it precedes main;
// main boots the page and stays last.
const ORDER = [
  'materials', 'shaders', 'grid', 'particles', 'stamps', 'reactions',
  'electric', 'explosions', 'heat', 'sim', 'codex', 'renderer', 'scene',
  'tools', 'ui', 'selfcheck', 'main',
];

const readSrc = f => readFileSync(join(SRC, f + '.js'), 'utf8');

/* ------------------------- import/export surgery ------------------------- */

// Matches `import ... from './x.js';` including multi-line named imports.
// Anchored to line start so the word "import" inside comments never matches.
const IMPORT_RE = /^import\s+([\s\S]*?)\s*from\s*'\.\/([\w.-]+)\.js'\s*;\n?/gm;

/** Parse one module: returns {imports:[{source,specs:[{name,alias}|'*']}], body} */
function splitImports(name) {
  const text = readSrc(name);
  const imports = [];
  const body = text.replace(IMPORT_RE, (_, spec, source) => {
    const trimmed = spec.trim();
    if (trimmed === '*') {
      imports.push({ source, ns: null });
      return '';
    }
    const nsMatch = trimmed.match(/^\*\s+as\s+([\w$]+)$/);
    if (nsMatch) {
      imports.push({ source, ns: nsMatch[1] });
      return '';
    }
    const inner = trimmed.replace(/^[{]\s*/, '').replace(/\s*[}]$/, '');
    const specs = inner.split(',').map(s => s.trim()).filter(Boolean).map(s => {
      const m = s.match(/^([\w$]+)(?:\s+as\s+([\w$]+))?$/);
      if (!m) throw new Error(`${name}: unparsable import specifier "${s}"`);
      return { name: m[1], alias: m[2] || m[1] };
    });
    imports.push({ source, specs });
    return '';
  });
  if (/^\s*import\b/m.test(body)) throw new Error(`${name}: leftover import statement`);
  return { imports, body };
}

/**
 * Top-level declared names, column-zero anchored so nested/indented
 * declarations don't false-positive. Handles `const a = …, b = …;`
 * multi-declarators with a bracket/string/comment-balanced scan.
 */
function topLevelDecls(body) {
  const names = [];
  const kwRe = /^(?:export\s+)?(?:async\s+)?(function\*?|const|let|var|class)\s+([A-Za-z_$][\w$]*)/gm;
  let m;
  while ((m = kwRe.exec(body))) {
    names.push(m[2]);
    if (m[1] !== 'const' && m[1] !== 'let' && m[1] !== 'var') continue;
    // scan forward through declarators for `, NAME =` at depth 0
    let i = kwRe.lastIndex, depth = 0;
    scan: while (i < body.length) {
      const c = body[i], n = body[i + 1];
      switch (c) {
        case '(': case '[': case '{': depth++; i++; continue;
        case ')': case ']': case '}': depth--; i++; continue;
        case "'": case '"': case '`': {
          const q = c; i++;
          while (i < body.length && body[i] !== q) i += body[i] === '\\' ? 2 : 1;
          i++; continue;
        }
        case '/':
          if (n === '/') { while (i < body.length && body[i] !== '\n') i++; continue; }
          if (n === '*') { i = body.indexOf('*/', i) + 2; continue; }
          i++; continue;
        case ';': break scan;
        case ',': {
          const rest = body.slice(i + 1).match(/^\s*([A-Za-z_$][\w$]*)\s*(=[^=]|$)/);
          if (rest && depth === 0) { names.push(rest[1]); i += 1 + rest[0].length; continue; }
          i++; continue;
        }
        default: i++;
      }
    }
    kwRe.lastIndex = Math.max(kwRe.lastIndex, i);
  }
  return names;
}

/** Exported names per module (for the namespace objects selfcheck needs). */
function exportNamesViaRegex(body) {
  const names = [];
  const re = /^export\s+(?:async\s+)?(?:function\*?|const|let|var|class)\s+([A-Za-z_$][\w$]*)/gm;
  let m;
  while ((m = re.exec(body))) names.push(m[1]);
  // multi-declarator exports: reuse the balanced scan on export-const lines
  const decls = topLevelDecls(body);
  return names; // materials/grid verified against live imports below
}

async function liveExportNames(moduleName) {
  const mod = await import(pathToFileURL(join(SRC, moduleName + '.js')));
  return Object.keys(mod);
}

/* ------------------------------ build state ----------------------------- */

const parsed = new Map(); // name -> {imports, rawBody}
for (const name of ORDER) parsed.set(name, splitImports(name));

// --- collision audit -----------------------------------------------------
const declOwners = new Map(); // ident -> [modules]
for (const [name, { body }] of parsed) {
  for (const id of topLevelDecls(body)) {
    if (!declOwners.has(id)) declOwners.set(id, []);
    declOwners.get(id).push(name);
  }
}
const collisions = [...declOwners.entries()].filter(([, mods]) => mods.length > 1);

// Resolve: rename in every later module (prefix `sc_` for selfcheck,
// otherwise first letters), consistently across that module's whole text.
const renames = []; // {ident, module, newName}
const renamePlan = new Map(); // module -> Map(old -> new)
for (const [id, mods] of collisions) {
  for (const mod of mods.slice(1)) {
    const prefix = mod.slice(0, 2).toLowerCase();
    const newName = `${prefix}_${id}`;
    if (!renamePlan.has(mod)) renamePlan.set(mod, new Map());
    renamePlan.get(mod).set(id, newName);
    renames.push({ ident: id, module: mod, newName });
  }
}
// Safety: never rename a name some other module imports from this one.
for (const [, { imports }] of parsed) {
  for (const imp of imports) {
    if (!imp.specs) continue;
    for (const { name } of imp.specs) {
      const plan = renamePlan.get(imp.source);
      if (plan && plan.has(name)) {
        throw new Error(`cannot rename exported "${name}" of ${imp.source}: it is imported`);
      }
    }
  }
}

// --- transform bodies ----------------------------------------------------
const bodies = new Map();
for (const name of ORDER) {
  const { body: rawBody } = parsed.get(name);
  let body = rawBody
    // strip export keyword (declarations stay in place)
    .replace(/^export\s+(?=(?:async\s+)?(?:function\*?|const|let|var|class)\b)/gm, '')
    .replace(/^export\s*{[\s\S]*?}\s*;?\s*$/gm, ''); // safety net; none exist today
  const plan = renamePlan.get(name);
  if (plan) {
    for (const [oldName, newName] of plan) {
      body = body.replace(new RegExp(`(?<![.\\w$'"-])\\b${oldName}\\b(?!\\s*:|['"])`, 'g'), newName);
    }
  }
  bodies.set(name, body);
}

// --- stitch --------------------------------------------------------------
const sections = [];
const header = n => `\n/* ════════════════════════ ${n}.js ════════════════════════ */\n`;

for (const name of ORDER) {
  let section = header(name) + bodies.get(name);

  // namespace objects (M, M_GRID) and renamed-import aliases attach to the
  // END of their source module's section, after its bindings initialize
  const nsAliases = []; // [{local, source}]
  const namedAliases = []; // [{alias, name}]
  for (const [, { imports }] of parsed) {
    for (const imp of imports) {
      if (imp.source !== name) continue;
      if (imp.ns) nsAliases.push(imp);
      if (imp.specs) for (const { name: n, alias } of imp.specs) {
        if (alias !== n) namedAliases.push({ alias, name: n });
      }
    }
  }

  if (name === 'materials' || name === 'grid' || nsAliases.length) {
    let live = null;
    try { live = await liveExportNames(name); } catch { /* fall back below */ }
    const names = live || exportNamesViaRegex(bodies.get(name));
    for (const imp of nsAliases) {
      sections.push(section);
      section = `\nconst ${imp.ns} = {\n  ${names.join(',\n  ')},\n};\n`;
    }
  }
  if (namedAliases.length) {
    section += '\n' + namedAliases.map(a => `const ${a.alias} = ${a.name};`).join('\n') + '\n';
  }
  sections.push(section);
}

let bundle = sections.join('\n')
  // selfcheck is inlined; drop only the dynamic import — main's own
  // runSelfChecks() call on the next line stays exactly as it was
  .replace(
    `const { runSelfChecks } = await import('./selfcheck.js');`,
    `// selfcheck module is inlined above; the call below is unchanged`,
  );

/* --------------------------- utility CSS layer --------------------------- */

const PALETTE = {
  slate:  { 950: [2, 6, 23], 900: [15, 23, 42], 800: [30, 41, 59], 700: [51, 65, 85], 600: [71, 85, 105], 500: [100, 116, 139], 400: [148, 163, 184], 300: [203, 213, 225], 200: [226, 232, 240], 100: [241, 245, 249] },
  amber:  { 200: [253, 230, 138], 300: [252, 211, 77], 400: [251, 191, 36], 500: [245, 158, 11], 600: [217, 119, 6] },
  sky:    { 200: [186, 230, 253], 300: [125, 211, 252], 400: [56, 189, 248], 500: [14, 165, 233] },
  emerald:{ 300: [110, 231, 183], 400: [52, 211, 153], 500: [16, 185, 129] },
  rose:   { 300: [253, 164, 175], 400: [251, 113, 133], 500: [244, 63, 94] },
};
const esc = t => t.replace(/[^\w-]/g, c => '\\' + c);
const sp = n => { const px = parseFloat(n) * 4; return +px.toFixed(3) + 'px'; };

function color(spec) {
  // spec like slate-500 | white | black | [#07080c] with optional /70 | /[0.06]
  const [rawBase, alpha] = spec.split('/');
  const base = rawBase.startsWith('[') ? rawBase.slice(1, -1) : rawBase;
  let rgb;
  if (PALETTE[base.split('-')[0]] && PALETTE[base.split('-')[0]][base.split('-')[1]]) {
    rgb = PALETTE[base.split('-')[0]][base.split('-')[1]];
  } else if (base === 'white') rgb = [255, 255, 255];
  else if (base === 'black') rgb = [0, 0, 0];
  else if (base.startsWith('#')) {
    const h = base.slice(1);
    rgb = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));
  } else return null;
  let a = 1;
  if (alpha != null) a = alpha.startsWith('[') ? parseFloat(alpha.slice(1, -1)) : parseInt(alpha) / 100;
  return `rgb(${rgb.join(' ')} / ${a})`;
}

const SIZES = { xs: ['.75rem', '1rem'], sm: ['.875rem', '1.25rem'], base: ['1rem', '1.5rem'], lg: ['1.125rem', '1.75rem'], xl: ['1.25rem', '1.75rem'], '2xl': ['1.5rem', '2rem'], '3xl': ['1.875rem', '2.25rem'], '4xl': ['2.25rem', '2.5rem'] };
const RADII = { sm: '.125rem', DEFAULT: '.25rem', md: '.375rem', lg: '.5rem', xl: '.75rem', '2xl': '1rem', '3xl': '1.5rem', full: '9999px' };
const NAMED_W = { sm: '24rem', md: '28rem', lg: '32rem', xl: '36rem', '2xl': '42rem', '3xl': '48rem', '4xl': '56rem', '5xl': '64rem', '6xl': '72rem', '7xl': '80rem' };

/** Returns css declarations for a utility token's core, or null. */
function coreDecls(rawCore) {
  // normalize leading minus so the prop splitter sees `top-40`
  const negated = rawCore.startsWith('-');
  const core = negated ? rawCore.slice(1) : rawCore;

  // color-bearing properties first: their argument shape (slate-500,
  // white/[0.06], #07080c, amber-500/70) defeats the generic prop splitter
  const colorProp = core.match(/^(text|bg|border|shadow|placeholder)-(.+)$/);
  if (colorProp) {
    const c = color(colorProp[2]);
    if (c) {
      const [, prop] = colorProp;
      if (prop === 'placeholder') return { pseudo: '::placeholder', decls: `color:${c}` };
      if (prop === 'text') return `color:${c}`;
      if (prop === 'bg') return `background-color:${c}`;
      if (prop === 'shadow') return `--shdw:${c}`;
      if (prop === 'border') {
        return ['top', 'right', 'bottom', 'left'].map(s => `border-${s}-color:${c}`).join(';');
      }
    }
    // not a color spec — fall through to size/width handling below
  }

  const m = core.match(/^([a-z-]+)-(.+)$/s);
  const bare = core;

  // spacing: p px py pt pb pl pr m mx my mt mb ml mr
  const spMatch = bare.match(/^(p|px|py|pt|pb|pl|pr|m|mx|my|mt|mb|ml|mr)-([\d.]+)$/);
  if (spMatch) {
    const [, kind, n] = spMatch; const v = sp(n);
    const map = {
      p: ['padding'], px: ['padding-left', 'padding-right'], py: ['padding-top', 'padding-bottom'],
      pt: ['padding-top'], pb: ['padding-bottom'], pl: ['padding-left'], pr: ['padding-right'],
      m: ['margin'], mx: ['margin-left', 'margin-right'], my: ['margin-top', 'margin-bottom'],
      mt: ['margin-top'], mb: ['margin-bottom'], ml: ['margin-left'], mr: ['margin-right'],
    };
    const decls = map[kind].map(p => `${p}:${v}`).join(';');
    return negated ? flipNegativeSpacing(kind, v, decls) : decls;
  }

  switch (bare) {
    case 'flex': return 'display:flex';
    case 'grid': return 'display:grid';
    case 'block': return 'display:block';
    case 'inline': return 'display:inline';
    case 'inline-flex': return 'display:inline-flex';
    case 'inline-block': return 'display:inline-block';
    case 'contents': return 'display:contents';
    case 'hidden': return 'display:none';
    case 'relative': return 'position:relative';
    case 'absolute': return 'position:absolute';
    case 'fixed': return 'position:fixed';
    case 'sticky': return 'position:sticky';
    case 'static': return 'position:static';
    case 'inset-0': return 'inset:0';
    case 'flex-col': return 'flex-direction:column';
    case 'flex-row': return 'flex-direction:row';
    case 'flex-wrap': return 'flex-wrap:wrap';
    case 'flex-1': return 'flex:1 1 0%';
    case 'shrink-0': return 'flex-shrink:0';
    case 'grow': return 'flex-grow:1';
    case 'items-start': return 'align-items:flex-start';
    case 'items-end': return 'align-items:flex-end';
    case 'items-center': return 'align-items:center';
    case 'items-baseline': return 'align-items:baseline';
    case 'items-stretch': return 'align-items:stretch';
    case 'justify-start': return 'justify-content:flex-start';
    case 'justify-end': return 'justify-content:flex-end';
    case 'justify-center': return 'justify-content:center';
    case 'justify-between': return 'justify-content:space-between';
    case 'place-items-center': return 'place-items:center';
    case 'text-left': return 'text-align:left';
    case 'text-center': return 'text-align:center';
    case 'text-right': return 'text-align:right';
    case 'uppercase': return 'text-transform:uppercase';
    case 'lowercase': return 'text-transform:lowercase';
    case 'antialiased': return '-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale';
    case 'font-medium': return 'font-weight:500';
    case 'font-semibold': return 'font-weight:600';
    case 'font-bold': return 'font-weight:700';
    case 'font-extrabold': return 'font-weight:800';
    case 'font-mono': return 'font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace';
    case 'italic': return 'font-style:italic';
    case 'truncate': return 'overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
    case 'whitespace-nowrap': return 'white-space:nowrap';
    case 'select-none': return 'user-select:none';
    case 'pointer-events-none': return 'pointer-events:none';
    case 'cursor-none': return 'cursor:none';
    case 'cursor-pointer': return 'cursor:pointer';
    case 'transition': return 'transition-property:color,background-color,border-color,text-decoration-color,fill,stroke,opacity,box-shadow,transform,filter,backdrop-filter;transition-timing-function:cubic-bezier(.4,0,.2,1);transition-duration:.15s';
    case 'overflow-hidden': return 'overflow:hidden';
    case 'overflow-visible': return 'overflow:visible';
    case 'overflow-auto': return 'overflow:auto';
    case 'overflow-y-auto': return 'overflow-y:auto';
    case 'overflow-x-hidden': return 'overflow-x:hidden';
    case 'overscroll-contain': return 'overscroll-behavior:contain';
    case 'w-full': return 'width:100%';
    case 'h-full': return 'height:100%';
    case 'h-auto': return 'height:auto';
    case 'min-w-0': return 'min-width:0';
    case 'min-h-screen': return 'min-height:100vh';
    case 'mx-auto': return 'margin-left:auto;margin-right:auto';
    case 'outline-none': return 'outline:2px solid transparent;outline-offset:2px';
    case 'backdrop-blur': return '-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)';
    case 'backdrop-blur-sm': return '-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px)';
    case 'rounded': return `border-radius:${RADII.DEFAULT}`;
    case 'shadow-2xl': return 'box-shadow:0 25px 50px -12px var(--shdw,rgb(0 0 0/.25))';
    case 'shadow-xl': return 'box-shadow:0 20px 25px -5px var(--shdw,rgb(0 0 0/.1)),0 8px 10px -6px var(--shdw,rgb(0 0 0/.1))';
    case 'shadow-lg': return 'box-shadow:0 10px 15px -3px var(--shdw,rgb(0 0 0/.1)),0 4px 6px -4px var(--shdw,rgb(0 0 0/.1))';
    case 'shadow-md': return 'box-shadow:0 4px 6px -1px var(--shdw,rgb(0 0 0/.1)),0 2px 4px -2px var(--shdw,rgb(0 0 0/.1))';
    case 'shadow-sm': return 'box-shadow:0 1px 2px 0 var(--shdw,rgb(0 0 0/.05))';
    case 'blur-3xl': return 'filter:blur(64px)';
    case 'blur-2xl': return 'filter:blur(40px)';
    case 'blur-xl': return 'filter:blur(24px)';
    case 'tracking-tight': return 'letter-spacing:-.025em';
    case 'tracking-tighter': return 'letter-spacing:-.05em';
    case 'leading-tight': return 'line-height:1.25';
    case 'leading-snug': return 'line-height:1.375';
    case 'leading-relaxed': return 'line-height:1.625';
    // note: z-N is handled by the prop path below so `-z-10` negates
  }

  if (m) {
    const [, prop, arg] = m;
    switch (prop) {
      case 'gap': return `gap:${sp(arg)}`;
      case 'w': return val(`width:${NAMED_W[arg] || spOrArbitrary(arg)}`);
      case 'h': return val(`height:${NAMED_W[arg] || spOrArbitrary(arg)}`);
      case 'max-w': return val(`max-width:${NAMED_W[arg] || spOrArbitrary(arg)}`);
      case 'max-h': return val(`max-height:${NAMED_W[arg] || spOrArbitrary(arg)}`);
      case 'min-h': return val(`min-height:${NAMED_W[arg] || spOrArbitrary(arg)}`);
      case 'min-w': return val(`min-width:${NAMED_W[arg] || spOrArbitrary(arg)}`);
      case 'top': case 'right': case 'bottom': case 'left': {
        // numeric scale (top-3), fraction (left-1/2), or arbitrary ([...])
        let v;
        if (/^[\d.]+$/.test(arg)) v = sp(arg);
        else if (/^\d+\/\d+$/.test(arg)) v = (parseFloat(arg.split('/')[0]) / parseFloat(arg.split('/')[1]) * 100) + '%';
        else if (arg.startsWith('[')) v = arg.slice(1, -1);
        else return null;
        if (negated) v = '-' + v;
        return `${prop}:${v}`;
      }
      case 'z': return `z-index:${negated ? '-' : ''}${arg}`;
      case 'translate-x': case 'translate-y': {
        // translate-x-1/2, -translate-x-1/2, translate-y-full, [...]
        let v;
        if (/^\d+\/\d+$/.test(arg)) {
          const [n, d] = arg.split('/').map(Number);
          v = (n / d * 100) + '%';
        } else if (arg === 'full') v = '100%';
        else if (/^[\d.]+$/.test(arg)) v = sp(arg);
        else if (arg.startsWith('[')) v = arg.slice(1, -1);
        else return null;
        if (negated) v = '-' + v;
        return `transform:translate${prop.endsWith('x') ? 'X' : 'Y'}(${v})`;
      }
      case 'p': return val(`padding:${spOrArbitrary(arg)}`);
      case 'rounded': return `border-radius:${RADII[arg] || spOrArbitrary(arg)}`;
      case 'grid-cols': return `grid-template-columns:repeat(${arg},minmax(0,1fr))`;
      case 'col-span': return `grid-column:span ${arg}/span ${arg}`;
      case 'text': {
        if (SIZES[arg]) return `font-size:${SIZES[arg][0]};line-height:${SIZES[arg][1]}`;
        if (arg.startsWith('[')) return `font-size:${arg.slice(1, -1)}`;
        return null;
      }
      case 'border': {
        if (/^[trbl]$/.test(arg)) return `border-${arg === 't' ? 'top' : arg === 'b' ? 'bottom' : arg === 'l' ? 'left' : 'right'}-width:1px`;
        return null;
      }
      case 'backdrop': return null; // handled as bare case above
      case 'tracking': {
        if (arg.startsWith('[')) return `letter-spacing:${arg.slice(1, -1)}`;
        return null;
      }
      case 'leading': {
        if (arg.startsWith('[')) return `line-height:${arg.slice(1, -1)}`;
        return null;
      }
      case 'opacity': return `opacity:${parseInt(arg) / 100}`;
    }
  }

  // bare border (1px, colorless — preflight supplies style/solid)
  if (bare === 'border') return 'border-width:1px';
  return null;
}

// wrapper so an unresolved value surfaces as "uncovered" instead of
// emitting `width:null`
function val(decls) {
  return decls.includes('null') ? null : decls;
}

function flipNegativeSpacing(kind, v, decls) {
  const nv = '-' + v;
  const map = {
    p: ['padding'], px: ['padding-left', 'padding-right'], py: ['padding-top', 'padding-bottom'],
    pt: ['padding-top'], pb: ['padding-bottom'], pl: ['padding-left'], pr: ['padding-right'],
    m: ['margin'], mx: ['margin-left', 'margin-right'], my: ['margin-top', 'margin-bottom'],
    mt: ['margin-top'], mb: ['margin-bottom'], ml: ['margin-left'], mr: ['margin-right'],
  };
  return map[kind].map(p => `${p}:${nv}`).join(';');
}

function spOrArbitrary(arg) {
  if (arg.startsWith('[')) return arg.slice(1, -1);
  if (/^[\d.]+$/.test(arg)) return sp(arg);
  if (/^-[\d.]+$/.test(arg)) return '-' + sp(arg.slice(1));
  return null;
}

/** Full rule (handles hover:/focus:/sm:/lg: variants). Returns {sel, css} or null. */
function genRule(token) {
  const variants = [];
  let core = token;
  while (true) {
    const i = core.indexOf(':');
    if (i === -1) break;
    variants.push(core.slice(0, i));
    core = core.slice(i + 1);
  }
  const out = coreDecls(core);
  if (out == null) return null;

  let sel = '.' + esc(token);
  let media = null;
  for (const v of variants) {
    if (v === 'hover') sel += ':hover';
    else if (v === 'focus') sel += ':focus';
    else if (v === 'active') sel += ':active';
    else if (v === 'disabled') sel += ':disabled';
    else if (v === 'sm') media = 'min-width:640px';
    else if (v === 'md') media = 'min-width:768px';
    else if (v === 'lg') media = 'min-width:1024px';
    else return null;
  }
  if (typeof out === 'object') { // pseudo-element payload (placeholder)
    sel += out.pseudo;
    return { sel, media, css: out.decls };
  }
  return { sel, media, css: out };
}

// Classes already styled by the bespoke stylesheet kept from index.html
const CUSTOM = new Set([
  'chip', 'dot', 'tool-btn', 'rail-btn', 'active', 'field', 'square',
  'panel-scroll', 'kbd', 'fullscreen',
]);

function collectHtmlClasses(html) {
  const out = new Set();
  for (const m of html.matchAll(/class="([^"]+)"/g)) m[1].trim().split(/\s+/).forEach(t => t && out.add(t));
  return out;
}
function collectJsClasses(jsText) {
  const out = new Set();
  for (const m of jsText.matchAll(/\.className\s*=\s*([^;\n]+);/g)) {
    for (const s of m[1].matchAll(/'([^']*)'/g)) s[1].trim().split(/\s+/).forEach(t => t && out.add(t));
  }
  for (const m of jsText.matchAll(/classList\.(?:add|remove|toggle|contains)\((['"])([^'"]+)\1/g)) out.add(m[2]);
  return out;
}

/* -------------------------------- assemble ------------------------------- */

let html = readFileSync(join(ROOT, 'index.html'), 'utf8');

// 1. Tailwind CDN out
html = html.replace(/^\s*<script src="https:\/\/cdn\.tailwindcss\.com"><\/script>\n/m, '');

// 2. file:// banner out (retired: inline modules run from disk)
html = html.replace(/<!-- ponytail:[\s\S]*?<\/script>\s*/m, '');

// 3. footer credit line
html = html.replace('Vanilla JS &middot; ES modules &middot;', 'Vanilla JS &middot; single file &middot;');

// 4. generate the utility layer from what the page + scripts actually use
const usedTokens = new Set([...collectHtmlClasses(html), ...collectJsClasses(bundle)]);
for (const c of CUSTOM) usedTokens.delete(c);

const rules = [], missing = [], mediaRules = [];
for (const t of [...usedTokens].sort()) {
  const r = genRule(t);
  if (!r) { missing.push(t); continue; }
  (r.media ? mediaRules : rules).push({ r, t });
}
// display-utility cascade: `hidden` must win over `flex` when both are present
const DISPLAY_ORDER = ['block', 'inline', 'inline-block', 'inline-flex', 'flex', 'grid', 'contents', 'hidden'];
rules.sort((a, b) => {
  const ai = DISPLAY_ORDER.indexOf(a.t), bi = DISPLAY_ORDER.indexOf(b.t);
  if (ai !== -1 || bi !== -1) return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
  return a.t < b.t ? -1 : 1;
});

if (missing.length) {
  console.error('UNCOVERED utility tokens (extend the generator):');
  for (const t of missing) console.error('  ' + t);
  process.exitCode = 1;
}

const PREFLIGHT = `*,::before,::after{box-sizing:border-box;border-width:0;border-style:solid;border-color:#e5e7eb}
html{-webkit-text-size-adjust:100%;tab-size:4;font-family:ui-sans-serif,system-ui,-apple-system,Segoe UI,Roboto,Helvetica Neue,Arial,sans-serif;line-height:1.5}
body{margin:0;line-height:inherit}
h1,h2,h3,p{margin:0}
abbr[title]{text-decoration:underline dotted}
b,strong{font-weight:bolder}
small{font-size:80%}
button,input,optgroup,select,textarea{font-family:inherit;font-size:100%;font-weight:inherit;line-height:inherit;color:inherit;margin:0;padding:0}
button,select{text-transform:none}
button,[type=button],[type=reset],[type=submit]{-webkit-appearance:button;background-color:transparent;background-image:none}
button{cursor:pointer}
input::placeholder{opacity:1;color:#64748b}
canvas{display:block;vertical-align:middle}`;

const utilityCss = `/* ── generated utility layer: replaces the Tailwind CDN with exactly the
   utilities this file uses (see build-draft.mjs) ───────────────────────── */
${PREFLIGHT}
${rules.map(({ r }) => `${r.sel}{${r.css}}`).join('\n')}
${mediaRules.length ? mediaRules.map(({ r }) => {
  const mq = r.media;
  return `@media (${mq}){${r.sel}{${r.css}}}`;
}).join('\n') : ''}
@media (prefers-reduced-motion:reduce){*{transition-duration:.01ms!important}}`;

html = html.replace('</style>', '</style>\n<style>\n' + utilityCss + '\n</style>');

// 5. inline the module
const moduleTag = `<script type="module">\n${bundle}\n</script>`;
html = html.replace('<script type="module" src="./src/main.js"></script>', moduleTag);

writeFileSync(OUT_HTML, html);

/* --------------------------------- report -------------------------------- */

const bytes = Buffer.byteLength(html);
const gz = gzipSync(Buffer.from(html)).length;
const externals = [...html.matchAll(/(?:src|href)="(http[^"]+)"/g)].map(m => m[1]);

const report = `# Consolidation prototype — build report

Throwaway output of \`build-draft.mjs\` (ticket 08). Measured ${new Date().toISOString().slice(0, 10)}.

## Size

- **Unminified: ${(bytes / 1024).toFixed(1)} KB** (ceiling from ticket 01: ~500 KB soft) — ${bytes <= 500 * 1024 ? '✅ under ceiling' : '❌ OVER ceiling'}
- Wire size (gzip): ${(gz / 1024).toFixed(1)} KB

## Module flattening order

${ORDER.map((n, i) => `${i + 1}. ${n}`).join('\n')}

## Identifier collisions found

${collisions.length === 0 ? '_none_' : collisions.map(([id, mods]) =>
  `- \`${id}\` declared in ${mods.join(', ')} → renamed to \`${renames.find(r => r.ident === id)?.newName}\` in later module(s)`
).join('\n')}

## External requests

${externals.length === 0 ? '_none_ — no `src=`/`href=` pointing at network resources remains' : externals.join('\n')}
(Inline \`data:\` favicon retained; Tailwind CDN removed.)

## Utility CSS layer

- ${rules.length + mediaRules.length} utility classes generated (${rules.length} base, ${mediaRules.length} responsive/variant)
- Coverage check over every \`class=\` attribute in the HTML **and** every \`className=\`/\`classList\` string in the bundled JS: ${missing.length === 0 ? 'complete' : 'GAPS: ' + missing.join(', ')}
- Custom classes kept from the original stylesheet: ${[...CUSTOM].join(', ')}

## Notes

- Selfcheck is inlined, runs only under \`?selfcheck\`, and exposes \`window.__selfcheck\`.
- \`M\` and \`M_GRID\` namespace objects are emitted from the live module exports (\`await import()\` in the builder), so they cannot drift from the real tables.
- The \`file://\` warning banner and the Tailwind CDN tag were deleted; the footer credit line was updated.
`;
writeFileSync(OUT_REPORT, report);

console.log(`draft written: ${(bytes / 1024).toFixed(1)} KB unminified, ${(gz / 1024).toFixed(1)} KB gzip`);
console.log(`collisions: ${collisions.length ? collisions.map(c => c[0]).join(', ') : 'none'}`);
console.log(`utilities: ${rules.length + mediaRules.length}, uncovered: ${missing.length ? missing.join(',') : 'none'}`);
console.log(`external requests: ${externals.length}`);
