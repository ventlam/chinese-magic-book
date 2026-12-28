// 换行的时候不把一个词拆开：台词框和每关开头的话，在小屏幕上要排两三行
let cut;
const HAN = /[\u4e00-\u9fff]/, HEAD = /^([这那哪每小]|[这那哪每]?[一二两三四五六七八九十几半])$/, TAIL = /^[的了着得吗呢吧啦们儿上下里]$/;
// a、b 是挨着的两段，n 是 b 后面的那个字：分词分开了，念起来还是一个词的，就连着
const joined = (a, b, n) => HAN.test(a.at(-1)) && HAN.test(b[0]) && (
  HEAD.test(a) || TAIL.test(b) // 两|个人，小|动物，纸条|上，来|了
  || a.at(-1) === b[0] || (b[0] === '一' && (b[1] || n) === a.at(-1)) || (a.length > 1 && a.at(-1) === '一' && a.at(-2) === b[0])); // 摇|摇，读|一读，读一|读
// 把一句话切成一段一段，换行只能在段和段之间
export function pieces(t) {
  if (typeof Intl === 'undefined' || !Intl.Segmenter) return [t]; // 老浏览器没有分词，照原来的样子排
  cut ||= new Intl.Segmenter('zh', { granularity: 'word' }); const s = [...cut.segment(t)].map((x) => x.segment), out = []; let last = '';
  s.forEach((x, i) => { if (i && (joined(last, x, s[i + 1]?.[0]) || joined(out.at(-1), x, s[i + 1]?.[0]))) out[out.length - 1] += x; else out.push(x); last = x; }); return out;
}
export const whole = (t) => pieces(t).map((s) => { if (s.length < 2) return s; const e = document.createElement('span'); e.className = 'whole'; e.textContent = s; return e; });
