# AI sales desk

A free, open-source assistant for people who sell online. It drafts replies to buyers, keeps track of stock and sales, answers questions about your numbers and writes product listings. It runs in your own [n8n](https://n8n.io) with your own Claude key.

[![Test](https://github.com/evildetser/ai-sales-desk/actions/workflows/test.yml/badge.svg)](https://github.com/evildetser/ai-sales-desk/actions/workflows/test.yml)

![Four examples: a checked reply, a blocked trick, a recorded sale and an answer about sales](docs/images/demo.png)

*Real screens from n8n. The AI answers are scripted for the demo, and the $1 one is wrong on purpose.*

## What it does

You write everything in one form. The desk finds the right workflow.

| You write | You get |
| --- | --- |
| `Would you take $100 for the chair?` | A checked reply to copy |
| `Sold: 2 chairs for 200` | A saved sale and new stock |
| `What should I reorder?` | Days of stock left per product |
| `How much did I sell for this month?` | An answer from your own data |
| `Write a listing for the chair` | A listing reviewed by a second agent |
| `How is this desk doing?` | A count of good, corrected and failed results |

**Replies and listings:** English, Norwegian, German, Spanish and Ukrainian. Buyers can write in any language.
**Currencies:** EUR, USD, GBP, NOK, SEK, DKK, PLN and UAH.

## Why you can trust it with prices

AI suggests, code decides.

- The price rules are plain code. A buyer cannot talk the AI into a lower price.
- Your minimum price is never sent to the AI, so it cannot leak it.
- Every number in a reply is checked. A wrong draft is replaced by a standard reply.
- The AI cannot change your data. Only your forms and a note like `Sold: 2 for 460` can.
- Nothing is sent or published automatically. You copy the text yourself.

## Quick start

You need [Docker](https://docs.docker.com/get-docker/) and an [Anthropic API key](https://platform.claude.com). n8n is free to run yourself. Claude is paid per request.

```sh
git clone https://github.com/evildetser/ai-sales-desk
cd ai-sales-desk
docker compose up -d --wait
docker compose exec n8n n8n import:workflow --separate --input=/workflows
```

Open http://localhost:5678, create your local n8n account and follow the [setup guide](docs/setup.md). It also covers n8n Cloud and n8n without Docker.

## How it works

![Sales desk workflow in n8n](docs/images/0-sales-desk.png)

| # | Workflow | Type |
| --- | --- | --- |
| 0 | Sales desk | Router |
| 1 | Shop setup | Plain automation |
| 2 | Products | Plain automation |
| 3 | Stock report | Plain automation |
| 4 | Record sale | Plain automation |
| 5 | Buyer reply | AI workflow: AI reads, code decides, AI writes, code checks |
| 6 | Sales analyst | Agent that picks its own tools |
| 7 | Listing team | Three agents: researcher, writer and reviewer |
| 8 | Results report | Plain automation |

Each workflow uses the simplest type that does the job. More in [docs/architecture.md](docs/architecture.md).

## Make it yours

Change language and currency in the setup form. To add a language, a currency or a workflow, see [docs/customize.md](docs/customize.md).

```
modules/      one folder per workflow, with its logic, prompts and nodes
shared/       languages, currencies, tables, Claude
n8n/          turns the modules into n8n files
workflows/    the built files that you import
test/         unit, end-to-end and live tests
```

## Tests

Node 22 or newer. No packages to install.

```sh
npm test            # unit tests
npm run test:e2e    # 31 steps in a shop, on a real n8n server
npm run test:live   # measures the real Claude model (needs ANTHROPIC_API_KEY, costs a little)
```

AI answers in the end-to-end test are scripted, and some are wrong on purpose. It tests the logic around the AI. Use the live test to measure the model.

## Limits

- It is not connected to any marketplace. You paste messages in and copy replies out.
- The checks find wrong numbers, prices and links. They can miss a wrong claim written in words, such as "half price", so read each draft.
- The forms have no login by default. Read [Before you go online](docs/setup.md#before-you-go-online).
- Buyer messages, product facts, list prices and sales totals are sent to Anthropic. Leave names and phone numbers out of messages you paste.

## Contributing

Ideas, bug reports and new languages are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

MIT license. Made by [Tymur Kisielov](https://www.linkedin.com/in/tymur-kisielov-38b128353) with Claude as a coding agent.
