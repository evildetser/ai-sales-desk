# Contributing

Thank you for helping. Small, focused changes are easiest to review.

1. Open an issue first if the change is large.
2. Make the change in `modules/`, `shared/` or `n8n/`. Never edit `workflows/` by hand.
3. Run `npm run build` and `npm test`.
4. Add a test for new logic. If AI is involved, add a wrong AI answer to the test too.

Good first contributions: a new language, a new currency, or real buyer messages (without names) for `test/live/examples.js`.

## Rules of the project

- Code decides prices and data. AI only reads and writes text.
- Never put the minimum price in a prompt or a tool result.
- No packages: the project should run without `npm install`.
