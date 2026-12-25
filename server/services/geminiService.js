const { GoogleGenerativeAI } = require('@google/generative-ai');

const MODEL_CANDIDATES = ['gemini-2.5-flash', 'gemini-2.0-flash'];

const getApiKey = () => {
  const key = (process.env.GEMINI_API_KEY || '').trim();
  if (!key || key.startsWith('your_') || key.includes('replace_with')) {
    return null;
  }
  return key;
};

const hasGeminiKey = () => Boolean(getApiKey());

const extractJson = (text) => {
  if (!text) throw new Error('Empty Gemini response');
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : text.trim();
  const start = candidate.indexOf('{');
  const end = candidate.lastIndexOf('}');
  if (start === -1 || end === -1) {
    throw new Error('Response did not contain a JSON object');
  }
  return JSON.parse(candidate.slice(start, end + 1));
};

const classifyGeminiError = (err) => {
  const msg = String(err?.message || '').toLowerCase();
  if (err?.status === 429 || msg.includes('429') || msg.includes('quota') || msg.includes('rate limit')) {
    return {
      code: 'RATE_LIMITED',
      notice: 'Gemini AI rate limit reached. Showing smart fallback results instead.',
    };
  }
  if (msg.includes('api key') || msg.includes('401') || msg.includes('403') || msg.includes('permission')) {
    return {
      code: 'INVALID_KEY',
      notice: 'Gemini API key is invalid or unauthorized. Showing smart fallback results instead.',
    };
  }
  return {
    code: 'AI_ERROR',
    notice: 'Gemini AI is temporarily unavailable. Showing smart fallback results instead.',
  };
};

async function generateJsonWithGemini(prompt) {
  const apiKey = getApiKey();
  if (!apiKey) {
    const err = new Error('GEMINI_API_KEY is missing');
    err.code = 'MISSING_KEY';
    throw err;
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  let lastErr;

  for (const modelName of MODEL_CANDIDATES) {
    try {
      const model = genAI.getGenerativeModel({
        model: modelName,
        generationConfig: {
          temperature: 0.2,
          responseMimeType: 'application/json',
        },
      });
      const result = await model.generateContent(prompt);
      const rawText = result.response.text();
      return extractJson(rawText);
    } catch (err) {
      lastErr = err;
      const msg = String(err?.message || '').toLowerCase();
      // Only try next candidate if the model name isn't available
      if (msg.includes('404') || msg.includes('not found') || msg.includes('not supported')) {
        continue;
      }
      throw err;
    }
  }

  throw lastErr;
}

module.exports = {
  hasGeminiKey,
  generateJsonWithGemini,
  classifyGeminiError,
};
