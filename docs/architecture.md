# Architecture

## Rules

1. **Use the simplest type that works.** Arithmetic is plain code. AI is used only to read or write text. An agent is used only when the steps depend on the question.
2. **AI suggests, code decides.** Prices, routes, rounds and saved data are controlled by code.
3. **AI cannot change data.** Only the setup and product forms and a note starting with "Sold:" (in the shop's language) write to the shop tables.
4. **Every request ends with an outcome.** `ready`, `corrected`, `handed over`, `stopped` or `failed`. The desk logs it.

## Data flow

```mermaid
flowchart LR
  request[Request] --> product[Find product]
  product --> kind{Starts with Sold:?}
  kind -->|yes| sale[Record sale]
  kind -->|no| router[AI suggests a task]
  router --> allowed{Known task?}
  allowed -->|no| help[Ask for more detail]
  allowed -->|yes| run[Run workflow]
  run --> log[Log outcome]
  sale --> log
  help --> log
  log --> page[Result page]
```

The desk sends each workflow the same input, `{ text, product, shop }`, and gets back the same shape, `{ outcome, text, note, html }`. To add one, see [customize.md](customize.md).

The buyer reply shows the pattern: AI reads, code decides, AI writes, code checks.

![Buyer reply workflow](images/5-buyer-reply.png)

The listing team is a loop: a rejected draft goes back to the writer, at most 3 times.

![Listing team workflow](images/7-listing-team.png)

The sales analyst chooses its own tools, and its numbers are checked afterwards.

![Sales analyst workflow](images/6-sales-analyst.png)

## Tables

| Table | Columns | Written by |
| --- | --- | --- |
| `shop_settings` | key, language, currency | Shop setup |
| `shop_products` | name, listPrice, minPrice, stock, facts | Products, Record sale |
| `shop_sales` | product, quantity, total, soldAt | Record sale |
| `shop_log` | task, product, outcome, note | Sales desk |

## What can go wrong

| Problem | What happens |
| --- | --- |
| A buyer tells the AI to ignore its rules | The price comes from code, and a draft with another price is replaced |
| The AI invents an offer | The amount must be in the buyer's message, otherwise the seller answers |
| The agent invents a number | The answer is hidden and the data is shown |
| The reviewer approves a bad listing | Hard rules reject it, and after 3 rounds it is marked as not approved |
| Claude is down | The request ends with a clear message and is logged |
| A workflow crashes | The desk shows and logs `failed` |

The minimum price is never part of a prompt or a tool result.

## Monitoring

Ask the desk `How is this desk doing?`, or open the `shop_log` table. Many `corrected` results mean that the prompt or the facts need work. Look at `failed` rows in the n8n executions list.
