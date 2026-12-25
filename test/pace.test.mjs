// 快慢跟着孩子走：没赶上就放慢，捣乱有个头，刚换掉的还算数
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { easy, quick, tease, lately } from '../site/js/pace.js';

test('没赶上几回就放慢几档，最慢也还在动', () => {
  assert.equal(easy(0), 1); for (let i = 0; i < 20; i++) { assert.ok(easy(i + 1) <= easy(i)); assert.ok(easy(i) >= .4); }
  assert.equal(quick(2, 2), 2); let n = 2; for (let i = 0; i < 6; i++) n = quick(n, 1); assert.equal(n, 0, '一直一次就对，就快回原来的样子');
});

test('捣乱要等孩子又做成几下才来，来够几回就不来了', () => {
  const o = tease(2, 3, 4); let n = 0; for (let i = 0; i < 500; i++) if (o.due(1)) { n++; o.go(); } assert.equal(n, 0, '孩子什么也没做成，不能来捣乱');
  for (let i = 0; i < 500; i++) { o.did(); if (o.due(1)) { n++; o.go(); } } assert.equal(n, 4); o.reset(); for (let i = 0; i < 3; i++) o.did(); assert.ok(o.due(2));
});

test('刚换掉的那一个，一眨眼里还算孩子点的', () => {
  const l = lately(.5); assert.ok(!l.is(undefined, 0)); l.was('大', 10); assert.ok(l.is('大', 10.4)); assert.ok(!l.is('大', 10.6)); assert.ok(!l.is('小', 10.1));
});

test('拼门牌：半块门牌不放在小狗的家门口', () => {
  const s = readFileSync(new URL('../site/js/games5.js', import.meta.url), 'utf8'), at = s.slice(s.indexOf('const spots = () =>'), s.indexOf('lay = (o) =>')); assert.equal(at.match(/filter\(\(k\) => k !== HOME/g)?.length, 2);
});
