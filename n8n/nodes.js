// Small helpers that produce n8n node objects.

import { bundleStep } from './bundle.js';
import { MODEL } from '../shared/config.js';

// Fixed ids, so the desk can find the other workflows after an import.
const WORKFLOW_IDS = {
  desk: 'salesDesk0000000',
  setup: 'salesDeskSetup01',
  products: 'salesDeskProd002',
  stock: 'salesDeskStock03',
  sale: 'salesDeskSale004',
  reply: 'salesDeskReply05',
  analysis: 'salesDeskSales06',
  listing: 'salesDeskTeam007',
  results: 'salesDeskStats08',
};

const CLAUDE_URL = 'https://api.anthropic.com/v1/messages';

const camelCase = (name) => name.replace(/-(\w)/g, (_, letter) => letter.toUpperCase());

export function node(name, type, typeVersion, position, parameters, extra = {}) {
  const id = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return { id, name, type, typeVersion, position, parameters, ...extra };
}

/** The first item of an earlier node, or one of its fields, inside an expression or Code node. */
export const from = (name, key) => `$('${name}').first().json${key ? `.${key}` : ''}`;
export const allFrom = (name) => `$('${name}').all()`;
export const INPUT = '$input.first().json';

export function calledByDesk() {
  return node('Called by the desk', 'n8n-nodes-base.executeWorkflowTrigger', 1.1, [0, 0], {
    inputSource: 'passthrough',
  });
}

const stepFunction = (path) => camelCase(path.split('/').at(-1));

/** A Code node that runs modules/<module>/steps/<step>.js with the given arguments. */
export function step(name, path, args, position) {
  const jsCode = `${bundleStep(path)}\n\nreturn [{ json: ${stepFunction(path)}(${args.join(', ')}) }];`;
  return node(name, 'n8n-nodes-base.code', 2, position, { jsCode });
}

export function ifEquals(name, value, expected, position) {
  const parameters = {
    conditions: {
      options: { caseSensitive: true, leftValue: '', typeValidation: 'strict', version: 2 },
      conditions: [
        {
          id: 'match',
          leftValue: value,
          rightValue: expected,
          operator: { type: 'string', operation: 'equals' },
        },
      ],
      combinator: 'and',
    },
    options: {},
  };
  return node(name, 'n8n-nodes-base.if', 2.2, position, parameters);
}

/** One output per value, plus a last output for everything else. */
export function switchOn(name, value, cases, position) {
  const values = cases.map((expected) => ({
    conditions: {
      options: { caseSensitive: true, leftValue: '', typeValidation: 'strict', version: 2 },
      conditions: [
        {
          id: expected,
          leftValue: value,
          rightValue: expected,
          operator: { type: 'string', operation: 'equals' },
        },
      ],
      combinator: 'and',
    },
    renameOutput: true,
    outputKey: expected,
  }));
  return node(name, 'n8n-nodes-base.switch', 3.2, position, {
    rules: { values },
    options: { fallbackOutput: 'extra' },
  });
}

/** A single Claude call. The request body is prepared by the step before it. */
export function claudeCall(name, position, { url = CLAUDE_URL, credentials } = {}) {
  const parameters = {
    method: 'POST',
    url,
    authentication: 'predefinedCredentialType',
    nodeCredentialType: 'anthropicApi',
    sendHeaders: true,
    headerParameters: { parameters: [{ name: 'anthropic-version', value: '2023-06-01' }] },
    sendBody: true,
    specifyBody: 'json',
    jsonBody: '={{ JSON.stringify($json.request) }}',
    options: { timeout: 30000 },
  };
  // A failed call must reach the next node, which then falls back to a safe result.
  return node(name, 'n8n-nodes-base.httpRequest', 4.2, position, parameters, {
    onError: 'continueRegularOutput',
    ...(credentials && { credentials }),
  });
}

export function claudeModel(name, position, { credentials } = {}) {
  const model = { __rl: true, mode: 'id', value: MODEL };
  return node(
    name,
    '@n8n/n8n-nodes-langchain.lmChatAnthropic',
    1.3,
    position,
    { model, options: {} },
    credentials && { credentials },
  );
}

export function agent(name, { prompt, system, maxIterations = 5 }, position) {
  const parameters = {
    promptType: 'define',
    text: prompt,
    options: { systemMessage: system, maxIterations, returnIntermediateSteps: true, enableStreaming: false },
  };
  return node(name, '@n8n/n8n-nodes-langchain.agent', 2.2, position, parameters, {
    onError: 'continueRegularOutput',
  });
}

/** A tool that an agent can call. The agent chooses `query`, the rest comes from the workflow. */
export function tool(name, path, { description, properties, args, position }) {
  const inputSchema = JSON.stringify({ type: 'object', properties, required: Object.keys(properties) });
  const parameters = {
    name,
    description,
    jsCode: `${bundleStep(path)}\n\nreturn ${stepFunction(path)}(${['query', ...args].join(', ')});`,
    specifyInputSchema: true,
    schemaType: 'manual',
    inputSchema,
  };
  return node(name, '@n8n/n8n-nodes-langchain.toolCode', 1.3, position, parameters);
}

export function runWorkflow(name, key, position) {
  const parameters = {
    workflowId: { __rl: true, mode: 'id', value: WORKFLOW_IDS[key] },
    workflowInputs: { mappingMode: 'defineBelow', value: {}, matchingColumns: [], schema: [] },
    options: { waitForSubWorkflow: true },
  };
  // A failed workflow must reach the desk, which then shows and logs the failure.
  return node(name, 'n8n-nodes-base.executeWorkflow', 1.2, position, parameters, {
    onError: 'continueRegularOutput',
  });
}

export function form(name, parameters, webhookId, position) {
  return node(
    name,
    'n8n-nodes-base.formTrigger',
    2.2,
    position,
    { ...parameters, responseMode: 'lastNode', options: {} },
    { webhookId },
  );
}

/** Last page of a form. `page` is an expression for an object with `title` and `html`. */
export function resultPage(name, webhookId, page, position) {
  const parameters = {
    operation: 'completion',
    completionTitle: `={{ ${page}.title }}`,
    completionMessage: `={{ ${page}.html }}`,
    options: {},
  };
  return node(name, 'n8n-nodes-base.form', 1, position, parameters, { webhookId });
}

/** `links` are [from, to, output = 0, type = 'main'] rows. */
export function workflow(key, name, { nodes, links }) {
  const connections = {};
  for (const [source, target, output = 0, type = 'main'] of links) {
    const outputs = ((connections[source] ??= {})[type] ??= []);
    while (outputs.length <= output) outputs.push([]);
    outputs[output].push({ node: target, type, index: 0 });
  }
  return {
    id: WORKFLOW_IDS[key],
    name,
    nodes,
    connections,
    settings: { executionOrder: 'v1' },
    pinData: {},
    active: false,
  };
}
