import { createServer } from 'node:http';

// Each role is recognised by the first words of its system prompt.
const ROLES = {
  router: 'You route requests',
  reader: 'You read messages',
  replier: 'You write short, friendly replies',
  analyst: 'You are the sales analyst',
  researcher: 'You are the researcher',
  writer: 'You are the writer',
  reviewer: 'You are the reviewer',
};

function contentFor(answer, id) {
  if (answer?.tool) return { type: 'tool_use', id: `toolu_${id}`, name: answer.tool, input: answer.input };
  return { type: 'text', text: typeof answer === 'string' ? answer : JSON.stringify(answer) };
}

/** Stands in for the Claude API. `script` holds the next answers for each role. */
export async function startFakeAi(port) {
  const fake = { script: {}, prompts: [], unexpected: [] };
  let calls = 0;

  const server = createServer(async (req, res) => {
    let body = '';
    for await (const chunk of req) body += chunk;
    const { system, messages, model } = JSON.parse(body);
    fake.prompts.push(JSON.stringify({ system, messages }));

    const role = Object.keys(ROLES).find((name) => JSON.stringify(system).includes(ROLES[name]));
    const answer = fake.script[role]?.shift();
    if (answer === undefined) fake.unexpected.push(role);

    res.setHeader('content-type', 'application/json');
    if (answer === undefined || answer === 'DOWN') {
      res
        .writeHead(400)
        .end(JSON.stringify({ type: 'error', error: { type: 'api_error', message: 'scripted failure' } }));
      return;
    }
    calls += 1;
    const content = [contentFor(answer, calls)];
    const stop_reason = content[0].type === 'tool_use' ? 'tool_use' : 'end_turn';
    const usage = { input_tokens: 1, output_tokens: 1 };
    res.end(
      JSON.stringify({
        id: `msg_${calls}`,
        type: 'message',
        role: 'assistant',
        model,
        content,
        stop_reason,
        stop_sequence: null,
        usage,
      }),
    );
  });

  await new Promise((resolve) => server.listen(port, '127.0.0.1', resolve));
  fake.close = () => server.close();
  return fake;
}
