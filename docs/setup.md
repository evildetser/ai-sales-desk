# Setup guide

## 1. Import the workflows

**Docker:** follow the quick start in the [README](../README.md#quick-start).

**n8n without Docker** (2.49 or newer):

```sh
n8n import:workflow --separate --input=workflows/
```

**n8n Cloud:** create an empty workflow, open the menu in the top right corner and choose **Import from file**. Do this for each file in `workflows/`. Import file 0 last. n8n gives imported files new ids, so open **0 Sales desk** and choose the matching workflow in each of the six "Run ..." nodes.

## 2. Add your Claude key

1. Create a key on [platform.claude.com](https://platform.claude.com) and set a monthly spending limit.
2. In n8n, create an **Anthropic** credential with that key.
3. Select it in these nodes:

| Workflow | Nodes |
| --- | --- |
| 0 Sales desk | AI suggests a workflow |
| 5 Buyer reply | AI reads the message, AI writes the reply |
| 6 Sales analyst | Claude |
| 7 Listing team | Claude |

## 3. Publish

Publish workflows 1 to 8 first, then **0 Sales desk**.

## 4. Open your shop

Open each form from its first node in n8n:

1. **1 Shop setup:** choose language and currency. This creates the database.
2. **2 Products:** add your products. Write everything a buyer may ask about in Facts, because the AI may only use that.
3. **0 Sales desk:** use it. Bookmark this form.

## Update a product

Use the same name in the Products form again. To delete a product or correct a sale, edit the tables under **Data tables** in n8n: `shop_products` and `shop_sales`.

## Before you go online

Anyone with the link can open an n8n form. The Docker file only opens n8n on your own computer. If you use n8n Cloud or a server, open the form node in workflows 0, 1 and 2 and set **Authentication** to **Basic Auth**.

## Problems

| What you see | What to do |
| --- | --- |
| Set up your shop first | Open the form in 1 Shop setup |
| I need more detail, every time | Check the Anthropic credential in workflow 0 |
| This workflow failed | Open **Executions** in n8n and look at the last red one |
| Which product? | Write the product name in the Product field |
| Many replies are corrected | Add more facts to the product |
