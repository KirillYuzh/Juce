import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASELINE_DIR = path.join(ROOT, 'tests', 'visual', 'baseline');
const ARTIFACT_DIR = path.join(ROOT, 'artifacts', 'visual');
const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/google-chrome-stable',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
].filter(Boolean);
const CHROME =
  CHROME_CANDIDATES.find((candidate) => fs.existsSync(candidate)) ?? CHROME_CANDIDATES[0];

const BOOLEAN_FLAGS = new Set(['update', 'themes', 'no-launch', 'help']);
const DEFAULT_TIMEOUT = 30_000;
const TOKENS = [
  '--tb-bg',
  '--tb-surface',
  '--tb-text-primary',
  '--tb-text-secondary',
  '--tb-border',
  '--tb-border-control',
  '--tb-primary',
];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function parseArgs(argv) {
  const flags = {};
  for (let index = 0; index < argv.length; index += 1) {
    const value = argv[index];
    if (!value.startsWith('--')) continue;
    const key = value.slice(2);
    if (BOOLEAN_FLAGS.has(key)) flags[key] = true;
    else flags[key] = argv[(index += 1)];
  }
  return flags;
}

function readThemes() {
  const source = fs.readFileSync(path.join(ROOT, 'src', 'styles', 'themes.ts'), 'utf8');
  const values = [...source.matchAll(/value:\s*'([^']+)'/g)].map((match) => match[1]);
  if (values.length === 0) {
    throw new Error('src/styles/themes.ts: не нашёл ни одной темы (value: ...).');
  }
  return values;
}

function shotList(themes) {
  return [
    {
      name: 'chat-conversation',
      story: 'chat-conversation--conversation',
      width: 1440,
      height: 900,
      theme: 'light',
    },
    {
      name: 'chat-pending',
      story: 'chat-conversation--pending-answer',
      width: 900,
      height: 700,
      theme: 'light',
    },
    {
      name: 'page-repo',
      story: 'primitives-page--repo',
      width: 1440,
      height: 900,
      theme: 'light',
    },
    {
      name: 'page-bank',
      story: 'primitives-page--bank',
      width: 1440,
      height: 900,
      theme: 'light',
    },
    {
      name: 'forms',
      story: 'primitives-forms--input-sizes',
      width: 900,
      height: 700,
      theme: 'light',
    },
    ...themes.map((theme) => ({
      name: `buttons-${theme}`,
      story: 'primitives-buttons--all-variants',
      width: 900,
      height: 700,
      theme,
    })),
  ];
}

class Cdp {
  #socket;
  #counter = 0;
  #pending = new Map();

  constructor(socket) {
    this.#socket = socket;
    socket.addEventListener('message', (event) => {
      const message = JSON.parse(event.data);
      const entry = message.id ? this.#pending.get(message.id) : undefined;
      if (!entry) return;
      this.#pending.delete(message.id);
      if (message.error) entry.reject(new Error(message.error.message));
      else entry.resolve(message.result);
    });
  }

  send(method, params = {}) {
    const id = (this.#counter += 1);
    return new Promise((resolve, reject) => {
      this.#pending.set(id, { resolve, reject });
      this.#socket.send(JSON.stringify({ id, method, params }));
    });
  }
}

async function launchChrome(port) {
  if (!fs.existsSync(CHROME)) {
    throw new Error(
      `Не нашёл Chrome по пути ${CHROME}. Задай CHROME_PATH или запусти с --no-launch.`
    );
  }

  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'juce-visual-'));

  const busy = await fetch(`http://127.0.0.1:${port}/json/version`)
    .then((response) => response.ok)
    .catch(() => false);
  if (busy) {
    throw new Error(
      `CDP на порту ${port} уже занят другим Chrome. Закройте его или передайте --port <другой>.`
    );
  }
  const child = spawn(
    CHROME,
    [
      '--headless=new',
      '--hide-scrollbars',
      `--remote-debugging-port=${port}`,
      `--user-data-dir=${profile}`,
      '--no-first-run',
      '--no-default-browser-check',
      'about:blank',
    ],
    { stdio: 'ignore' }
  );

  const deadline = Date.now() + DEFAULT_TIMEOUT;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(`http://127.0.0.1:${port}/json/version`);
      if (response.ok) return { child, profile };
    } catch {
      // Chrome ещё не поднял CDP.
    }
    await sleep(200);
  }

  child.kill();
  throw new Error(`Chrome не открыл CDP на порту ${port} за ${DEFAULT_TIMEOUT} мс.`);
}

