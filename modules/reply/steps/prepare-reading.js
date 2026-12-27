import { readMessageRequest } from '../requests.js';

/** Node "Prepare reading": the first AI request. */
export function prepareReading({ text, product, shop }) {
  return { request: readMessageRequest(text, product, shop) };
}
