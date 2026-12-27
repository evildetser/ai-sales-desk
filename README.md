# AI sales desk

An assistant for a small shop, built in n8n. One form takes any request: a message from a buyer, a question about stock or sales, a sale to record, or a listing to write. The desk starts the right workflow, checks the result and logs what happened.

![Sales desk workflow in n8n](docs/images/0-sales-desk.png)

| # | Workflow | Type | What it does | What keeps it safe |
| --- | --- | --- | --- | --- |
| 0 | Sales desk | Router | Starts one of the workflows below | Code accepts only known tasks |
| 1 | Products | Plain automation | Adds products and creates the database | Refuses impossible prices and stock |
| 2 | Stock report | Plain automation | Days of stock left, what to reorder | No AI |
| 3 | Record sale | Plain automation | Saves a sale and lowers the stock | Only the text "Sold:" starts it, never the AI |
| 4 | Buyer reply | AI workflow | Drafts a Norwegian reply | Code sets the price and checks the draft |
| 5 | Sales analyst | Agent with tools | Answers questions from live sales | Hides answers with numbers no tool returned |
| 6 | Listing team | Three agents | Researcher, writer and reviewer | Hard rules overrule the reviewer, at most 3 rounds |
| 7 | Results report | Plain automation | Counts how requests ended | No AI |

Data lives in n8n data tables, so no other service is needed. Drafts are copied by hand: nothing is sent or published automatically.

## Start

You need n8n and an Anthropic API key. Built and tested on n8n 2.49.

```sh
n8n import:workflow --separate --input=workflows/
```

Then, in n8n:

1. Select your Anthropic credential in the Claude nodes of workflows 0, 4, 5 and 6.
2. Publish workflows 1 to 7, then workflow 0.
3. Open the form in **1 Products** and add your products. This also creates the tables.
4. Open the form in **0 Sales desk** and use it.

You can also import the files one by one in the editor. Then check that the "Run ..." nodes in workflow 0 point to the right workflows.

| Write this | You get |
| --- | --- |
| `Hei, kan du ta 230 kr?` | A checked reply to the buyer |
| `Sold: 2 blocks for 460` | A saved sale and new stock |
| `What should I reorder?` | A stock report |
| `How much did I sell for this month?` | An answer from your sales |
| `Write a listing for the candle` | A reviewed listing |
| `How is this desk doing?` | A count of results |

## The agents

**Sales analyst.** Claude decides which tools to call, in what order and with what arguments.

![Sales analyst workflow](docs/images/5-sales-analyst.png)

**Listing team.** The researcher looks up facts, the writer drafts and the reviewer gives feedback. A rejected draft goes back to the writer.

![Listing team workflow](docs/images/6-listing-team.png)

## Project structure

Each folder in `modules/` is one workflow with everything it needs.

```
modules/
  desk/         router, product matching, list of tasks
  products/     product form and checks
  stock/        stock report
  sale/         sale notes
  reply/        price rules, prompts, reply checks
  analyst/      agent tools and the number check
  listing/      agent prompts and hard rules
  results/      result counts
shared/         used by several modules: Claude, tables, sales, numbers
n8n/            builds n8n nodes and the workflow files
test/           unit, end-to-end and live tests
workflows/      built files to import (do not edit by hand)
```

Inside a module, `workflow.js` describes the nodes, `steps/` has one file per Code node, and the other files hold the logic. How it fits together: [docs/architecture.md](docs/architecture.md).

After a change, run `npm run build` and import again.

## Tests

Node 22 or newer. No dependencies to install.

```sh
npm test            # unit tests
npm run check       # are the built workflows up to date?
npm run test:e2e    # a day in the shop on a real n8n server (needs n8n installed)
npm run test:live   # the real Claude model (needs ANTHROPIC_API_KEY, costs a little)
```

The end-to-end test starts with an empty database and runs 26 steps in order: it adds products, records sales, checks that stock went down, and asks the agents about the same data. Its AI answers are scripted, some wrong on purpose, so it tests the logic around the AI.

The live test measures the model itself: how many requests it routes, reads and answers correctly.

## Limits

- The checks find wrong numbers, prices and links. They can miss a wrong claim without a number, so read each draft.
- The desk does not connect to Finn. Text is pasted in and copied out.
- Two sales recorded at the same moment could give a wrong stock count.
- The forms have no login by default. Turn on form authentication before you put them online.

## About

By [Tymur Kisielov](https://www.linkedin.com/in/tymur-kisielov-38b128353), built with Claude as a coding agent. MIT license.