async function connect(port) {
  let targets;
  try {
    targets = await fetch(`http://127.0.0.1:${port}/json`).then((response) => response.json());
  } catch {
    throw new Error(`Нет CDP на порту ${port}. Запусти Chrome с --remote-debugging-port=${port}.`);
  }

  const page = targets.find(
    (target) => target.type === 'page' && !target.url.startsWith('devtools://')
  );
  if (!page) throw new Error('В Chrome нет открытой вкладки (page target).');

  const socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener(
      'error',
      () => reject(new Error('Не удалось подключиться к CDP по WebSocket.')),
      {
        once: true,
      }
    );
  });

  const cdp = new Cdp(socket);
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  return cdp;
}

async function evaluate(cdp, expression) {
  const { result, exceptionDetails } = await cdp.send('Runtime.evaluate', {
    expression,
    returnByValue: true,
    awaitPromise: true,
  });
  if (exceptionDetails) {
    throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
  }
  return result.value;
}

async function waitFor(cdp, expression, timeout) {
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) {
    try {
      if (await evaluate(cdp, expression)) return true;
    } catch {
      // Документ ещё перезагружается.
    }
    await sleep(100);
  }
  return false;
}

const storyUrl = (base, story, theme) =>
  `${base}/iframe.html?id=${encodeURIComponent(story)}&viewMode=story&globals=theme:${theme}`;

async function loadStory(cdp, url, { width, height }) {
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await cdp.send('Page.navigate', { url });

  const ready = await waitFor(
    cdp,
    "document.readyState === 'complete' && (document.querySelector('#storybook-root')?.childElementCount ?? 0) > 0",
    DEFAULT_TIMEOUT
  );
  if (!ready) throw new Error(`Стори не отрисовалась за ${DEFAULT_TIMEOUT} мс: ${url}`);

  await evaluate(cdp, 'document.fonts.ready.then(() => true)');
  await evaluate(
    cdp,
    'new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve(true))))'
  );

  await cdp.send('Emulation.setEmulatedMedia', {
    media: 'screen',
    features: [{ name: 'prefers-reduced-motion', value: 'reduce' }],
  });
  await evaluate(
    cdp,
    `(() => {
      const style = document.createElement('style');
      style.textContent = '*{animation:none!important;transition:none!important;caret-color:transparent!important;scrollbar-width:none!important}*::-webkit-scrollbar{width:0!important;height:0!important}';
      document.head.appendChild(style);
      return true;
    })()`
  );
  await sleep(120);
}

async function capture(cdp) {
  const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' });
  return Buffer.from(data, 'base64');
}

function diffAgainst(baselinePath, actualBuffer) {
  const actual = PNG.sync.read(actualBuffer);
  const expected = PNG.sync.read(fs.readFileSync(baselinePath));

  if (actual.width !== expected.width || actual.height !== expected.height) {
    return {
      ratio: 1,
      diff: null,
      message: `размер ${actual.width}x${actual.height} против базового ${expected.width}x${expected.height}`,
    };
  }

  const diff = new PNG({ width: actual.width, height: actual.height });
  const changed = pixelmatch(expected.data, actual.data, diff.data, actual.width, actual.height, {
    threshold: 0.1,
    includeAA: false,
  });
  return { ratio: changed / (actual.width * actual.height), diff, message: null };
}

