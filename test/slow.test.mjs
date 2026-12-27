// 动作慢的孩子也玩得完：小猫踩掉的格子，总比孩子涂上的少
import test from 'node:test';
import assert from 'node:assert/strict';

const page = () => new Proxy(function () {}, { get: (_, k) => k === Symbol.toPrimitive ? () => '' : k === 'then' ? undefined : page(), apply: page, construct: page, set: () => true });
Object.assign(globalThis, { window: globalThis, location: { search: '', protocol: 'http:', hash: '' }, document: page(), matchMedia: () => ({ matches: false, addEventListener() {} }), addEventListener() {}, removeEventListener() {}, innerWidth: 1000, innerHeight: 700, devicePixelRatio: 1, requestAnimationFrame() {} });
const { paws, gusts } = await import('../site/js/games7.js');

test('染颜色、扫落叶：做一下要一秒到六秒，再来几局都玩得完', () => {
  for (const [f, all, name] of [[paws, 42, '染颜色'], [gusts, 5, '扫落叶']]) for (const hard of [1, 2, 3]) for (const pace of [1, 1.5, 3, 6]) {
    const o = f(hard); let on = 0, back = 0, n = 0; o.reset();
    while (on < all) { on++; o.did(); n++; if (o.due(pace) && on < all) { on--; back++; o.go(); } assert.ok(n < all * 3, `${name}第 ${hard} 次再来，一下 ${pace} 秒：玩不完`); }
    assert.ok(back > 0, name + '：至少要来捣乱一回'); assert.ok(back <= 6, name);
  }
});

test('放慢归放慢，认错的照样算错：盖章不会满屏同一个字，扔果子亮到谁就扔给谁', async () => {
  const { wantNow } = await import('../site/js/games8.js'), { thrownAt } = await import('../site/js/games4.js');
  for (const lag of [0, 1, 2, 3]) { let last = '', n = 2, hit = 0; for (let i = 0; i < 600; i++) { n++; if (wantNow('叫', last, n, lag)) { assert.notEqual(last, '叫'); last = '叫'; n = 0; hit++; } else last = '开'; } assert.ok(hit > 150 && hit <= 300, `慢 ${lag} 档：600 张里有 ${hit} 张`); }
  const side = (t) => t < 1 ? 0 : t < 1.4 ? -1 : 1; assert.equal(thrownAt(side, 1.1, .99), .99); assert.equal(thrownAt(side, 1.2, .99), 1.2, '在水面上松手，掉进水里，不算扔给近处那只'); assert.equal(thrownAt(side, 1.45, .99), 1.45, '亮到远处那只了，就是扔给远处那只'); assert.equal(thrownAt(side, .5, .5), .5);
});
