import { TABLES } from '../../shared/tables.js';
import {
  INPUT,
  agent,
  allFrom,
  calledByDesk,
  claudeModel,
  from,
  ifEquals,
  step,
  workflow,
} from '../../n8n/nodes.js';
import { getRows } from '../../n8n/table-nodes.js';
import { shopTools } from '../analyst/tool-nodes.js';
import { RESEARCHER_PROMPT, REVIEWER_PROMPT, WRITER_PROMPT } from './prompts.js';

// The step "Collect data" prepares `listPriceText` and `shop`, so every agent sees the same price and language.
const data = (field) => `$("Collect data").first().json.${field}`;

const RESEARCH = '={{ "Product: " + $json.product.name + "\\nThe seller asks: " + $json.text }}';
const WRITE = `={{ "Write in: " + ${data('shop.language')} + "\\nList price: " + ${data('listPriceText')} + "\\n\\nBrief:\\n" + $("Researcher").first().json.output + ($json.feedback ? "\\n\\nYour last draft:\\n" + $json.listing + "\\n\\nFeedback:\\n" + $json.feedback : "") }}`;
const REVIEW = `={{ "Language: " + ${data('shop.language')} + "\\nFacts: " + ${data('product.facts')} + "\\nList price: " + ${data('listPriceText')} + "\\n\\nListing:\\n" + $json.output }}`;

export function listing(ai) {
  const collect = [from('Called by the desk'), allFrom('Load products'), allFrom('Load sales')];
  const judge = [INPUT, "$('Writer').first(0, $runIndex).json", from('Called by the desk'), '$runIndex'];

  return workflow('listing', '7 Listing team (three agents)', {
    nodes: [
      calledByDesk(),
      getRows('Load products', TABLES.products, [220, 0]),
      getRows('Load sales', TABLES.sales, [440, 0]),
      step('Collect data', 'analyst/collect-data', collect, [660, 0]),
      agent('Researcher', { prompt: RESEARCH, system: RESEARCHER_PROMPT }, [880, 0]),
      agent('Writer', { prompt: WRITE, system: WRITER_PROMPT }, [1240, 0]),
      agent('Reviewer', { prompt: REVIEW, system: REVIEWER_PROMPT }, [1600, 0]),
      step('Judge draft', 'listing/judge-draft', judge, [1960, 0]),
      ifEquals('Finished?', '={{ $json.next }}', 'finish', [2180, 0]),
      step('Finish listing', 'listing/finish-listing', [INPUT], [2400, -100]),
      ...shopTools([860, 280]),
      claudeModel('Claude', [1240, 280], ai),
    ],
    links: [
      ['Called by the desk', 'Load products'],
      ['Load products', 'Load sales'],
      ['Load sales', 'Collect data'],
      ['Collect data', 'Researcher'],
      ['Researcher', 'Writer'],
      ['Writer', 'Reviewer'],
      ['Reviewer', 'Judge draft'],
      ['Judge draft', 'Finished?'],
      ['Finished?', 'Finish listing', 0],
      ['Finished?', 'Writer', 1],
      ['Claude', 'Researcher', 0, 'ai_languageModel'],
      ['Claude', 'Writer', 0, 'ai_languageModel'],
      ['Claude', 'Reviewer', 0, 'ai_languageModel'],
      ['get_product', 'Researcher', 0, 'ai_tool'],
      ['get_sales', 'Researcher', 0, 'ai_tool'],
    ],
  });
}
