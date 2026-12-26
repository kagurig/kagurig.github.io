// https://about.kagurig.com に上げる分を out/ に書き出す。ページの中身は GitHub Pages と同じ
// 使い方: node scripts/build-domain.mjs && npx wrangler deploy
import fs from 'node:fs';
import path from 'node:path';

const OUT = 'out';
const SITE = 'https://about.kagurig.com';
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
  if (clean) fs.writeFileSync(file, clean(fs.readFileSync(file, 'utf8')));
}

// 検索に出すページの一覧。URL は各ページの canonical と同じにする（検索に出すのは about.kagurig.com の方で、kagurig.github.io は同じ中身の控え）
const pages = ['index.html', 'story.html', ...fs.readdirSync('news').filter((f) => f.endsWith('.html')).map((f) => `news/${f}`)];
const urls = pages.map((f) => {
  const u = `${SITE}/${f.replace(/(index)?\.html$/, '')}`;
  if (!fs.readFileSync(f, 'utf8').includes(`<link rel="canonical" href="${u}">`)) throw new Error(`${f} の canonical を ${u} にする`);
  return u;
});
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `<url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
