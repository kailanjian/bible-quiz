# Bible Quiz
10 random questions per quiz from a bank of ~440. Questions marked * come from the original diagnostic test.
Shortcuts: Cmd/Ctrl+Enter shows the answer; G / P / M grade Got it / Partly / Missed.
Run locally: `python3 -m http.server` then open http://localhost:8000. Validate the bank: `python3 tests/validate_bank.py`. Test the daily quiz: `node --test tests/daily.test.mjs`.

## Daily quiz
The same 10 questions for everyone, changing at midnight Pacific. `#daily/YYYY-MM-DD` opens a given day. Editing the bank can change that day's picks.

## Morning email
1. At https://script.google.com create a project and paste in `email/Code.gs`.
2. Run `sendDailyQuiz` once, approve the permissions and check your inbox.
3. Run `subscribe` once. Mail then arrives daily around 8AM Pacific (Google allows about 15 minutes either way).

Run `unsubscribe` to stop. To include others, add a script property `RECIPIENTS` with comma-separated addresses.
