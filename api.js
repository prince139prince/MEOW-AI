/**
 * api.js – secure API handling, key storage, fetch wrapper
 * No hardcoded keys. Uses localStorage.
 */

const API_STORAGE_KEY = 'meow_ai_api_key';
const AI_ENABLED_KEY = 'meow_ai_enabled';

// state
export let apiState = {
  key: localStorage.getItem(API_STORAGE_KEY) || '',
  enabled: localStorage.getItem(AI_ENABLED_KEY) === 'true' || false
};

// Save key to localStorage
export function saveApiKey(newKey) {
  if (!newKey || typeof newKey !== 'string') return false;
  const trimmed = newKey.trim();
  apiState.key = trimmed;
  localStorage.setItem(API_STORAGE_KEY, trimmed);
  // auto enable if key present
  apiState.enabled = true;
  localStorage.setItem(AI_ENABLED_KEY, 'true');
  return true;
}

export function setAiEnabled(enabled) {
  apiState.enabled = enabled;
  localStorage.setItem(AI_ENABLED_KEY, enabled ? 'true' : 'false');
}

export function getApiKey() {
  return apiState.key;
}

export function isAiEnabled() {
  return apiState.enabled && apiState.key.length > 0;
}

/**
 * Send chat message to AI backend (OpenAI compatible endpoint)
 * Uses dynamic API key. Endpoint: /v1/chat/completions
 * In a real scenario, we may use a proxy; here we simulate using fetch directly
 * (Will use fetch to api.openai.com, but CORS may block — in production use backend proxy.
 *  For demo, we implement fallback mock response if fetch fails or offline.)
 */
export async function callAiChat(messages, model = 'gpt-3.5-turbo') {
  if (!isAiEnabled()) {
    throw new Error('API key missing or AI disabled');
  }

  const apiKey = apiState.key;
  // Build request
  const body = {
    model: model,
    messages: messages,
    temperature: 0.7
  };

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`API error ${response.status}: ${errorText}`);
    }

    const data = await response.json();
    return data.choices[0].message.content;
  } catch (error) {
    console.warn('API call failed, using fallback (offline/mock mode)', error);
    // Fallback: simulate response for demo purposes
    return `[MEOW mock] I received: "${messages[messages.length-1]?.content}". (API unreachable, check key/network)`;
  }
}