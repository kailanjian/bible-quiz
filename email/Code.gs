// Emails the daily Bible quiz from your Gmail each morning. Setup: see README.md.
const SITE = 'https://kailanjian.github.io/bible-quiz/';
const DAILY_SIZE = 10;
const DAILY_TZ = 'America/Los_Angeles';
const SEND_HOUR = 8;

// Run once: creates the morning trigger (safe to run again).
function subscribe() {
  unsubscribe();
  ScriptApp.newTrigger('sendDailyQuiz').timeBased().everyDays(1).atHour(SEND_HOUR).nearMinute(0).inTimezone(DAILY_TZ).create();
}

// Run to stop the emails.
function unsubscribe() {
  ScriptApp.getProjectTriggers()
    .filter(t => t.getHandlerFunction() === 'sendDailyQuiz')
    .forEach(t => ScriptApp.deleteTrigger(t));
}

// Sends today's quiz now. To add people, set the script property RECIPIENTS
// (comma-separated); they are BCC'd so they don't see each other.
function sendDailyQuiz() {
  const date = Utilities.formatDate(new Date(), DAILY_TZ, 'yyyy-MM-dd');
  const bank = JSON.parse(UrlFetchApp.fetch(SITE + 'data/questions.json').getContentText());
  const mail = buildEmail(pickDaily(bank, date), date);
  const me = Session.getEffectiveUser().getEmail();
  const others = PropertiesService.getScriptProperties().getProperty('RECIPIENTS') || '';
  MailApp.sendEmail(me, mail.subject, mail.text, { htmlBody: mail.html, bcc: others, name: 'Bible Quiz' });
}

// Questions only; answers are on the site.
function buildEmail(questions, date) {
  const link = `${SITE}#daily/${date}`;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const lines = questions.map(q => (q.original ? '* ' : '') + formatQuestion(q));
  return {
    subject: `Daily Bible Quiz: ${date}`,
    text: lines.map((l, i) => `${i + 1}. ${l}`).join('\n') + `\n\nAnswer and grade yourself: ${link}`,
    html: `<ol>${lines.map(l => `<li style="margin-bottom:8px">${esc(l)}</li>`).join('')}</ol>` +
      `<p><a href="${link}">Answer and grade yourself</a></p><p style="color:#666">* from the original diagnostic test</p>`,
  };
}

function formatQuestion(q) {
  if (/where.*find|locate/.test(q.pattern || '') && !/where do you find/i.test(q.question))
    return q.pattern === 'where_do_you_find' ? `Where do you find: ${q.question}?` : `Where do you find: ${q.question.replace(/[?.]$/, '')}?`;
  return q.question;
}

function hash(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 0x01000193);
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}

function pickDaily(bank, date) {
  return bank
    .map(q => ({ q, k: hash(`${date}|${q.id}`) }))
    .sort((a, b) => a.k - b.k || (a.q.id < b.q.id ? -1 : 1))
    .slice(0, DAILY_SIZE)
    .map(x => x.q);
}
