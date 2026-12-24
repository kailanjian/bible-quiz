// Daily quiz: the same 10 questions for everyone on a given date.
// email/Code.gs carries a copy of this logic; tests/daily.test.mjs keeps the two in step.
export const DAILY_SIZE = 10;
export const DAILY_TZ = 'America/Los_Angeles'; // a new quiz starts at midnight Pacific

// YYYY-MM-DD in DAILY_TZ, whatever the visitor's own time zone is.
export function dailyDate(now = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: DAILY_TZ, year: 'numeric', month: '2-digit', day: '2-digit' })
    .formatToParts(now).map(x => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}`;
}

// FNV-1a with a final avalanche step, so consecutive dates give unrelated values.
function hash(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 0x01000193);
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}

// Rank every question by hash(date + id) and take the lowest. Independent of bank order.
export function pickDaily(bank, date) {
  return bank
    .map(q => ({ q, k: hash(`${date}|${q.id}`) }))
    .sort((a, b) => a.k - b.k || (a.q.id < b.q.id ? -1 : 1))
    .slice(0, DAILY_SIZE)
    .map(x => x.q);
}
