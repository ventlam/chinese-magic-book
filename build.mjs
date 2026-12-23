// 整理出可以放到网站上的 dist/：去掉测试页，写好离线文件表和版本号。node build.mjs
import fs from 'node:fs'; import path from 'node:path'; import { createHash } from 'node:crypto'; import { fileURLToPath } from 'node:url';
const R = path.dirname(fileURLToPath(import.meta.url)), S = path.join(R, 'site'), D = path.join(R, 'dist');
const skip = new Set(['view.html', 'pics.html', 'package.json', 'OFL-Noto.txt']);
fs.rmSync(D, { recursive: true, force: true });
fs.cpSync(S, D, { recursive: true, filter: (f) => !skip.has(path.basename(f)) });
const files = fs.readdirSync(D, { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).map((e) => path.relative(D, path.join(e.parentPath ?? e.path, e.name)).split(path.sep).join('/')).filter((f) => f !== 'sw.js').sort();
const h = createHash('sha1'); for (const f of files) h.update(f).update(fs.readFileSync(path.join(D, f)));
const v = h.digest('hex').slice(0, 8), old = "const V = 'zaowu-1'; const FILES = ['./'];", sw = fs.readFileSync(path.join(D, 'sw.js'), 'utf8');
if (!sw.includes(old)) throw new Error('site/sw.js 的第一行被改过，请同步改 build.mjs');
fs.writeFileSync(path.join(D, 'sw.js'), sw.replace(old, `const V = 'zaowu-${v}'; const FILES = ${JSON.stringify(['./', ...files.filter((f) => f !== 'index.html' && f !== 'LICENSES.txt')])};`));
console.log(`dist/ 好了，${files.length + 1} 个文件，版本 ${v}`);
