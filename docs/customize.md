# Customize

Edit the code, run `npm run build` and import the workflows again.

| Change | File |
| --- | --- |
| Add or edit a language | `shared/languages.js` |
| Add a currency | `shared/currencies.js` |
| Claude model | `shared/config.js` |
| Price rules | `modules/reply/decide-price.js` |
| What the AI is told | the `prompt.js` or `prompts.js` file in each module |
| When to reorder | `modules/stock/stock-status.js` |

## Add a language

Copy a block in `shared/languages.js` and translate it. Ask a native speaker to read the three standard replies. The setup form, the sale notes and the checks use the new language after the next build.

## Add a workflow

1. Create `modules/<name>/` with a `workflow.js` and a `steps/` folder. `modules/results/` is a small example.
2. Give it an id in `n8n/nodes.js` and add it to `modules/index.js`.
3. Add the task to `modules/desk/tasks.js`, `modules/desk/prompt.js` and the `RUN` list in `modules/desk/workflow.js`.

A workflow gets `{ text, product, shop }` and returns `result(outcome, text, note)` from `shared/results.js`.
