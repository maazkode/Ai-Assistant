# Firebase Functions - Backend Setup

## Overview
This backend provides AI chat functionality using OpenAI's GPT models through Firebase Cloud Functions.

## Architecture

```
functions/
├── src/
│   ├── config/              # Configuration files
│   │   ├── firebase.config.js
│   │   └── openai.config.js
│   ├── controllers/         # Business logic & request handlers
│   │   └── chat.controller.js
│   ├── services/            # External service integrations
│   │   └── openai.service.js
│   ├── middleware/          # Request validation & error handling
│   │   └── validation.middleware.js
│   └── utils/               # Helper functions
│       └── helpers.js
├── index.js                 # Main entry point
└── package.json
```

## Setup Instructions

### 1. Install Dependencies
```bash
cd functions
npm install
```

### 2. Configure OpenAI API Key

**Option A: Environment Variable (Recommended for Production)**
```bash
# Set up Firebase Functions config
firebase functions:config:set openai.api_key="YOUR_OPENAI_API_KEY"

# Or use .env file for local development
echo "OPENAI_API_KEY=YOUR_OPENAI_API_KEY" > .env
```

**Option B: Direct Configuration (Development Only)**
Edit `src/config/openai.config.js` and replace:
```javascript
apiKey: process.env.OPENAI_API_KEY || 'YOUR_OPENAI_API_KEY_HERE'
```
with your actual API key.

### 3. Test Locally
```bash
# Start Firebase emulator
npm run serve

# Functions will be available at:
# http://localhost:5001/<project-id>/us-central1/sendMessage
# http://localhost:5001/<project-id>/us-central1/sendMessageStream
```

### 4. Deploy to Firebase
```bash
# Deploy all functions
npm run deploy

# Or deploy specific function
firebase deploy --only functions:sendMessage
```

## Available Functions

### 1. sendMessage (Callable Function)
Simple request-response chat without streaming.

**Usage from React Native:**
```javascript
import functions from '@react-native-firebase/functions';

const sendMessage = functions().httpsCallable('sendMessage');
const result = await sendMessage({
  message: 'Hello, AI!',
  conversationHistory: [
    { text: 'Previous message', isUser: true },
    { text: 'Previous response', isUser: false }
  ]
});

console.log(result.data.data.message);
```

**Response Format:**
```json
{
  "success": true,
  "data": {
    "message": "AI response here",
    "timestamp": "2024-01-15T12:00:00.000Z"
  }
}
```

### 2. sendMessageStream (HTTP Function)
Supports Server-Sent Events (SSE) for real-time streaming responses.

**Endpoint:**
```
POST https://us-central1-<project-id>.cloudfunctions.net/sendMessageStream/chat/stream
```

**Request Body:**
```json
{
  "message": "Tell me a story",
  "conversationHistory": []
}
```

**Response:** SSE stream with chunks
```
data: {"content":"Once"}

data: {"content":" upon"}

data: {"content":" a"}

data: {"content":" time"}

data: {"done":true}
```

## Configuration

### OpenAI Settings
Edit `src/config/openai.config.js`:

```javascript
const OPENAI_CONFIG = {
  model: 'gpt-4o-mini',    // Change model (gpt-4, gpt-3.5-turbo, etc.)
  temperature: 0.7,         // Creativity (0-2)
  maxTokens: 2000,         // Maximum response length
  stream: true,            // Enable streaming
};
```

### System Prompt
Edit `src/services/openai.service.js`:

```javascript
messages = [
  {
    role: 'system',
    content: 'Your custom system prompt here',
  },
  // ... conversation history
];
```

## Error Handling

The backend includes comprehensive error handling:

- **400**: Missing required fields
- **401**: Unauthorized access
- **502**: OpenAI API unavailable
- **500**: Internal server error

All errors are logged to Firebase Functions logs.

## Monitoring

### View Logs
```bash
# Real-time logs
npm run logs

# Or in Firebase Console
firebase functions:log
```

### Health Check
```bash
# Test if service is running
curl https://us-central1-<project-id>.cloudfunctions.net/sendMessageStream/health
```

## Cost Optimization

1. **Set Timeout**: Functions timeout at 540 seconds (9 minutes)
2. **Memory Allocation**: 512MB (adjust in `index.js` if needed)
3. **Max Instances**: Limited to 10 (set in `index.js`)
4. **OpenAI Model**: Using `gpt-4o-mini` for cost-effectiveness

## Security Best Practices

1. ✅ **API Key Protection**: Never commit API keys to git
2. ✅ **Input Validation**: All inputs are sanitized
3. ✅ **Rate Limiting**: Enforced by Firebase
4. ✅ **CORS**: Enabled for web/mobile access
5. ✅ **Authentication**: Add Firebase Auth checks in production

### Adding Authentication (Recommended for Production)

Edit `src/controllers/chat.controller.js`:

```javascript
async sendMessage(data, context) {
  // Check if user is authenticated
  if (!context.auth) {
    throw new Error('Unauthorized: User must be authenticated');
  }
  
  const userId = context.auth.uid;
  // ... rest of logic
}
```

## Troubleshooting

### Issue: "OpenAI API Error"
- Check API key is set correctly
- Verify OpenAI account has credits
- Check rate limits

### Issue: "Function timeout"
- Increase timeout in `index.js`
- Check OpenAI API response time
- Consider using non-streaming endpoint

### Issue: "CORS error"
- Ensure `cors` is enabled in `index.js`
- Check Firebase Functions URL is correct

## Development vs Production

### Local Development
```bash
# Use emulator
npm run serve

# Point React Native to emulator
functions().useEmulator('localhost', 5001);
```

### Production
```bash
# Deploy
npm run deploy

# Remove emulator line from React Native
// functions().useEmulator('localhost', 5001);
```

## Performance Tips

1. **Conversation History**: Limit to last 10-20 messages
2. **Token Optimization**: Truncate long messages
3. **Caching**: Consider caching common responses
4. **Model Selection**: Use `gpt-3.5-turbo` for faster responses

## Next Steps

1. ✅ Backend structure created
2. ✅ OpenAI integration added
3. ✅ Firebase Functions endpoints set up
4. ✅ Frontend Firebase SDK installed
5. ✅ ChatScreen updated to use Firebase
6. ⚠️ Configure iOS for Firebase (add GoogleService-Info.plist)
7. ⚠️ Configure Android for Firebase (add google-services.json)
8. ⚠️ Add OpenAI API key
9. ⚠️ Test and deploy

## Support

For issues or questions:
- Check Firebase Functions logs
- Review OpenAI API documentation
- Consult Firebase documentation

---

**Version:** 1.0.0  
**Last Updated:** 2024
