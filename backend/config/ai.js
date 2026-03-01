/**
 * AI Configuration - Multi-provider support (OpenAI, Gemini, Groq, etc.)
 */
const { GoogleGenerativeAI } = require('@google/generative-ai');
const axios = require('axios');

// Get the AI provider from environment (default: gemini)
let AI_PROVIDER = process.env.AI_PROVIDER || 'gemini';
let AI_MODEL = process.env.AI_MODEL || 'gemini-2.0-flash';
const AI_TIMEOUT = parseInt(process.env.AI_TIMEOUT) || 30000; // 30 second default timeout
const API_RATE_DELAY = parseInt(process.env.API_RATE_DELAY) || 5000; // 5 second delay between API calls
const MAX_RETRIES = parseInt(process.env.AI_MAX_RETRIES) || 3;

// Track last API call time for rate limiting
let lastApiCallTime = 0;
let requestQueue = Promise.resolve(); // Queue to serialize requests

/**
 * Rate limiter - ensures minimum delay between API calls
 */
async function rateLimitDelay() {
  const now = Date.now();
  const timeSinceLastCall = now - lastApiCallTime;
  if (timeSinceLastCall < API_RATE_DELAY) {
    const waitTime = API_RATE_DELAY - timeSinceLastCall;
    console.log(`⏳ Rate limiting: waiting ${waitTime}ms before next API call`);
    await new Promise(resolve => setTimeout(resolve, waitTime));
  }
  lastApiCallTime = Date.now();
}

/**
 * Sleep helper for retry backoff
 */
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Get AI completion from selected provider
 * Central function used by all AI agents - with retry logic
 */
async function getAICompletion(prompt, systemPrompt = '', options = {}) {
  let {
    model = AI_MODEL,
    temperature = 0.7,
    maxTokens = 2000,
  } = options;

  // Ensure model matches provider
  if (AI_PROVIDER.toLowerCase() === 'groq' && model.includes('gemini')) {
    model = 'llama-3.3-70b-versatile';
  } else if (AI_PROVIDER.toLowerCase() === 'gemini' && model.includes('llama')) {
    model = 'gemini-2.0-flash';
  }

  const fullPrompt = systemPrompt
    ? `${systemPrompt}\n\nUser: ${prompt}`
    : prompt;

  // Serialize requests through queue to prevent parallel API calls
  return new Promise((resolve, reject) => {
    requestQueue = requestQueue.then(async () => {
      // Apply rate limiting before making API call
      await rateLimitDelay();

      let lastError = null;

      // Retry loop with exponential backoff
      for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
        try {
          let result;
          switch (AI_PROVIDER.toLowerCase()) {
            case 'gemini':
              result = await getGeminiCompletion(fullPrompt, model, temperature, maxTokens);
              break;
            case 'groq':
              result = await getGroqCompletion(fullPrompt, systemPrompt, model, temperature, maxTokens);
              break;
            case 'huggingface':
              result = await getHuggingFaceCompletion(fullPrompt, model, temperature, maxTokens);
              break;
            case 'cohere':
              result = await getCohereCompletion(fullPrompt, model, temperature, maxTokens);
              break;
            case 'together':
              result = await getTogetherCompletion(fullPrompt, systemPrompt, model, temperature, maxTokens);
              break;
            default:
              result = await getGeminiCompletion(fullPrompt, model, temperature, maxTokens);
          }
          resolve(result);
          return;
        } catch (error) {
          lastError = error;

          const errorMsg = error.message?.toLowerCase() || '';
          const isQuotaError = errorMsg.includes('quota exceeded') ||
            (errorMsg.includes('429') && errorMsg.includes('quota'));

          const isRateLimit = !isQuotaError && (
            errorMsg.includes('429') ||
            errorMsg.includes('rate') ||
            errorMsg.includes('too many requests'));

          if (isRateLimit && attempt < MAX_RETRIES) {
            const backoffTime = Math.min(API_RATE_DELAY * Math.pow(2, attempt), 60000); // Max 60s
            console.log(`⚠️ Rate limited (attempt ${attempt}/${MAX_RETRIES}). Waiting ${backoffTime / 1000}s...`);
            await sleep(backoffTime);
            continue;
          } else if (isQuotaError) {
            console.log(`⚠️ Quota exceeded for ${AI_PROVIDER}, not retrying, falling back immediately.`);
            break; // Skip retries and go to fallback immediately
          }

          // Non-rate-limit error or max retries reached, try fallback
          console.error(`AI API Error (${AI_PROVIDER}):`, error.message);
          break;
        }
      }

      // Try fallback provider
      const fallbackProvider = AI_PROVIDER.toLowerCase() === 'gemini' ? 'groq' : 'gemini';
      const hasFallbackKey = fallbackProvider === 'groq'
        ? process.env.GROQ_API_KEY
        : process.env.GEMINI_API_KEY;

      if (hasFallbackKey) {
        console.log(`🔄 Falling back to ${fallbackProvider}...`);
        await sleep(API_RATE_DELAY); // Wait before fallback too
        try {
          let result;
          if (fallbackProvider === 'groq') {
            result = await getGroqCompletion(fullPrompt, systemPrompt, 'llama-3.3-70b-versatile', temperature, maxTokens);
            AI_MODEL = 'llama-3.3-70b-versatile';
          } else {
            result = await getGeminiCompletion(fullPrompt, 'gemini-2.0-flash', temperature, maxTokens);
            AI_MODEL = 'gemini-2.0-flash';
          }
          console.log(`✅ Switching default AI provider to ${fallbackProvider} after successful fallback`);
          AI_PROVIDER = fallbackProvider; // Update the provider for future requests
          resolve(result);
          return;
        } catch (fallbackError) {
          console.error(`Fallback ${fallbackProvider} also failed:`, fallbackError.message);
        }
      }

      reject(new Error(`AI completion failed after ${MAX_RETRIES} retries: ${lastError?.message}`));
    }).catch(reject);
  });
}

