const { OpenAI } = require('openai');

// Get OpenAI API key from environment variable
const apiKey = process.env.OPENAI_API_KEY;

// ===============================
// ⚠️ CONFIG VALIDATION (IMPROVED)
// ===============================
if (!apiKey || apiKey.trim() === '') {
  console.warn('⚠️  WARNING: OPENAI_API_KEY is not set.');
  console.warn('   OpenAI requests will fail until key is configured.');
  console.warn('   Set it in Firebase: firebase functions:config:set openai.api_key="YOUR_KEY"');
}

// ===============================
// 🔥 OPENAI CLIENT INITIALIZATION
// ===============================
const openai = new OpenAI({
  apiKey: apiKey || undefined, // safer than empty string
});

// ===============================
// ⚙️ OPENAI GLOBAL CONFIG
// ===============================
const OPENAI_CONFIG = {
  model: 'gpt-4o-mini', // cost-efficient + strong performance
  temperature: 0.7,     // balanced creativity
  maxTokens: 2000,      // good for long responses
  stream: true,         // real-time response UX (keep this 👍)
};

// ===============================
// 🧠 OPTIONAL: VALIDATION HELPER (NEW)
// ===============================
const validateOpenAIConfig = () => {
  if (!apiKey || apiKey.trim() === '') {
    throw new Error(
      'OPENAI_API_KEY is missing. Please configure it before using OpenAI services.'
    );
  }
};

// ===============================
// EXPORTS
// ===============================
module.exports = {
  openai,
  OPENAI_CONFIG,
  validateOpenAIConfig,
};