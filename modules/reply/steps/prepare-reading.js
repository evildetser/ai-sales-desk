import { readMessageRequest } from '../requests.js';

/** Node "Prepare reading": the first AI request. */
export function prepareReading({ text, product }) {
  return { request: readMessageRequest(text, product) };
}
