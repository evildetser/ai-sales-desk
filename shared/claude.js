import { MODEL } from './config.js';

const MAX_TOKENS = 1000;

/** Body of a Claude API request with one user message. */
export function claudeRequest(system, lines) {
  return {
    model: MODEL,
    max_tokens: MAX_TOKENS,
    system,
    messages: [{ role: 'user', content: lines.join('\n') }],
  };
}

/** Text of a Claude API response, or '' if the call failed. */
export function responseText(response) {
  const blocks = Array.isArray(response?.content) ? response.content : [];
  return blocks
    .filter((block) => block.type === 'text')
    .map((block) => block.text)
    .join('')
    .trim();
}

/** Parses the JSON object in a text. Returns null if there is none. */
export function parseJson(text) {
  const source = String(text ?? '');
  try {
    return JSON.parse(source.slice(source.indexOf('{'), source.lastIndexOf('}') + 1));
  } catch {
    return null;
  }
}

export function responseJson(response) {
  return parseJson(responseText(response));
}
