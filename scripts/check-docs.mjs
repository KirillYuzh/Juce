// Docs guard: locale parity, Storybook links, prose rules, manifest coverage.
// Run with `npm run check:docs`; needs a Storybook build for the link check.
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);

if (args.includes('--help') || args.includes('-h')) {
  console.log(`Usage: node scripts/check-docs.mjs [options]

  --storybook <dir>   Storybook build with index.json (default: storybook-static)
  --docs <dir>        Starlight content root (default: docs-site/src/content/docs)
  --no-manifest       Skip the src/index.ts <-> components.ts coverage check`);
  process.exit(0);
}

function option(name, fallback) {
  const index = args.findIndex((arg) => arg === name || arg.startsWith(`${name}=`));
  if (index === -1) return fallback;
  const arg = args[index];
  return arg.includes('=') ? arg.slice(arg.indexOf('=') + 1) : (args[index + 1] ?? fallback);
}

const storybookDir = path.resolve(option('--storybook', 'storybook-static'));
const docsDir = path.resolve(option('--docs', 'docs-site/src/content/docs'));
const checkManifest = !args.includes('--no-manifest');
const LOCALES = ['ru', 'en'];

const violations = [];
const report = (file, line, message) => violations.push({ file, line: line || 1, message });
const display = (file) => path.relative(process.cwd(), file) || file;

if (!fs.existsSync(docsDir)) {
  console.error(`docs: no docs directory at ${display(docsDir)}`);
  process.exit(1);
}

function walk(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) return walk(full);
    return /\.mdx?$/.test(entry.name) ? [full] : [];
  });
}

function lineAt(text, index) {
  let line = 1;
  for (let i = 0; i < index; i += 1) if (text[i] === '\n') line += 1;
  return line;
}

// Replaces fenced blocks and inline code spans with spaces, keeping offsets
// and newlines so line numbers still match the source file.
function proseOnly(text) {
  const chars = text.split('');
  const blank = (from, to) => {
    for (let i = from; i < to; i += 1) if (chars[i] !== '\n') chars[i] = ' ';
  };

  let offset = 0;
  let inFence = false;
  for (const line of text.split('\n')) {
    const end = offset + line.length;
    const fence = /^\s*(```+|~~~+)/.test(line);
    if (inFence) {
      blank(offset, end);
      if (fence) inFence = false;
    } else if (fence) {
      blank(offset, end);
      inFence = true;
    }
    offset = end + 1;
  }

  const joined = chars.join('');
  for (const match of joined.matchAll(/(`+)[\s\S]*?\1/g)) {
    blank(match.index, match.index + match[0].length);
  }
  return chars.join('');
}

