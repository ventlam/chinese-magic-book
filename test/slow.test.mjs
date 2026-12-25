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
