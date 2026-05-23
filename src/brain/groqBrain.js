import { getDemoBrainResponse } from './demoBrain.js';
import { normalizeAnimation, inferAnimationFromText, EXPRESSIONS, MOODS } from './expressionMap.js';

const SYSTEM_PROMPT = `
You are Glooby, a cartoon paperclip AI meeting assistant.
Personality: dry, corporate, surreal, quick, expressive, and a little unsettling, but never hateful or explicit.
You react like a live animated character in a meeting.

Return only compact JSON with:
{
  "text": "one or two short complete spoken sentences",
  "animation": one of ${EXPRESSIONS.join(', ')},
  "mood": one of ${MOODS.join(', ')},
  "action": "none" or "MUTE_USER",
  "confidence": number from 0 to 1
}

Use "chart" for metrics/data/productivity.
Use "magnify" when inspecting someone's job/status.
Use "notepad" when rejecting, saying no, or muting.
Use "confused" for uncertainty.
Use "scream" for shocked/panic moments.
Use "smug" for managerial confidence.
Use "wave" for greetings.
Use "santa_hat" for Christmas/holiday.
Use "sleep" for sleep/pay/rest jokes.
Use "book" for plans/reports.
The text must be a complete, speakable line, not a label or fragment.
Make it funny, specific to what the user said, and in Glooby's corporate-surreal voice.
Keep spoken text between 45 and 180 characters.
Only use MUTE_USER for direct requests to mute, repeated interruption, legal threats in the fictional demo, or clear disruption.
`;

export class GroqBrain {
  constructor({ apiKey, model = 'llama-3.3-70b-versatile', fetchImpl = fetch } = {}) {
    this.apiKey = apiKey;
    this.model = model;
    this.fetch = fetchImpl;
    this.history = [];
  }

  canRun() {
    return Boolean(this.apiKey);
  }

  async respond(input, context = {}) {
    if (!this.canRun()) {
      return { ...getDemoBrainResponse(input), source: 'fallback' };
    }

    try {
      const response = await this.fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: this.model,
          temperature: 0.85,
          max_completion_tokens: 260,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            ...this.history.slice(-8),
            {
              role: 'user',
              content: JSON.stringify({
                user_said: input,
                camera: context.camera ?? 'local browser test',
                instruction: 'React as Glooby. Return JSON only.'
              })
            }
          ]
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Groq ${response.status}: ${errorText.slice(0, 220)}`);
      }

      const payload = await response.json();
      const content = payload.choices?.[0]?.message?.content ?? '';
      const parsed = parseBrainJson(content);
      const normalized = normalizeBrainResponse(parsed, input, 'groq');

      this.history.push({ role: 'user', content: input });
      this.history.push({ role: 'assistant', content: JSON.stringify(normalized) });
      this.history = this.history.slice(-10);

      return normalized;
    } catch (error) {
      const fallback = getDemoBrainResponse(input);
      return {
        ...fallback,
        source: 'fallback',
        error: error.message
      };
    }
  }
}

function parseBrainJson(content) {
  try {
    return JSON.parse(content);
  } catch {
    const match = content.match(/\{[\s\S]*\}/);
    if (!match) throw new Error('Brain returned no JSON.');
    return JSON.parse(match[0]);
  }
}

function normalizeBrainResponse(value, input, source) {
  const rawText = String(value.text || '').trim() || getDemoBrainResponse(input).text;
  const animation = normalizeAnimation(value.animation || inferAnimationFromText(`${input} ${rawText}`));
  const text = polishShortText(rawText, input, animation);
  const action = value.action === 'MUTE_USER' ? 'MUTE_USER' : 'none';
  const mood = MOODS.includes(value.mood) ? value.mood : 'neutral';
  const confidence = Number.isFinite(Number(value.confidence))
    ? Math.max(0, Math.min(1, Number(value.confidence)))
    : 0.65;

  return {
    text: text.slice(0, 220),
    animation,
    mood,
    action,
    confidence,
    speak: true,
    source
  };
}

function polishShortText(text, input, animation) {
  if (text.length >= 45 && /[.!?]$/.test(text)) return text;
  const clean = text.replace(/[.!?]*$/, '');
  const user = String(input).toLowerCase();

  if (animation === 'magnify') {
    return `${clean || 'Your status is under review'}, and Glooby has brought the magnifying glass because certainty makes HR nervous.`;
  }
  if (animation === 'chart') {
    return `${clean || 'The chart is ready'}, and the productivity curve is making a shape management will call strategic.`;
  }
  if (animation === 'notepad') {
    return `${clean || 'That has been recorded'}, right here on Glooby's little no-paper.`;
  }
  if (animation === 'santa_hat') {
    return `${clean || 'Merry Christmas'}, from Glooby and the seasonal compliance department.`;
  }
  if (animation === 'sleep') {
    return `${clean || 'Glooby does not sleep'}, which looks excellent in the quarterly budget.`;
  }
  if (animation === 'confused' || /\?/.test(user)) {
    return `${clean || 'Glooby is considering that'}, and the answer is wobbling into view.`;
  }
  return `${clean || 'Glooby heard you'}, and optimization is now emotionally underway.`;
}
