import { INPUT, calledByDesk, claudeCall, from, ifEquals, step, workflow } from '../../n8n/nodes.js';

export function reply(ai) {
  const request = from('Called by the desk');

  return workflow('reply', '5 Buyer reply (AI workflow)', {
    nodes: [
      calledByDesk(),
      step('Prepare reading', 'reply/prepare-reading', [INPUT], [220, 0]),
      claudeCall('AI reads the message', [440, 0], ai),
      step('Decide price', 'reply/decide-reply', [INPUT, request], [660, 0]),
      ifEquals('Safe to draft?', '={{ $json.route }}', 'draft', [880, 0]),
      claudeCall('AI writes the reply', [1100, -120], ai),
      step('Check the reply', 'reply/finish-reply', [INPUT, from('Decide price'), request], [1320, -120]),
      step('Hand to seller', 'reply/hand-over', [INPUT], [1100, 140]),
    ],
    links: [
      ['Called by the desk', 'Prepare reading'],
      ['Prepare reading', 'AI reads the message'],
      ['AI reads the message', 'Decide price'],
      ['Decide price', 'Safe to draft?'],
      ['Safe to draft?', 'AI writes the reply', 0],
      ['Safe to draft?', 'Hand to seller', 1],
      ['AI writes the reply', 'Check the reply'],
    ],
  });
}
