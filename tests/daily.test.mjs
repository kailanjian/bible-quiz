// Run: node --test tests/daily.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { dailyDate, pickDaily } from '../js/daily.js';
import { formatQuestion } from '../js/render.js';

const read = p => readFileSync(new URL(p, import.meta.url), 'utf8');
const bank = JSON.parse(read('../data/questions.json'));
const gs = vm.createContext({});
vm.runInContext(read('../email/Code.gs'), gs);
const ids = qs => Array.from(qs, q => q.id);

test('same date gives the same 10 distinct questions, in any bank order', () => {
  const a = ids(pickDaily(bank, '2026-12-24'));
  assert.equal(new Set(a).size, 10);
  assert.deepEqual(ids(pickDaily([...bank].reverse(), '2026-12-24')), a);
  assert.notDeepEqual(ids(pickDaily(bank, '2026-12-25')), a);
});

test('the date rolls over at midnight Pacific, including daylight time', () => {
  assert.equal(dailyDate(new Date('2026-12-25T07:59:00Z')), '2026-12-24');
  assert.equal(dailyDate(new Date('2026-12-25T08:00:00Z')), '2026-12-25');
  assert.equal(dailyDate(new Date('2026-07-01T07:00:00Z')), '2026-07-01');
});

test('the email script picks and words questions exactly like the site', () => {
  for (let d = 1; d <= 31; d++) {
    const date = `2027-01-${String(d).padStart(2, '0')}`;
    assert.deepEqual(ids(gs.pickDaily(bank, date)), ids(pickDaily(bank, date)));
  }
  for (const q of bank) assert.equal(gs.formatQuestion(q), formatQuestion(q), q.id);
});