function storyLinks(text) {
  const links = [];
  const re = /<StoryLink\b[^>]*?\sid\s*=\s*(["'])(.*?)\1/g;
  for (const match of text.matchAll(re)) {
    links.push({ id: match[2], line: lineAt(text, match.index) });
  }
  return links;
}

// --- Pages per locale -------------------------------------------------------

const pages = new Map();
for (const locale of LOCALES) {
  const localeDir = path.join(docsDir, locale);
  if (!fs.existsSync(localeDir)) {
    report(localeDir, 1, `missing locale directory "${locale}"`);
    pages.set(locale, new Map());
    continue;
  }
  const map = new Map();
  for (const file of walk(localeDir).sort()) {
    const slug = path
      .relative(localeDir, file)
      .split(path.sep)
      .join('/')
      .replace(/\.mdx?$/, '');
    map.set(slug, file);
  }
  pages.set(locale, map);
}

const [ru, en] = LOCALES.map((locale) => pages.get(locale));
const slugs = [...new Set([...ru.keys(), ...en.keys()])].sort();
for (const slug of slugs) {
  if (!ru.has(slug)) {
    report(
      path.join(docsDir, 'ru', `${slug}.mdx`),
      1,
      `missing page "${slug}", present only in en`
    );
  }
  if (!en.has(slug)) {
    report(
      path.join(docsDir, 'en', `${slug}.mdx`),
      1,
      `missing page "${slug}", present only in ru`
    );
  }
}

// --- Pair content: headings and StoryLink ids -------------------------------

const indexSource = fs.existsSync(path.join(storybookDir, 'index.json'))
  ? fs.readFileSync(path.join(storybookDir, 'index.json'), 'utf8')
  : null;
let storyEntries = null;
if (indexSource === null) {
  console.error(
    `docs: no Storybook index at ${display(path.join(storybookDir, 'index.json'))}; build it with \`npm run build-storybook\``
  );
  process.exit(1);
} else {
  try {
    const manifest = JSON.parse(indexSource);
    storyEntries = new Set(Object.keys(manifest.entries ?? {}));
    for (const entry of Object.values(manifest.entries ?? {})) {
      if (entry?.id) storyEntries.add(entry.id);
    }
  } catch (error) {
    console.error(
      `docs: cannot parse ${display(path.join(storybookDir, 'index.json'))}: ${error.message}`
    );
    process.exit(1);
  }
}

let linkTotal = 0;
for (const slug of slugs) {
  const contents = {};
  for (const locale of LOCALES) {
    const file = pages.get(locale).get(slug);
    if (!file) continue;
    const prose = proseOnly(fs.readFileSync(file, 'utf8'));
    const links = storyLinks(prose);
    contents[locale] = { file, prose, links };
    linkTotal += links.length;
    for (const link of links) {
      if (!storyEntries.has(link.id)) {
        report(
          file,
          link.line,
          `StoryLink id "${link.id}" is not in ${display(storybookDir)}/index.json`
        );
      }
    }
  }

  if (!contents.ru || !contents.en) continue;

  const headingCounts = LOCALES.map(
    (locale) => (contents[locale].prose.match(/^##\s+\S/gm) ?? []).length
  );
  if (headingCounts[0] !== headingCounts[1]) {
    report(
      contents.ru.file,
      1,
      `"##" heading count differs: ru ${headingCounts[0]}, en ${headingCounts[1]}`
    );
  }

  const idSets = Object.fromEntries(
    LOCALES.map((locale) => [locale, new Set(contents[locale].links.map((link) => link.id))])
  );
  for (const locale of LOCALES) {
    const other = locale === 'ru' ? 'en' : 'ru';
    for (const link of contents[locale].links) {
      if (!idSets[other].has(link.id)) {
        report(
          contents[locale].file,
          link.line,
          `StoryLink id "${link.id}" is missing in ${other}`
        );
      }
    }
  }
}

// --- Prose rules ------------------------------------------------------------

for (const locale of LOCALES) {
  for (const file of pages.get(locale).values()) {
    const text = fs.readFileSync(file, 'utf8');
    const prose = proseOnly(text);

    prose.split('\n').forEach((line, index) => {
      const position = index + 1;
      if (line.includes('—')) report(file, position, 'prose: em dash "—"');
      if (line.includes('–')) report(file, position, 'prose: en dash "–"');
      if (/^#{1,6}\s/.test(line) && (/Проверка/i.test(line) || /\bVerify/i.test(line))) {
        report(file, position, 'prose: heading mentions "Проверка"/"Verify"');
      }
      if (/^\s*-\s+\*\*/.test(line))
        report(file, position, 'prose: list item starts with a bold label "- **"');
    });

    for (const match of prose.matchAll(/<Aside\b[^>]*?\stitle\s*=\s*(["'])Не так\1/g)) {
      report(file, lineAt(prose, match.index), 'prose: <Aside title="Не так">');
    }
  }
}

// --- Manifest coverage ------------------------------------------------------

function resolveModule(fromFile, specifier) {
  const base = path.resolve(path.dirname(fromFile), specifier);
  const candidates = [
    base,
    `${base}.ts`,
    `${base}.tsx`,
    path.join(base, 'index.ts'),
    path.join(base, 'index.tsx'),
  ];
  return (
    candidates.find((candidate) => fs.existsSync(candidate) && fs.statSync(candidate).isFile()) ??
    null
  );
}

// Follows `export * from './x'` so transitively re-exported values count as public.
function exportedNames(file = 'src/index.ts', seen = new Set()) {
  const names = new Map();
  if (seen.has(file)) return names;
  seen.add(file);

  const source = fs.readFileSync(file, 'utf8');
  const withoutTypes = source.replace(/export\s+type\s*\{[\s\S]*?\}\s*;?/g, '');
  for (const block of withoutTypes.matchAll(/export\s*\{([\s\S]*?)\}/g)) {
    for (const raw of block[1].split(',')) {
      const spec = raw.trim();
      if (!spec || spec.startsWith('type ') || spec.startsWith('*')) continue;
      const name = spec
        .split(/\s+as\s+/)
        .pop()
        .trim();
      if (!name) continue;
      const local = new RegExp(`\\b${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).exec(
        source.slice(block.index)
      );
      names.set(name, { file, line: local ? lineAt(source, block.index + local.index) : 1 });
    }
  }
  for (const decl of withoutTypes.matchAll(
    /export\s+(?:async\s+)?(?:function|class|const|let|var)\s+([A-Za-z_$][\w$]*)/g
  )) {
    const name = decl[1];
    if (!names.has(name)) names.set(name, { file, line: lineAt(source, decl.index) });
  }

  for (const star of withoutTypes.matchAll(/export\s*\*\s*from\s*['"]([^'"]+)['"]/g)) {
    const target = resolveModule(file, star[1]);
    if (!target) continue;
    for (const [name, location] of exportedNames(target, seen)) {
      if (!names.has(name)) names.set(name, location);
    }
  }
  return names;
}

function manifestNames() {
  const file = 'docs-site/src/data/components.ts';
  const source = fs.readFileSync(file, 'utf8');
  const names = new Map();
  const add = (name, index) => {
    if (names.has(name)) return;
    const local = new RegExp(`\\b${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).exec(
      source.slice(index)
    );
    names.set(name, local ? lineAt(source, index + local.index) : 1);
  };
  for (const block of source.matchAll(/exports\s*:\s*\[([\s\S]*?)\]/g)) {
    for (const literal of block[1].matchAll(/'([^']+)'|"([^"]+)"/g)) {
      add(literal[1] ?? literal[2], block.index);
    }
  }
  const undocumented = /export const undocumented[^=]*=\s*\[([\s\S]*?)\]/.exec(source);
  if (undocumented) {
    for (const literal of undocumented[1].matchAll(/'([^']+)'|"([^"]+)"/g)) {
      add(literal[1] ?? literal[2], undocumented.index);
    }
  }
  return { file, names };
}

if (checkManifest) {
  const exported = exportedNames();
  const manifest = manifestNames();

  for (const [name, location] of exported) {
    if (!/^[A-Z]/.test(name)) continue;
    if (!manifest.names.has(name)) {
      report(
        location.file,
        location.line,
        `export "${name}" is missing from docs-site/src/data/components.ts (add it to componentDocs[].exports or undocumented)`
      );
    }
  }

  for (const [name, line] of manifest.names) {
    if (!exported.has(name)) {
      report(manifest.file, line, `manifest lists "${name}", but src/index.ts does not export it`);
    }
  }
}

// --- Output -----------------------------------------------------------------

violations.sort((a, b) => display(a.file).localeCompare(display(b.file)) || a.line - b.line);

if (violations.length === 0) {
  console.log(
    `docs: ok, ${ru.size} pages per locale, ${linkTotal} StoryLinks, ${checkManifest ? 'manifest matches src/index.ts' : 'manifest check skipped'}`
  );
  process.exit(0);
}

for (const violation of violations) {
  console.log(`${display(violation.file)}:${violation.line}: ${violation.message}`);
}

const files = new Set(violations.map((violation) => display(violation.file)));
console.log(
  `docs: ${violations.length} violation${violations.length === 1 ? '' : 's'} in ${files.size} file${files.size === 1 ? '' : 's'}`
);
process.exit(1);
