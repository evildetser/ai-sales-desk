import { TABLES } from '../../shared/tables.js';
import { INPUT, agent, allFrom, calledByDesk, claudeModel, from, step, workflow } from '../../n8n/nodes.js';
import { getRows } from '../../n8n/table-nodes.js';
import { ANALYST_PROMPT } from './prompt.js';
import { shopTools } from './tool-nodes.js';

export function analyst(ai) {
  const prompt =
    '={{ "Currency: " + $json.shop.currency + "\\nProducts: " + $json.productNames + "\\nQuestion: " + $json.text }}';
  const collect = [from('Called by the desk'), allFrom('Load products'), allFrom('Load sales')];

  return workflow('analysis', '6 Sales analyst (agent with tools)', {
    nodes: [
      calledByDesk(),
      getRows('Load products', TABLES.products, [220, 0]),
      getRows('Load sales', TABLES.sales, [440, 0]),
      step('Collect data', 'analyst/collect-data', collect, [660, 0]),
      agent('Sales analyst', { prompt, system: ANALYST_PROMPT }, [900, 0]),
      claudeModel('Claude', [820, 220], ai),
      ...shopTools([980, 220]),
      step('Check the numbers', 'analyst/check-answer', [INPUT, from('Called by the desk')], [1260, 0]),
    ],
    links: [
      ['Called by the desk', 'Load products'],
      ['Load products', 'Load sales'],
      ['Load sales', 'Collect data'],
      ['Collect data', 'Sales analyst'],
      ['Claude', 'Sales analyst', 0, 'ai_languageModel'],
      ['get_product', 'Sales analyst', 0, 'ai_tool'],
      ['get_sales', 'Sales analyst', 0, 'ai_tool'],
      ['Sales analyst', 'Check the numbers'],
    ],
  });
}