/**
 * Google Gemini API
 */
async function getGeminiCompletion(prompt, model, temperature, maxTokens) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('GEMINI_API_KEY not configured');

  const genAI = new GoogleGenerativeAI(apiKey);
  const geminiModel = genAI.getGenerativeModel({
    model: model || 'gemini-2.0-flash',
    generationConfig: {
      temperature,
      maxOutputTokens: maxTokens,
    }
  });

  const timeoutPromise = new Promise((_, reject) =>
    setTimeout(() => reject(new Error('Gemini API timed out')), AI_TIMEOUT)
  );
  const result = await Promise.race([geminiModel.generateContent(prompt), timeoutPromise]);
  const response = await result.response;
  return response.text();
}

/**
 * Groq API (Fast Llama models)
 */
async function getGroqCompletion(prompt, systemPrompt, model, temperature, maxTokens) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error('GROQ_API_KEY not configured');

  const messages = [];
  if (systemPrompt) {
    messages.push({ role: 'system', content: systemPrompt });
  }
  messages.push({ role: 'user', content: prompt });

  const response = await axios.post(
    'https://api.groq.com/openai/v1/chat/completions',
    {
      model: model || 'llama-3.3-70b-versatile',
      messages,
      temperature,
      max_tokens: maxTokens,
    },
    {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      timeout: AI_TIMEOUT,
    }
  );

  return response.data.choices[0].message.content;
}

/**
 * Hugging Face Inference API
 */
async function getHuggingFaceCompletion(prompt, model, temperature, maxTokens) {
  const apiKey = process.env.HUGGINGFACE_API_KEY;
  if (!apiKey) throw new Error('HUGGINGFACE_API_KEY not configured');

  const response = await axios.post(
    `https://api-inference.huggingface.co/models/${model || 'mistralai/Mixtral-8x7B-Instruct-v0.1'}`,
    {
      inputs: prompt,
      parameters: {
        temperature,
        max_new_tokens: maxTokens,
        return_full_text: false,
      },
    },
    {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      timeout: AI_TIMEOUT,
    }
  );

  return Array.isArray(response.data)
    ? response.data[0].generated_text
    : response.data.generated_text;
}

/**
 * Cohere API
 */
async function getCohereCompletion(prompt, model, temperature, maxTokens) {
  const apiKey = process.env.COHERE_API_KEY;
  if (!apiKey) throw new Error('COHERE_API_KEY not configured');

  const response = await axios.post(
    'https://api.cohere.ai/v1/generate',
    {
      model: model || 'command',
      prompt,
      temperature,
      max_tokens: maxTokens,
    },
    {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      timeout: AI_TIMEOUT,
    }
  );

  return response.data.generations[0].text;
}

/**
 * Together AI API
 */
async function getTogetherCompletion(prompt, systemPrompt, model, temperature, maxTokens) {
  const apiKey = process.env.TOGETHER_API_KEY;
  if (!apiKey) throw new Error('TOGETHER_API_KEY not configured');

  const messages = [];
  if (systemPrompt) {
    messages.push({ role: 'system', content: systemPrompt });
  }
  messages.push({ role: 'user', content: prompt });

  const response = await axios.post(
    'https://api.together.xyz/v1/chat/completions',
    {
      model: model || 'mistralai/Mixtral-8x7B-Instruct-v0.1',
      messages,
      temperature,
      max_tokens: maxTokens,
    },
    {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      timeout: AI_TIMEOUT,
    }
  );

  return response.data.choices[0].message.content;
}

/**
 * OpenAI API (Original)
 */
async function getOpenAICompletion(prompt, systemPrompt, model, temperature, maxTokens) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error('OPENAI_API_KEY not configured');

  const { OpenAI } = require('openai');
  const client = new OpenAI({ apiKey });

  const messages = [];
  if (systemPrompt) {
    messages.push({ role: 'system', content: systemPrompt });
  }
  messages.push({ role: 'user', content: prompt });

  const response = await client.chat.completions.create({
    model: model || 'gpt-3.5-turbo',
    messages,
    temperature,
    max_tokens: maxTokens,
    timeout: AI_TIMEOUT,
  });

  return response.choices[0].message.content;
}

/**
 * Check if AI service is available
 */
async function checkAIHealth() {
  try {
    const provider = AI_PROVIDER.toLowerCase();
    console.log(`Checking AI health for provider: ${provider}`);

    // Quick test with minimal prompt
    await getAICompletion('Say "OK"', '', { maxTokens: 10 });

    return {
      status: 'ok',
      message: `AI service (${provider}) is available`,
      provider
    };
  } catch (error) {
    return {
      status: 'error',
      message: error.message,
      provider: AI_PROVIDER.toLowerCase()
    };
  }
}

/**
 * Get OpenAI client (for backward compatibility)
 */
function getOpenAIClient() {
  const { OpenAI } = require('openai');
  return new OpenAI({
    apiKey: process.env.OPENAI_API_KEY || 'sk-placeholder',
  });
}

module.exports = { getAICompletion, getOpenAIClient, checkAIHealth };
