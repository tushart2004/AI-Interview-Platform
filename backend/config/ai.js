/**
 * AI Configuration - OpenAI / compatible API setup
 */
const { OpenAI } = require('openai');

let openaiClient = null;

function getOpenAIClient() {
  if (!openaiClient) {
    openaiClient = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY || 'sk-placeholder',
    });
  }
  return openaiClient;
}

/**
 * Get AI completion from OpenAI (or compatible API)
 * Central function used by all AI agents
 */
async function getAICompletion(prompt, systemPrompt = '', options = {}) {
  const {
    model = process.env.AI_MODEL || 'gpt-3.5-turbo',
    temperature = 0.7,
    maxTokens = 2000,
  } = options;

  const client = getOpenAIClient();

  const messages = [];
  if (systemPrompt) {
    messages.push({ role: 'system', content: systemPrompt });
  }
  messages.push({ role: 'user', content: prompt });

  try {
    const response = await client.chat.completions.create({
      model,
      messages,
      temperature,
      max_tokens: maxTokens,
      response_format: { type: 'json_object' },
    });

    return response.choices[0].message.content;
  } catch (error) {
    console.error('AI API Error:', error.message);
    throw new Error(`AI completion failed: ${error.message}`);
  }
}

/**
 * Check if AI service is available
 */
async function checkAIHealth() {
  try {
    const client = getOpenAIClient();
    await client.models.list();
    return { status: 'ok', message: 'AI service is available' };
  } catch (error) {
    return { status: 'error', message: error.message };
  }
}

module.exports = { getAICompletion, getOpenAIClient, checkAIHealth };
