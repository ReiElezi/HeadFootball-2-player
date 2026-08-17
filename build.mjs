/**
 * build.mjs
 * Ndërton një SKEDAR TË VETËM HTML që përmban gjithë lojën:
 * CSS-ja dhe i gjithë JS-i futen brenda, ndaj skedari hapet me dopio-klik
 * në çdo kompjuter — pa server, pa Python, pa asgjë të instaluar.
 *
 * Përdorimi:  node build.mjs      (ose kliko build.bat)
 * Rezultati:  UltimateHeadFootball.html
 */

import { readFileSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const OUT = join(ROOT, 'UltimateHeadFootball.html');
const TMP = join(ROOT, '.bundle.tmp.js');

const CSS_FILES = ['style.css', 'menu.css', 'game.css', 'animations.css', 'responsive.css'];

/** Bashkon të gjitha modulet ES6 në një skedar të vetëm me esbuild. */
function bundleJs() {
  // Në Windows npx është .cmd, ndaj duhet ekzekutuar përmes shell-it.
  execFileSync('npx', [
    '--yes', 'esbuild@0.23.1',
    join(ROOT, 'js', 'main.js'),
    '--bundle',
    '--format=iife',
    '--target=es2020',
    '--minify',
    `--outfile=${TMP}`
  ], { stdio: 'inherit', cwd: ROOT, shell: true });

  const code = readFileSync(TMP, 'utf8');
  rmSync(TMP, { force: true });          // pastron skedarin e përkohshëm
  return code;
}

/** Lexon dhe bashkon të gjitha stilet. */
function bundleCss() {
  return CSS_FILES
    .map(name => `/* ${name} */\n` + readFileSync(join(ROOT, 'css', name), 'utf8'))
    .join('\n');
}

/** Ndërton HTML-në përfundimtare duke zëvendësuar lidhjet me përmbajtjen. */
function build() {
  if (!existsSync(join(ROOT, 'index.html'))) {
    throw new Error('index.html nuk u gjet — ekzekutoje skriptin brenda dosjes së lojës.');
  }

  console.log('▸ Duke bashkuar JavaScript-in …');
  const js = bundleJs();

  console.log('▸ Duke bashkuar CSS-në …');
  const css = bundleCss();

  console.log('▸ Duke ndërtuar skedarin e vetëm …');
  let html = readFileSync(join(ROOT, 'index.html'), 'utf8');

  // Heq lidhjet e jashtme të CSS-së dhe fut stilet brenda.
  html = html.replace(/\n\s*<link rel="stylesheet" href="css\/[^"]+" \/>/g, '');
  html = html.replace('</head>', `  <style>\n${css}\n  </style>\n</head>`);

  // Heq skriptin modul dhe paralajmërimin për file:// (nuk nevojitet më).
  html = html.replace(/\n\s*<script type="module" src="js\/main\.js"><\/script>/, '');
  html = html.replace(
    /\n\s*<!-- Zbulimi i hapjes me file:\/\/[\s\S]*?<\/script>/,
    ''
  );
  html = html.replace(/\n\s*<!-- Shfaqet vetëm kur faqja hapet me dopio-klik \(file:\/\/\) -->[\s\S]*?<\/div>\n\s*<\/div>/,
    '\n        </div>');

  // Fut lojën e bashkuar.
  html = html.replace('</body>', `  <script>\n${js}\n  </script>\n</body>`);

  writeFileSync(OUT, html, 'utf8');

  const kb = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(0);
  console.log(`\n✅ Gati: UltimateHeadFootball.html  (${kb} KB)`);
  console.log('   Dërgoja shokut — e hap me dopio-klik, pa instaluar asgjë.\n');
}

build();
