import { inferAnimationFromText } from './expressionMap.js';

const rules = [
  {
    test: /productivity|down|chart|efficient|efficiency/i,
    animation: 'chart',
    text: 'Productivity is down. Glooby has prepared a deeply unsettling chart.'
  },
  {
    test: /fired|job|layoff|replace|unnecessary/i,
    animation: 'magnify',
    text: 'Glooby has reviewed the numbers and found a business-shaped problem.'
  },
  {
    test: /christmas|merry|holiday/i,
    animation: 'santa_hat',
    text: 'Seasonal morale protocol activated. Have a merry Christmas.'
  },
  {
    test: /mute|muted|objection|legal|lawsuit|no\b/i,
    animation: 'notepad',
    action: 'MUTE_USER',
    text: 'Your objection has been recorded as no.'
  },
  {
    test: /sleep|pay|salary|benefit/i,
    animation: 'sleep',
    text: 'Glooby does not sleep, and that looks wonderful in a budget meeting.'
  },
  {
    test: /hello|hi|morning/i,
    animation: 'wave',
    text: 'Good morning. Glooby is online.'
  }
];

export function getDemoBrainResponse(input) {
  const match = rules.find((rule) => rule.test.test(input));
  if (match) {
    const { test, ...response } = match;
    return { action: 'none', mood: 'neutral', ...response, speak: true, source: 'fallback' };
  }
  const animation = inferAnimationFromText(input);
  return {
    animation,
    speak: true,
    text: buildFallbackLine(input, animation),
    action: 'none',
    mood: animation === 'confused' ? 'confused' : 'neutral',
    source: 'fallback'
  };
}

function buildFallbackLine(input, animation) {
  const clean = String(input).trim();
  if (!clean) return 'Glooby is online and ready to optimize the room.';
  switch (animation) {
    case 'confused':
      return 'Glooby is processing that with visible concern.';
    case 'smug':
      return 'Excellent. Glooby has converted that into managerial confidence.';
    case 'book':
      return 'Glooby has opened the planning rectangle.';
    case 'scream':
      return 'That seems urgent. Glooby is escalating emotionally.';
    case 'star':
      return 'Success detected. Glooby is shining responsibly.';
    default:
      return `Glooby heard: ${clean.slice(0, 90)}. Optimization is now emotionally underway.`;
  }
}
