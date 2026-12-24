// 纸条短码：版本 + 模板号 + 每个空格选第几个字 + 校验位。只能表示白名单里的字，放不进名字和别的文字
const AB = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ', V = 'Z';   // 去掉 0 O 1 I
export const TPL = {
  A: { unit: 1, parts: [['我', '你'], ['开', '关'], ['门', '灯'], '。'] },
  B: { unit: 1, parts: ['我', ['开', '关'], ['门', '灯'], '，你', ['开', '关'], ['门', '灯'], '。'] },
  C: { unit: 1, parts: [['我', '你'], ['来', '去'], ['开', '关'], ['大', '小'], ['门', '灯'], '。'] },
  D: { unit: 2, parts: ['猫在门', ['里', '外', '口'], '，狗在门', ['里', '外', '口'], '。'] },
  E: { unit: 2, parts: ['门里有', ['大', '小'], ['猫', '狗'], '，门外有', ['大', '小'], ['猫', '狗'], '。'], ok: (v) => !(v[0] === v[2] && v[1] === v[3]) },
  F: { unit: 3, parts: [['一', '三'], '只', ['大', '小'], '鸟在', ['门里', '门外', '水上'], '飞。'] },
  P: { unit: 3, parts: [['一', '三'], '只', ['大', '小'], '鸟在', ['门外', '水上'], '飞。'] }, // 新纸条用这个；F 留着，早先写的短码还打得开
  G: { unit: 3, parts: [['大', '小'], '鱼在水里，', ['大', '小'], '鸟在', ['门里', '门外', '水上'], '。'] },
  H: { unit: 4, parts: ['这只', ['猫', '狗'], '是', ['我', '你'], '的。那只', ['猫', '狗'], '是', ['我', '你'], '的。'] },
  J: { unit: 4, parts: ['大门上有', ['大', '小'], '口子，小门上有', ['大', '小'], '口子。'] },
  K: { unit: 5, parts: [['爸爸', '妈妈', '我'], '回家了，', ['爸爸', '妈妈', '我'], '也回家了。'], ok: (v) => v[0] !== v[1] },
  L: { unit: 5, parts: [['我', '爸爸', '妈妈'], '爱', ['我', '爸爸', '妈妈'], '。'], ok: (v) => v[0] !== v[1] },
  M: { unit: 6, parts: ['山上有', ['花', '云', '雨'], '，山下有', ['花', '云', '雨'], '。'] },
  // 下面几个是后来换的：配出来的每一句都像平常说的话。D H J M N 留着，早先写的短码还打得开
  U: { unit: 2, parts: ['猫在门', ['里', '外', '口'], '，狗在门', ['里', '外', '口'], '。'], ok: (v) => v[0] !== v[1] },
  Q: { unit: 4, parts: ['这只', ['猫', '狗'], '是', ['我', '你'], '的。那只', ['猫', '狗'], '是', ['我', '你'], '的。'], ok: (v) => v[1] !== v[3] },
  R: { unit: 4, parts: ['门口的', ['小猫', '小狗', '大猫', '大狗'], '，', ['大大', '小小'], '的眼，', ['大大', '小小'], '的耳。'] },
  S: { unit: 6, parts: ['山上有', ['花', '云', '雨'], '，山下有', ['花', '雨'], '。'], ok: (v) => !(v[0] === 0 && v[1] === 0 || v[0] === 2 && v[1] === 1) },
  T: { unit: 6, parts: ['天上有', ['日月', '云', '星星'], '，也有', ['日月', '云', '星星'], '。'], ok: (v) => v[0] !== v[1] },
  N: { unit: 6, parts: ['天上有', ['日', '月'], '，也有', ['云', '星星'], '。'] },
};
export const slotsOf = (t) => TPL[t].parts.filter(Array.isArray);
export const textOf = (t, v) => { let i = 0; return TPL[t].parts.map((p) => Array.isArray(p) ? p[v[i++]] : p).join(''); };
const sum = (s) => { let a = 7; for (const c of s) a = (a * 31 + c.charCodeAt(0)) % 1021; return AB[a % 32] + AB[(a >> 5) % 32]; };
export function encode(t, v) { let n = 0; slotsOf(t).forEach((o, i) => { n = n * o.length + v[i]; }); const b = V + t + AB[(n >> 5) & 31] + AB[n & 31]; return b + sum(b); }
export function decode(raw) { // 收的一方核对版本、模板、范围和校验位
  const s = String(raw || '').toUpperCase().replace(/[^0-9A-Z]/g, ''); if (s.length !== 6) return { err: '短码是 6 个字母或数字，再核对一遍。' }; if (s[0] !== V) return { err: '这张纸条来自别的版本，这里打不开。' }; const t = s[1]; if (!Object.hasOwn(TPL, t)) return { err: '没有这种纸条，再核对一遍。' }; if (sum(s.slice(0, 4)) !== s.slice(4)) return { err: '有一个字母或数字不对，再核对一遍。' };
  let n = AB.indexOf(s[2]) * 32 + AB.indexOf(s[3]); if (n < 0) return { err: '有一个字母或数字不对，再核对一遍。' }; const S = slotsOf(t), max = S.reduce((a, o) => a * o.length, 1); if (n >= max) return { err: '这张纸条超出了范围，这里打不开。' }; const v = []; for (let i = S.length - 1; i >= 0; i--) { v[i] = n % S[i].length; n = Math.floor(n / S[i].length); } if (TPL[t].ok && !TPL[t].ok(v)) return { err: '这张纸条演不出来。' }; return { t, v, unit: TPL[t].unit, text: textOf(t, v), code: s };
}
export const KEYS = [...AB];
