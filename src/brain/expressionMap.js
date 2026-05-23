export const EXPRESSIONS = [
  'idle',
  'talking',
  'scream',
  'smug',
  'confused',
  'magnify',
  'notepad',
  'book',
  'santa_hat',
  'wave',
  'sleep',
  'chart',
  'star'
];

export const MOODS = [
  'neutral',
  'friendly',
  'smug',
  'confused',
  'alarmed',
  'analytical',
  'dismissive',
  'celebratory',
  'tired',
  'festive'
];

export function normalizeAnimation(animation) {
  if (animation === 'excited') return 'scream';
  if (EXPRESSIONS.includes(animation)) return animation;
  return 'talking';
}

export function inferAnimationFromText(text) {
  const lower = String(text).toLowerCase();
  if (/chart|metric|number|productivity|analytics|graph|performance|efficiency|data/.test(lower)) return 'chart';
  if (/fired|layoff|replace|unnecessary|job|audit|inspect|review/.test(lower)) return 'magnify';
  if (/no|denied|mute|muted|objection|legal|lawsuit|policy/.test(lower)) return 'notepad';
  if (/christmas|holiday|merry|festive/.test(lower)) return 'santa_hat';
  if (/sleep|tired|salary|pay|benefit|rest/.test(lower)) return 'sleep';
  if (/hello|hi|morning|welcome|hey/.test(lower)) return 'wave';
  if (/wow|great|star|amazing|excellent|success/.test(lower)) return 'star';
  if (/what|why|how|confused|understand|question/.test(lower)) return 'confused';
  if (/book|plan|report|document|strategy|roadmap/.test(lower)) return 'book';
  if (/panic|bad|danger|urgent|shout|scream/.test(lower)) return 'scream';
  if (/obviously|efficient|optimize|business|management/.test(lower)) return 'smug';
  return 'talking';
}
