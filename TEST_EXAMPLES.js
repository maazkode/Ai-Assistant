/**
 * Test Markdown Examples
 * Copy and paste these into the chat to test formatting
 */

// Example 1: Comprehensive Guide
const example1 = `# Complete Guide to React Native

React Native is a **powerful framework** for building mobile applications using JavaScript and React.

## Key Benefits

### Cross-Platform Development
- Write once, run on iOS and Android
- Shared codebase reduces development time
- Native performance and look

### Developer Experience
1. **Hot Reload** - See changes instantly
2. **Rich Ecosystem** - Thousands of packages
3. **Active Community** - Great support and resources

## Getting Started

> **Important:** Make sure you have Node.js installed before proceeding.

### Installation Steps

\`\`\`bash
npx react-native init MyApp
cd MyApp
npm start
\`\`\`

### Basic Component

\`\`\`javascript
import React from 'react';
import { View, Text } from 'react-native';

const App = () => {
  return (
    <View>
      <Text>Hello World!</Text>
    </View>
  );
};

export default App;
\`\`\`

## Best Practices

**Performance:**
- Use \`React.memo()\` for expensive components
- Implement \`FlatList\` for long lists
- Optimize images with proper sizing

**Code Quality:**
- Follow ESLint rules
- Write TypeScript for type safety
- Add comprehensive tests

---

**Ready to build?** Start coding now! 🚀`;

// Example 2: Quick Tutorial
const example2 = `# Top 5 Programming Languages in 2024

Here's a curated list of the most in-demand languages:

## 1. Python 🐍
**Use Cases:**
- Data Science & AI
- Web Development (Django, Flask)
- Automation & Scripting

**Pros:**
- Easy to learn
- Huge ecosystem
- Versatile

## 2. JavaScript/TypeScript 💻
**Use Cases:**
- Frontend (React, Vue)
- Backend (Node.js)
- Mobile (React Native)

> **Note:** TypeScript adds type safety to JavaScript, making it ideal for large projects.

## 3. Rust ⚙️
**Why Rust?**
- Memory safety
- High performance
- Modern tooling

## 4. Go 🚀
**Perfect For:**
- Cloud services
- Microservices
- DevOps tools

## 5. Swift 📱
**Apple Ecosystem:**
- iOS development
- macOS apps
- Native performance

---

### Comparison Table

| Language | Learning Curve | Job Market | Performance |
|----------|---------------|------------|-------------|
| Python   | Easy          | ⭐⭐⭐⭐⭐    | ⭐⭐⭐       |
| JavaScript| Easy         | ⭐⭐⭐⭐⭐    | ⭐⭐⭐       |
| Rust     | Hard          | ⭐⭐⭐⭐     | ⭐⭐⭐⭐⭐     |
| Go       | Medium        | ⭐⭐⭐⭐     | ⭐⭐⭐⭐      |
| Swift    | Medium        | ⭐⭐⭐      | ⭐⭐⭐⭐⭐     |

**Pro Tip:** Choose based on your career goals and project requirements!`;

// Example 3: Technical Documentation
const example3 = `# API Integration Guide

Learn how to integrate external APIs in your app.

## Prerequisites

Before you begin, ensure you have:
- ✅ API key from the service
- ✅ HTTP client library installed
- ✅ Understanding of async/await

## Step-by-Step Process

### 1. Install Dependencies

\`\`\`bash
npm install axios
# or
yarn add axios
\`\`\`

### 2. Create API Service

\`\`\`javascript
// services/api.js
import axios from 'axios';

const API_BASE_URL = 'https://api.example.com';
const API_KEY = 'your-api-key';

export const fetchData = async () => {
  try {
    const response = await axios.get(\`\${API_BASE_URL}/data\`, {
      headers: {
        'Authorization': \`Bearer \${API_KEY}\`
      }
    });
    return response.data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};
\`\`\`

### 3. Use in Component

\`\`\`javascript
import { useEffect, useState } from 'react';
import { fetchData } from './services/api';

function MyComponent() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const result = await fetchData();
      setData(result);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Text>Loading...</Text>;
  
  return <View>{/* Render data */}</View>;
}
\`\`\`

## Error Handling

> **Critical:** Always implement proper error handling for API calls.

**Common Error Types:**
- Network errors (no internet)
- Server errors (5xx)
- Client errors (4xx)
- Timeout errors

**Best Practices:**
1. Show user-friendly error messages
2. Implement retry logic
3. Cache responses when possible
4. Use loading indicators

---

## Testing

\`\`\`javascript
// __tests__/api.test.js
describe('API Service', () => {
  it('should fetch data successfully', async () => {
    const data = await fetchData();
    expect(data).toBeDefined();
  });
});
\`\`\`

**Happy coding!** 🎉`;

// Example 4: Tips & Tricks
const example4 = `# React Native Performance Tips

Optimize your app for smooth 60 FPS performance.

## Common Performance Issues

### 1. Unnecessary Re-renders
**Problem:** Components re-render too often
**Solution:** Use \`React.memo()\` and \`useMemo()\`

\`\`\`javascript
const OptimizedComponent = React.memo(({ data }) => {
  return <View>{data.map(item => <Item key={item.id} {...item} />)}</View>;
});
\`\`\`

### 2. Large Lists
**Problem:** Rendering thousands of items
**Solution:** Use \`FlatList\` with optimization props

**Key Props:**
- \`initialNumToRender\` - Render fewer items initially
- \`maxToRenderPerBatch\` - Control batch size
- \`windowSize\` - Adjust viewport multiplier
- \`removeClippedSubviews\` - Unmount off-screen views

### 3. Heavy Animations
**Problem:** JavaScript thread blocking
**Solution:** Use native driver

\`\`\`javascript
Animated.timing(animatedValue, {
  toValue: 1,
  duration: 300,
  useNativeDriver: true, // 🚀 GPU acceleration
}).start();
\`\`\`

## Quick Wins

✅ **Enable Hermes** - Faster startup
✅ **Optimize Images** - Use proper formats and sizes
✅ **Lazy Load** - Load components on demand
✅ **Debounce Inputs** - Reduce unnecessary updates
✅ **Profile Regularly** - Use React DevTools

> **Remember:** Premature optimization is the root of all evil. Measure first, optimize second.

---

### Performance Checklist

- [ ] Profiled app with React DevTools
- [ ] Optimized images (WebP, proper sizes)
- [ ] Implemented lazy loading
- [ ] Used FlatList for long lists
- [ ] Enabled Hermes engine
- [ ] Added loading skeletons
- [ ] Cached network requests
- [ ] Minimized bundle size

**Result:** Smooth, fast, and responsive app! ⚡`;

export const testExamples = {
  comprehensive: example1,
  list: example2,
  technical: example3,
  tips: example4,
};

// To test, you can ask the AI:
// "Explain React Native" - Should return formatted response
// "List top programming languages" - Should show numbered list
// "How to integrate APIs?" - Should show code blocks and steps
// "Give me performance tips" - Should show organized tips with checkboxes
