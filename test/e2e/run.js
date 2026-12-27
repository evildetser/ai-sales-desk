// Runs a day in the shop through a real n8n server, starting with an empty database. Needs n8n on PATH, or set N8N_BIN.

import { execFileSync, spawn } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { allWorkflows } from '../../modules/index.js';
import { startFakeAi } from './fake-ai.js';
import { JOURNEY } from './journey.js';

const N8N = process.env.N8N_BIN || 'n8n';
const N8N_PORT = 5690; // 5679 is taken by the n8n task broker
const AI_PORT = 9911;
const BASE_URL = `http://127.0.0.1:${N8N_PORT}`;
const AI_URL = `http://127.0.0.1:${AI_PORT}`;
const CREDENTIAL = { id: 'fakeAnthropic001', name: 'Fake Anthropic' };

const workDir = fileURLToPath(new URL('../../.n8n-test', import.meta.url));
const env = {
  ...process.env,
  N8N_USER_FOLDER: workDir,
  N8N_LISTEN_ADDRESS: '127.0.0.1',
  N8N_PORT: String(N8N_PORT),
  N8N_WEBHOOK_URL: BASE_URL,
  N8N_DIAGNOSTICS_ENABLED: 'false',
  NO_PROXY: '127.0.0.1,localhost',
  no_proxy: '127.0.0.1,localhost',
};

const n8n = (...args) => execFileSync(N8N, args, { env, stdio: 'ignore' });

// n8n can hold a result page open while the workflow is still running, so every request may time out.
const request = (url, options) => fetch(url, { ...options, signal: AbortSignal.timeout(3000) });

async function waitFor(check, seconds, what) {
  for (const end = Date.now() + seconds * 1000; Date.now() < end; await sleep(500)) {
    if (await check().catch(() => false)) return;
  }
  throw new Error(`Timed out waiting for ${what}`);
}

const pageText = (html) =>
  html
    .replace(/<(style|script)[\s\S]*?<\/\1>/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ');

async function submit({ form: formPath, fields, expect }) {
  const form = new FormData();
  fields.forEach((value, index) => form.append(`field-${index}`, String(value)));
  const response = await request(`${BASE_URL}/form/${formPath}`, { method: 'POST', body: form });
  const { formWaitingUrl } = await response.json();

  let text = '';
  const isDone = async () => {
    text = pageText(await (await request(formWaitingUrl)).text());
    return expect.every((part) => text.includes(part));
  };
  await sleep(500);
  await waitFor(isDone, 25, 'the result page').catch(() => {});
  return text;
}

function problemsIn({ expect }, text, ai) {
  const problems = expect.filter((part) => !text.includes(part)).map((part) => `missing "${part}"`);
  if (ai.unexpected.length) problems.push(`extra AI calls: ${ai.unexpected.join(', ')}`);
  const unused = Object.entries(ai.script).filter(([, answers]) => answers.length);
  if (unused.length) problems.push(`AI roles not used fully: ${unused.map(([role]) => role).join(', ')}`);
  if (ai.prompts.some((prompt) => /\b220\b|minPrice/.test(prompt)))
    problems.push('minimum price was sent to the AI');
  return problems;
}

rmSync(workDir, { recursive: true, force: true });
mkdirSync(workDir);

const credentialFile = join(workDir, 'credentials.json');
writeFileSync(
  credentialFile,
  JSON.stringify([{ ...CREDENTIAL, type: 'anthropicApi', data: { apiKey: 'test', url: AI_URL } }]),
);
n8n('import:credentials', `--input=${credentialFile}`);

const workflows = allWorkflows({ url: `${AI_URL}/v1/messages`, credentials: { anthropicApi: CREDENTIAL } });
const workflowFile = join(workDir, 'workflows.json');
writeFileSync(workflowFile, JSON.stringify(Object.values(workflows)));
n8n('import:workflow', `--input=${workflowFile}`);
// The desk calls the others, so n8n wants it published last.
for (const { id } of Object.values(workflows).reverse()) n8n('publish:workflow', `--id=${id}`);

const ai = await startFakeAi(AI_PORT);
const server = spawn(N8N, ['start'], { env, stdio: process.env.DEBUG ? 'inherit' : 'ignore' });
let failed = 0;

try {
  await waitFor(async () => (await request(`${BASE_URL}/form/sales-desk`)).ok, 120, 'n8n');
  for (const testCase of JOURNEY) {
    Object.assign(ai, { script: structuredClone(testCase.ai), prompts: [], unexpected: [] });
    const text = await submit(testCase);
    const problems = problemsIn(testCase, text, ai);
    console.log(`${problems.length ? 'FAIL' : 'ok  '} ${testCase.name}`);
    if (problems.length) {
      failed += 1;
      console.log(`     ${problems.join('; ')}\n     page: ${text}`);
    }
  }
} finally {
  server.kill();
  ai.close();
}

console.log(`${JOURNEY.length - failed} of ${JOURNEY.length} passed`);
process.exit(failed ? 1 : 0);
