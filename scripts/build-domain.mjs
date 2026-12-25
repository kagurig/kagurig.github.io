// https://about.kagurig.com に上げる分を out/ に書き出す。ページの中身は GitHub Pages と同じ
// 使い方: node scripts/build-domain.mjs && npx wrangler deploy
import fs from 'node:fs';
import path from 'node:path';

const OUT = 'out';
const FROM = 'https://kagurig.github.io';
const TO = 'https://about.kagurig.com';
const PAGES = ['index.html', 'story.html', 'news', 'css', 'js', 'assets'];

// 配る分からはコメントを外す
const strip = {
  '.html': (t) => t.replace(/[ \t]*<!--[\s\S]*?-->\n?/g, ''),
  '.css': (t) => t.replace(/[ \t]*\/\*[\s\S]*?\*\/\n?/g, '\n'),
  '.js': (t) => t.replace(/^[ \t]*\/\/.*\n/gm, '').replace(/[ \t]+\/\/ .*$/gm, ''),
};

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT);
for (const p of PAGES) {
  fs.cpSync(p, path.join(OUT, p), { recursive: true, filter: (f) => !path.basename(f).startsWith('.') });
}

for (const f of fs.readdirSync(OUT, { recursive: true })) {
  const file = path.join(OUT, f);
  const clean = strip[path.extname(file)];
  if (clean) fs.writeFileSync(file, clean(fs.readFileSync(file, 'utf8')).replaceAll(FROM, TO));
}

// 検索に出すのは kagurig.github.io だけ。こちらも出すときは、この行を外す
fs.writeFileSync(path.join(OUT, '_headers'), '/*\n  X-Robots-Tag: noindex\n');
