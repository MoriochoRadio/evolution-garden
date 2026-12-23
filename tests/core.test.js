// 시뮬레이션 코어 검사. index.html에서 스크립트를 꺼내 화면 없이 돌린다.
//   node --test tests/core.test.js
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const js = html.slice(html.lastIndexOf('<script>') + 8, html.lastIndexOf('</script>'));

/* 난수를 고정해 언제 돌려도 같은 세계가 나오게 한다 */
function seeded(a) {
  return () => {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function world(seed) {
  Math.random = seeded(seed);
  const m = { exports: {} };
  new Function('module', js)(m);
  m.exports.reset();
  return m.exports;
}
const run = (w, n) => { for (let i = 0; i < n; i++) w.step(); return w; };
const digest = S => createHash('sha256').update(JSON.stringify([S.tick, S.maxGen,
  S.foods.map(f => [f.x, f.y, f.e, f.meat]),
  S.creatures.map(c => [c.x, c.y, c.dir, c.energy, c.age, c.kills, c.children, c.gen, c.g])])).digest('hex').slice(0, 16);

test('규칙은 2026-12-16 판(a7fae74)과 한 자리도 다르지 않다', () => {
  // 같은 난수로 옛 코드를 3,000틱 돌려 얻은 값
  assert.equal(digest(run(world(1), 3000).S), '9b92619bfb8cd006');
  assert.equal(digest(run(world(8), 3000).S), 'ff10702c7bc013e8');
});

test('저장했다 열면 생명체·먹이·설정·기록이 그대로다', () => {
  const a = run(world(3), 1500), json = a.serialize();
  const b = world(99);
  b.deserialize(json);
  assert.equal(digest(b.S), digest(a.S));
  assert.deepEqual(b.S.hist, a.S.hist);
  assert.deepEqual(b.S.events, a.S.events);
  assert.deepEqual(b.S.marks, a.S.marks);
  assert.equal(b.S.founders.length, a.S.founders.length);
  assert.equal(b.biggestFamily().count, a.biggestFamily().count);
});

test('덧붙인 칸이 없는 옛 저장 파일도 열리고 계속 돌아간다', () => {
  const a = run(world(3), 900), old = JSON.parse(a.serialize());
  for (const k of ['hist', 'events', 'marks', 'founders']) delete old[k];
  for (const c of old.creatures) delete c.fam;
  const b = world(5);
  b.deserialize(JSON.stringify(old));
  assert.equal(b.S.creatures.length, a.S.creatures.length);
  assert.equal(b.S.hist.t.length, 0);
  assert.ok(b.S.founders.length > 0, '첫 세대를 새로 뽑아 겨루기가 된다');
  run(b, 300);
  assert.equal(b.S.tick, 1200);
  assert.ok(b.S.hist.t.length >= 10);
  assert.ok(b.story().title);
});

test('자동 저장본은 가볍고 다시 열린다', () => {
  const a = run(world(8), 2500), small = a.serialize(true);
  assert.ok(small.length < a.serialize().length * 0.6);
  assert.ok(small.length < 1_500_000, `${small.length}자`);
  const b = world(1);
  b.deserialize(small);
  assert.equal(b.S.creatures.length, a.S.creatures.length);
});

test('망가진 파일은 거절하고 지금 세계를 건드리지 않는다', () => {
  const w = run(world(2), 200), before = digest(w.S);
  const good = JSON.parse(w.serialize());
  const broken = [
    '{', 'null', JSON.stringify({ ...good, v: 2 }), JSON.stringify({ ...good, foods: [{ x: 1 }] }),
    JSON.stringify({ ...good, creatures: [{ ...good.creatures[0], g: { ...good.creatures[0].g, brain: [1, 2] } }] })
  ];
  for (const s of broken) assert.throws(() => w.deserialize(s));
  assert.equal(digest(w.S), before);
});

test('덧붙인 칸만 망가졌으면 그 칸만 버리고 연다', () => {
  const w = run(world(2), 400), d = JSON.parse(w.serialize());
  d.hist.herb.pop(); d.founders = [{ hue: 1 }]; d.events = 'x'; d.marks = { find: { t: 'a' } };
  w.deserialize(JSON.stringify(d));
  assert.equal(w.S.hist.t.length, 0);
  assert.deepEqual(w.S.events, []);
  assert.deepEqual(w.S.marks, {});
  assert.ok(w.S.founders.length > 1);
});

test('기록은 처음부터 지금까지 남고 길이는 넘치지 않는다', () => {
  const w = run(world(4), 30 * 601);
  const h = w.S.hist;
  assert.ok(h.t.length <= w.HIST_MAX);
  assert.equal(h.every, 60);
  assert.equal(h.t[0], 60);
  assert.equal(h.t[h.t.length - 1], w.S.tick);
  for (let i = 1; i < h.t.length; i++) assert.ok(h.t[i] > h.t[i - 1]);
  for (const k of ['gen', 'plant', 'meat', 'herb', 'carn', 'skill']) assert.equal(h[k].length, h.t.length);
});

test('겨루기: 처음엔 비슷하고, 세대가 쌓이면 지금 세대가 훨씬 많이 먹는다', () => {
  const w = world(4);
  const score = () => {
    let a = 0, b = 0;
    for (let i = 0; i < 20; i++) { const d = w.makeDuel(...w.duelTeams()); while (w.stepDuel(d)); a += d.sides[0].eaten; b += d.sides[1].eaten; }
    return b / a;
  };
  const early = score();
  run(w, 6000);
  const late = score();
  assert.ok(early > 0.6 && early < 1.7, `처음 ${early.toFixed(2)}배`);
  assert.ok(late > 2, `6,000틱 뒤 ${late.toFixed(2)}배`);
});

test('겨루기는 정원을 건드리지 않는다', () => {
  const w = run(world(6), 600), before = digest(w.S);
  const d = w.makeDuel(...w.duelTeams());
  while (w.stepDuel(d));
  assert.equal(digest(w.S), before);
});

test('먹이 쪽으로 가는 비율은 25% 언저리에서 시작해 오른다', () => {
  const w = run(world(4), 300);
  const first = w.recent(w.S.hist.skill, 10);
  run(w, 5700);
  const later = w.recent(w.S.hist.skill, 10);
  assert.ok(Math.abs(first - 0.25) < 0.08, `처음 ${first}`);
  assert.ok(later > 0.5, `나중 ${later}`);
});

test('지금 벌어지는 일: 시작·전멸·빈 정원을 알아본다', () => {
  const w = run(world(1), 30);
  assert.equal(w.story().key, 'start');
  for (const c of w.S.creatures) c.dead = true;
  w.step();
  assert.equal(w.story().key, 'extinct');
  w.S.settings.autoRestock = false;
  for (const c of w.S.creatures) c.dead = true;
  w.step();
  assert.equal(w.story().key, 'empty');
});

test('잇따른 개입은 한 줄로 합친다', () => {
  const w = world(1), n = w.S.events.length;
  for (let i = 0; i < 3; i++) w.logEvent('먹이 30개를 뿌렸습니다', 'food', { n: 30, text: k => `먹이 ${k}개를 뿌렸습니다` });
  assert.equal(w.S.events.length, n + 1);
  assert.equal(w.S.events.at(-1).msg, '먹이 90개를 뿌렸습니다');
});
