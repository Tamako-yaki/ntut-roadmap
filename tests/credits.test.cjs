const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
global.window = global;
for (const file of ['data/transcripts.js', 'data/plan.js', 'assets/model.js', 'assets/storage.js']) vm.runInThisContext(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'));
const { history, model, semesters, targets, storage } = Roadmap;
test('all completed records reconcile, including the user-confirmed 115-0 internship, withdrawal and zero-credit records', () => {
  assert.equal(history.flatMap(s => s.courses).length, 45);
  for (const s of history) assert.equal(model.completed([s]).total, s.reportedEarned);
  assert.deepEqual(history.map(s => s.average), [87.3, 83, 86.4, 84.3, null]);
  assert.deepEqual(model.completed(history), { total: 82, buckets: { gened: 23, major: 48, elec: 9, free: 2 }, withdrawn: 2, zeroCredit: 6 });
  assert.equal(model.earned(history.at(-1).courses[0]), 2);
  assert.equal(model.earned({ score: 'W', credits: 3 }), 0);
  assert.equal(model.earned({ score: 59, credits: 3 }), 0);
  assert.equal(model.earned({ score: 60, credits: 3 }), 3);
});
test('default category allocations project to the graduation targets, transferring elective overflow exactly once', () => {
  const p = model.project(history, semesters, { alloc: {} }, targets);
  assert.equal(p.total, 82 + 74);
  assert.equal(p.planned, 74);
  assert.equal(p.buckets.gened, 28);
  assert.equal(p.buckets.major, 63);
  assert.equal(p.overflow, 42);
  assert.equal(p.buckets.elec, 21);
  assert.equal(p.buckets.free, 44);
  assert.equal(p.categoriesEnough, true);
  assert.deepEqual(model.allocFor(semesters[0], { alloc: {} }), { gened: 4, major: 5, elec: 12, free: 0 });
});
test('free per-category allocation changes the projection without touching earned history', () => {
  const state = { alloc: { '115-2': { gened: 1, major: 10, elec: 12, free: 3 }, '116-1': { gened: 0, major: 0, elec: 6, free: 6 } } };
  const p = model.project(history, semesters, state, targets);
  assert.equal(p.total, 82 + 74 + 9 - 12);
  assert.equal(p.buckets.elec, 21);
  assert.equal(p.buckets.free, 2 + 9 + 30);
  assert.equal(p.overflow, 30);
  assert.equal(model.completed(history).total, 82);
  assert.deepEqual(model.allocFor(semesters[2], state), { gened: 0, major: 0, elec: 6, free: 6 });
  assert.deepEqual(model.allocFor(semesters[3], state), { gened: 0, major: 0, elec: 12, free: 0 });
});
test('allocations and exports validate; invalid, unknown or out-of-range entries cannot inflate credits', () => {
  const clean = storage.validate({ version: 2, alloc: { '115-1': { elec: 15 }, '999-1': { elec: 5 } } }, semesters);
  assert.deepEqual(clean.alloc['115-1'], { elec: 15 });
  assert.equal(clean.alloc['999-1'], undefined);
  assert.deepEqual(clean.alloc['116-2'], {});
  for (const data of [{ alloc: null }, { alloc: [] }, { version: 3, alloc: {} }, { alloc: { '115-1': { elec: -1 } } }, { alloc: { '115-1': { elec: 31 } } }, { alloc: { '115-1': { elec: 1.5 } } }, { alloc: { '115-1': 'x' } }]) assert.throws(() => storage.validate(data, semesters));
});
test('legacy version-1 exports still import, mapping cross credits to the free category', () => {
  const clean = storage.validate({ version: 1, checked: { '115-1::計算機演算法': true }, cross: { '116-1': 2 }, placements: {} }, semesters);
  assert.equal(clean.alloc['116-1'].free, 2);
  assert.deepEqual(clean.alloc['115-1'], {});
  assert.throws(() => storage.validate({ version: 1, checked: {}, cross: { '116-1': 31 } }, semesters));
  assert.throws(() => storage.validate({ version: 1, checked: {}, cross: { '116-1': -1 } }, semesters));
});