function writeArtifacts(name, actualBuffer, diff) {
  fs.mkdirSync(ARTIFACT_DIR, { recursive: true });
  const actualPath = path.join(ARTIFACT_DIR, `${name}.actual.png`);
  fs.writeFileSync(actualPath, actualBuffer);
  const paths = [actualPath];
  if (diff) {
    const diffPath = path.join(ARTIFACT_DIR, `${name}.diff.png`);
    fs.writeFileSync(diffPath, PNG.sync.write(diff));
    paths.push(diffPath);
  }
  return paths;
}

async function runShots(cdp, shots, { base, update, maxDiff }) {
  let failures = 0;

  for (const shot of shots) {
    const url = storyUrl(base, shot.story, shot.theme);
    await loadStory(cdp, url, shot);
    const actual = await capture(cdp);
    const baselinePath = path.join(BASELINE_DIR, `${shot.name}.png`);

    if (update) {
      fs.mkdirSync(BASELINE_DIR, { recursive: true });
      fs.writeFileSync(baselinePath, actual);
      console.log(`updated  ${shot.name}`);
      continue;
    }

    if (!fs.existsSync(baselinePath)) {
      const artifacts = writeArtifacts(shot.name, actual, null);
      console.log(
        `FAIL     ${shot.name}  нет базовой линии (${path.relative(ROOT, baselinePath)})`
      );
      console.log(`         ${artifacts.join('  ')}`);
      failures += 1;
      continue;
    }

    const { ratio, diff, message } = diffAgainst(baselinePath, actual);
    if (message || ratio > maxDiff) {
      const artifacts = writeArtifacts(shot.name, actual, diff);
      const detail =
        message ?? `diff ${(ratio * 100).toFixed(3)}% > ${(maxDiff * 100).toFixed(3)}%`;
      console.log(`FAIL     ${shot.name}  ${detail}`);
      console.log(`         ${artifacts.join('  ')}`);
      failures += 1;
      continue;
    }

    console.log(`ok       ${shot.name}  diff ${(ratio * 100).toFixed(3)}%`);
  }

  return failures;
}

const toLinear = (value) => {
  const channel = value / 255;
  return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
};

const luminance = ([r, g, b]) => 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);

const compositeOver = (fg, bg) => {
  const alpha = fg[3] ?? 1;
  return [
    fg[0] * alpha + bg[0] * (1 - alpha),
    fg[1] * alpha + bg[1] * (1 - alpha),
    fg[2] * alpha + bg[2] * (1 - alpha),
  ];
};

const contrastRatio = (a, b) => {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
};

async function readThemeTokens(cdp, base, theme) {
  const url = storyUrl(base, 'primitives-buttons--all-variants', theme);
  await loadStory(cdp, url, { width: 900, height: 700 });

  return evaluate(
    cdp,
    `(() => {
      const tokens = ${JSON.stringify(TOKENS)};
      const styles = getComputedStyle(document.documentElement);
      const probe = document.createElement('div');
      probe.style.cssText = 'position:fixed;left:-9999px;top:0;width:1px;height:1px;';
      document.body.appendChild(probe);
      const canvas = document.createElement('canvas');
      canvas.width = 1;
      canvas.height = 1;
      const context = canvas.getContext('2d', { willReadFrequently: true });
      const toRgba = (token) => {
        probe.style.backgroundColor = 'rgb(0 0 0)';
        probe.style.backgroundColor = 'var(' + token + ')';
        const resolved = getComputedStyle(probe).backgroundColor;
        context.clearRect(0, 0, 1, 1);
        context.fillStyle = resolved;
        context.fillRect(0, 0, 1, 1);
        const data = context.getImageData(0, 0, 1, 1).data;
        return [data[0], data[1], data[2], data[3] / 255];
      };
      const raw = {};
      const rgba = {};
      for (const token of tokens) {
        const value = styles.getPropertyValue(token).trim();
        raw[token] = value;
        rgba[token] = value ? toRgba(token) : null;
      }
      probe.remove();
      return { raw, rgba };
    })()`
  );
}

async function runThemeProbe(cdp, base, themes) {
  let failures = 0;

  for (const theme of themes) {
    const { raw, rgba } = await readThemeTokens(cdp, base, theme);

    const empty = TOKENS.filter((token) => !raw[token]);
    if (empty.length > 0) {
      console.log(`FAIL     ${theme}  пустые роли: ${empty.join(', ')}`);
      failures += 1;
      continue;
    }

    const missing = TOKENS.filter((token) => !rgba[token]);
    if (missing.length > 0) {
      console.log(`FAIL     ${theme}  не разрешились в цвет: ${missing.join(', ')}`);
      failures += 1;
      continue;
    }

    const bg = rgba['--tb-bg'];
    const surface = rgba['--tb-surface'];
    const text = compositeOver(rgba['--tb-text-primary'], bg);
    // Кит держит 3:1 на роли --tb-border-control (см. src/styles/contrast.test.ts),
    // а --tb-border — декоративная волосяная линия. Гейтим по контрактной роли,
    // но печатаем обе, чтобы расхождение было видно.
    const controlBorder = compositeOver(rgba['--tb-border-control'], surface);
    const decorativeBorder = compositeOver(rgba['--tb-border'], surface);
    const textRatio = contrastRatio(text, bg);
    const borderRatio = contrastRatio(controlBorder, surface);
    const decorativeRatio = contrastRatio(decorativeBorder, surface);

    const ok = textRatio >= 4.5 && borderRatio >= 3;
    if (!ok) failures += 1;

    console.log(
      `${ok ? 'ok  ' : 'FAIL'}     ${theme.padEnd(12)} ` +
        `text/bg ${textRatio.toFixed(2)}:1 (нужно 4.5)  ` +
        `border-control/surface ${borderRatio.toFixed(2)}:1 (нужно 3)  ` +
        `border/surface ${decorativeRatio.toFixed(2)}:1`
    );
  }

  return failures;
}

function usage() {
  console.log(`Использование: node scripts/visual.mjs [флаги]

  --port <n>          порт CDP, по умолчанию 9223
  --base <url>        адрес Storybook, по умолчанию http://localhost:6006
  --max-diff <ratio>  доля отличающихся пикселей, по умолчанию 0.002
  --update            записать базовые линии вместо сравнения
  --only <substring>  прогнать только шоты, в имени которых есть подстрока
  --themes            только проверка тем: роли и контраст в браузере
  --no-launch         не запускать Chrome, подключиться к уже открытому
  --help              эта справка`);
}

const flags = parseArgs(process.argv.slice(2));

if (flags.help) {
  usage();
  process.exit(0);
}

const port = flags.port ?? '9223';
const base = (flags.base ?? 'http://localhost:6006').replace(/\/$/, '');
const maxDiff = Number(flags['max-diff'] ?? '0.002');
const update = Boolean(flags.update);
const probeOnly = Boolean(flags.themes);
const themes = readThemes();
const shots = shotList(themes);

let chrome = null;

try {
  if (!flags['no-launch']) chrome = await launchChrome(port);
  const cdp = await connect(port);

  const selected = flags.only ? shots.filter((shot) => shot.name.includes(flags.only)) : shots;
  if (!probeOnly && flags.only && selected.length === 0) {
    throw new Error(`--only ${flags.only}: ни один шот не совпал.`);
  }

  let failures = 0;

  if (!probeOnly) {
    failures += await runShots(cdp, selected, { base, update, maxDiff });
  }

  if (probeOnly || !update) {
    failures += await runThemeProbe(cdp, base, themes);
  }

  if (failures > 0) {
    console.error(`\n${failures} проверок упало.`);
    process.exitCode = 1;
  } else {
    console.log('\nВсе проверки прошли.');
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  if (chrome) {
    chrome.child.kill();
    await sleep(300);
    try {
      fs.rmSync(chrome.profile, { recursive: true, force: true });
    } catch {
      // Профиль может быть ещё занят — временная папка не критична.
    }
  }
}
