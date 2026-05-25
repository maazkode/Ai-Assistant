import axios from 'axios';
import { Platform } from 'react-native';
import type { YouTubeVideo } from '../types/chat';
import { API_CONFIG, USE_MOCK_DATA, API_MODE } from '../config/api.config';
import { handleError } from '../utils/errorHandler';
import { checkInternetConnection } from '../utils/networkUtils';


interface Message {
  text: string;
  isUser: boolean;
}

interface CookingResponse {
  message: string;
  videos?: YouTubeVideo[];
}

interface RewriteResponse {
  message: string;
  type: 'email' | 'chat' | 'text';
}

interface GrammarCheckResponse {
  correctedText: string;
  corrections: Array<{
    original: string;
    corrected: string;
    type: string;
  }>;
}

interface Recommendation {
  title: string;
  genre?: string;
  year?: number;
  description?: string;
  posterUrl?: string;
  trailerUrl?: string;
  author?: string;
  coverUrl?: string;
  cuisine?: string;
  location?: string;
  imageUrl?: string;
  type?: string;
}

interface RecommendationsResponse {
  message: string;
  recommendations?: Recommendation[];
  type?: string;
  attribution?: string; // Footer attribution (e.g., "Travel information is provided by Wikivoyage.")
}

/**
 * Firebase Service
 * Handles all Firebase Functions interactions via direct HTTP calls
 * Supports mock data mode to avoid API costs and network requests
 */
class FirebaseService {
  private readonly FUNCTION_URL = API_CONFIG.SEND_MESSAGE;
  private readonly COOKING_FUNCTION_URL = API_CONFIG.COOKING_MESSAGE;
  private readonly REWRITE_FUNCTION_URL = API_CONFIG.REWRITE_PARAGRAPH;
  private readonly EXPLAIN_FUNCTION_URL = API_CONFIG.EXPLAIN_MESSAGE;
  private readonly BRAINSTORM_FUNCTION_URL = API_CONFIG.BRAINSTORM_MESSAGE;
  private readonly CHECK_GRAMMAR_FUNCTION_URL = API_CONFIG.CHECK_GRAMMAR;
  private readonly LIFE_ADVICE_FUNCTION_URL = API_CONFIG.LIFE_ADVICE_MESSAGE;
  private readonly RECOMMENDATIONS_FUNCTION_URL = API_CONFIG.RECOMMENDATIONS_MESSAGE;
  private readonly TRAVEL_FUNCTION_URL = API_CONFIG.TRAVEL_MESSAGE;
  private readonly CODE_HELPER_FUNCTION_URL = API_CONFIG.CODE_HELPER_MESSAGE;
  private readonly QUICK_ANSWER_FUNCTION_URL = API_CONFIG.QUICK_ANSWER_MESSAGE;
  private readonly SUMMARIZE_FUNCTION_URL = API_CONFIG.SUMMARIZE_MESSAGE;
  private readonly PLANNER_FUNCTION_URL = API_CONFIG.PLANNER_MESSAGE;


  private readonly TRANSLATE_FUNCTION_URL = API_CONFIG.TRANSLATE_MESSAGE;
  private readonly ENSURE_USER_PROFILE_URL = API_CONFIG.ENSURE_USER_PROFILE;

  // ============================================
  // MOCK DATA GENERATORS
  // ============================================

  /**
   * Generate mock chat response based on user message
   */
  private getMockChatResponse(message: string): string {
    const lowerMessage = message.toLowerCase();

    if (lowerMessage.includes('hello') || lowerMessage.includes('hi')) {
      return 'Hello! How can I assist you today? I\'m here to help with any questions or tasks you might have.';
    } else if (lowerMessage.includes('weather')) {
      return 'I don\'t have access to real-time weather data, but I can help you understand weather patterns or provide general information about climate. What would you like to know?';
    } else if (lowerMessage.includes('time') || lowerMessage.includes('date')) {
      return `The current date and time is ${new Date().toLocaleString()}. Is there anything specific you'd like to know about time zones or scheduling?`;
    } else if (lowerMessage.includes('help')) {
      return 'I\'m here to help! I can assist with:\n\n• Answering questions\n• Writing and editing text\n• Explaining concepts\n• Brainstorming ideas\n• Providing advice\n• And much more!\n\nWhat would you like help with?';
    } else if (lowerMessage.includes('thank')) {
      return 'You\'re welcome! I\'m glad I could help. Feel free to ask if you need anything else.';
    } else {
      return `I understand you're asking about "${message}". Here's a helpful response:\n\nThis is a mock response to demonstrate the functionality. In a real implementation, I would provide a detailed answer based on your question. The response would be generated using AI to give you accurate and helpful information.\n\nIs there anything specific you'd like me to elaborate on?`;
    }
  }

  /**
   * Generate mock cooking response
   */
  private getMockCookingResponse(message: string): CookingResponse {
    const lowerMessage = message.toLowerCase();

    let response: CookingResponse = {
      message: '',
      videos: [
        {
          id: 'dQw4w9WgXcQ',
          title: 'How to Cook: Basic Techniques',
          channel: 'Cooking Channel',
          thumbnail: 'https://i.ytimg.com/vi/dQw4w9WgXcQ/default.jpg',
          highResThumbnail: 'https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg',
          link: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
          publishedAt: '2024-01-01T00:00:00Z',
          description: 'Learn basic cooking techniques in this comprehensive tutorial.',
        },
        {
          id: 'jNQXAC9IVRw',
          title: 'Cooking Tips and Tricks',
          channel: 'Chef Tips',
          thumbnail: 'https://i.ytimg.com/vi/jNQXAC9IVRw/default.jpg',
          highResThumbnail: 'https://i.ytimg.com/vi/jNQXAC9IVRw/hqdefault.jpg',
          link: 'https://www.youtube.com/watch?v=jNQXAC9IVRw',
          publishedAt: '2024-01-02T00:00:00Z',
          description: 'Professional cooking tips and tricks for home chefs.',
        },
      ],
    };

    if (lowerMessage.includes('pasta') || lowerMessage.includes('spaghetti')) {
      response.message = `Here's a simple pasta recipe:\n\n## Classic Spaghetti\n\n**Ingredients:**\n- 400g spaghetti\n- 2 tbsp olive oil\n- 3 cloves garlic, minced\n- 400g canned tomatoes\n- Salt and pepper to taste\n- Fresh basil (optional)\n\n**Instructions:**\n1. Cook spaghetti according to package directions until al dente.\n2. Heat olive oil in a large pan over medium heat.\n3. Add garlic and cook for 1 minute until fragrant.\n4. Add tomatoes, salt, and pepper. Simmer for 10 minutes.\n5. Toss cooked pasta with sauce.\n6. Garnish with fresh basil if desired.\n\nEnjoy your meal!`;
    } else if (lowerMessage.includes('chicken')) {
      response.message = `Here's a delicious chicken recipe:\n\n## Simple Roasted Chicken\n\n**Ingredients:**\n- 1 whole chicken (about 1.5kg)\n- 2 tbsp olive oil\n- 1 tsp salt\n- 1/2 tsp black pepper\n- 1 tsp paprika\n- Fresh herbs (rosemary, thyme)\n\n**Instructions:**\n1. Preheat oven to 200°C (400°F).\n2. Rub chicken with olive oil and seasonings.\n3. Place chicken in a roasting pan.\n4. Roast for 1 hour or until internal temperature reaches 75°C (165°F).\n5. Let rest for 10 minutes before carving.\n\nServe with your favorite sides!`;
    } else if (lowerMessage.includes('cake') || lowerMessage.includes('dessert')) {
      response.message = `Here's a simple cake recipe:\n\n## Basic Vanilla Cake\n\n**Ingredients:**\n- 2 cups all-purpose flour\n- 1 cup sugar\n- 1/2 cup butter, softened\n- 2 eggs\n- 1 cup milk\n- 2 tsp baking powder\n- 1 tsp vanilla extract\n\n**Instructions:**\n1. Preheat oven to 180°C (350°F).\n2. Mix dry ingredients in a bowl.\n3. Beat butter and sugar until fluffy.\n4. Add eggs and vanilla, then alternate adding flour and milk.\n5. Pour into greased cake pan.\n6. Bake for 25-30 minutes until golden.\n\nLet cool before frosting!`;
    } else {
      response.message = `I'd be happy to help you with cooking! Here are some general tips:\n\n• Always read the recipe completely before starting\n• Prep all ingredients beforehand (mise en place)\n• Use fresh ingredients when possible\n• Don't be afraid to season - taste as you go\n• Keep your workspace clean and organized\n\nWhat specific dish would you like to make? I can provide detailed recipes for pasta, chicken, desserts, and many other dishes!`;
    }

    return response;
  }

  /**
   * Generate mock rewrite response
   */
  private getMockRewriteResponse(message: string): RewriteResponse {
    // Detect type based on content
    let type: 'email' | 'chat' | 'text' = 'text';
    const lowerMessage = message.toLowerCase();

    if (lowerMessage.includes('dear') || lowerMessage.includes('regards') || lowerMessage.includes('sincerely')) {
      type = 'email';
    } else if (lowerMessage.includes('hey') || lowerMessage.includes('lol') || lowerMessage.includes('omg')) {
      type = 'chat';
    }

    // Simple rewrite - make it more polished
    const rewritten = message
      .split('.')
      .map(sentence => {
        const trimmed = sentence.trim();
        if (!trimmed) return '';
        return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
      })
      .filter(s => s.length > 0)
      .join('. ') + (message.endsWith('.') ? '' : '.');

    return {
      message: rewritten || message,
      type,
    };
  }

  /**
   * Generate mock explain response
   */
  private getMockExplainResponse(message: string): string {
    const lowerMessage = message.toLowerCase();

    if (lowerMessage.includes('quantum') || lowerMessage.includes('physics')) {
      return `## Quantum Physics Explained Simply\n\nQuantum physics is the study of matter and energy at the smallest scales. Here are the key concepts:\n\n**Key Ideas:**\n• **Quantum**: The smallest possible unit of something\n• **Superposition**: Particles can exist in multiple states at once\n• **Entanglement**: Particles can be connected across distances\n• **Uncertainty**: We can't know everything about a particle at once\n\n**Real-World Applications:**\n• Computers and smartphones use quantum mechanics\n• Medical imaging (MRI) relies on quantum principles\n• Lasers and LED lights work because of quantum effects\n\nThink of it like this: In the everyday world, things are either on or off. In quantum physics, things can be both on and off at the same time until we observe them!`;
    } else if (lowerMessage.includes('photosynthesis')) {
      return `## Photosynthesis Explained Simply\n\nPhotosynthesis is how plants make their own food using sunlight.\n\n**The Process:**\n1. Plants absorb sunlight through their leaves\n2. They take in carbon dioxide from the air\n3. They absorb water through their roots\n4. Using sunlight as energy, they combine these to make glucose (sugar)\n5. Oxygen is released as a byproduct\n\n**The Formula:**\nSunlight + Carbon Dioxide + Water → Glucose + Oxygen\n\n**Why It Matters:**\n• Plants produce the oxygen we breathe\n• It's the foundation of most food chains\n• It helps reduce carbon dioxide in the atmosphere\n\nWithout photosynthesis, life on Earth as we know it wouldn't exist!`;
    } else if (lowerMessage.includes('gravity')) {
      return `## Gravity Explained Simply\n\nGravity is the force that pulls objects toward each other.\n\n**Key Points:**\n• Everything with mass has gravity\n• The more mass, the stronger the gravity\n• Gravity keeps us on Earth and planets orbiting the sun\n• It's what makes things fall down\n\n**Examples:**\n• When you drop something, gravity pulls it to the ground\n• Earth's gravity keeps the moon in orbit\n• The sun's gravity keeps all planets in our solar system\n\n**Fun Fact:** Gravity is actually the weakest of the four fundamental forces, but it works over the longest distances!`;
    } else {
      return `## Explanation: ${message}\n\nHere's a clear explanation:\n\n**What it is:**\nThis is a general explanation of the topic you asked about. In a real implementation, I would provide detailed, accurate information tailored to your specific question.\n\n**Key Concepts:**\n• Concept 1: Important point about the topic\n• Concept 2: Another important aspect\n• Concept 3: Additional relevant information\n\n**Why it matters:**\nUnderstanding this topic helps you [relevant benefit or application].\n\n**Real-world example:**\n[Example that illustrates the concept in everyday life]\n\nWould you like me to explain any specific part in more detail?`;
    }
  }

  /**
   * Generate mock quick answer response
   */
  private getMockQuickAnswerResponse(message: string): string {
    const lowerMessage = message.toLowerCase();

    if (lowerMessage.includes('capital') && lowerMessage.includes('france')) {
      return 'The capital of France is Paris.';
    } else if (lowerMessage.includes('distance') && lowerMessage.includes('moon')) {
      return 'The average distance from Earth to the Moon is about 238,855 miles (384,400 kilometers).';
    } else if (lowerMessage.includes('boiling point') && lowerMessage.includes('water')) {
      return 'Water boils at 100 degrees Celsius (212 degrees Fahrenheit) at standard atmospheric pressure.';
    } else {
      return `Here is the answer to "${message}":\n\nBased on general knowledge, [The Answer would be here].\n\nThis is a mock response shown because the app is in demo mode or offline.`;
    }
  }

  /**
   * Generate mock brainstorm response
   */
  private getMockBrainstormResponse(message: string): string {
    const lowerMessage = message.toLowerCase();

    if (lowerMessage.includes('business') || lowerMessage.includes('startup')) {
      return `## Business Ideas Brainstorm\n\nHere are some creative business ideas:\n\n**Tech & Digital:**\n• Mobile app for local community services\n• Online marketplace for handmade goods\n• Subscription box for niche interests\n• Digital marketing agency for small businesses\n\n**Service-Based:**\n• Personal organizing and decluttering service\n• Meal prep and delivery service\n• Pet sitting and walking service\n• Virtual assistant services\n\n**Product-Based:**\n• Eco-friendly household products\n• Custom gift boxes\n• Handmade jewelry or accessories\n• Specialty food products\n\n**Tips for Success:**\n• Start with what you know and love\n• Research your target market\n• Create a simple business plan\n• Test your idea with a small group first\n• Be prepared to adapt and pivot\n\nWhich idea resonates with you? I can help you develop it further!`;
    } else if (lowerMessage.includes('party') || lowerMessage.includes('event')) {
      return `## Party Ideas Brainstorm\n\nHere are some fun party theme ideas:\n\n**Themed Parties:**\n• 80s/90s Retro Night\n• Masquerade Ball\n• Tropical Luau\n• Movie Night Marathon\n• Game Night Tournament\n\n**Activities:**\n• Photo booth with props\n• DIY craft stations\n• Karaoke competition\n• Trivia games\n• Dance-off\n\n**Food Ideas:**\n• Build-your-own taco bar\n• Pizza bar with various toppings\n• Dessert table with mini treats\n• Mocktail station\n• Charcuterie board\n\n**Decorations:**\n• String lights and lanterns\n• Themed centerpieces\n• Balloon arches\n• Photo wall\n• Ambient lighting\n\nWhat type of party are you planning? I can provide more specific ideas!`;
    } else {
      return `## Creative Ideas for: ${message}\n\nHere are some brainstorming ideas:\n\n**Option 1:**\n[First creative idea with details]\n\n**Option 2:**\n[Second creative idea with details]\n\n**Option 3:**\n[Third creative idea with details]\n\n**Considerations:**\n• Think about your target audience\n• Consider your available resources\n• Plan for potential challenges\n• Keep it simple and achievable\n\n**Next Steps:**\n1. Choose your favorite idea\n2. Break it down into smaller tasks\n3. Set a timeline\n4. Start with the first step\n\nWould you like me to expand on any of these ideas?`;
    }
  }

  /**
   * Generate mock code helper response based on user message
   */
  private getMockCodeHelperResponse(message: string, category: string = 'Generate'): string {
    const lowerMessage = message.toLowerCase();

    if (category === 'Generate') {
      if (lowerMessage.includes('reverse') || lowerMessage.includes('string')) {
        return '```python\n' +
          'def reverse_string(s):\n' +
          '    """Reverse a string using slicing."""\n' +
          '    return s[::-1]\n\n' +
          '# Example usage\n' +
          'text = "Hello World"\n' +
          'reversed_text = reverse_string(text)\n' +
          'print(reversed_text)  # Output: "dlroW olleH"\n' +
          '```\n\n' +
          '**Explanation:**\n' +
          'This function reverses a string using Python\'s slice notation. The `[::-1]` syntax means "start from the end and move backwards by 1 step."\n\n' +
          '**Key Features:**\n' +
          '- Simple one-line implementation\n' +
          '- Works with any string length\n' +
          '- Returns a new string (doesn\'t modify original)\n' +
          '- Time complexity: O(n), Space complexity: O(n)';
      } else if (lowerMessage.includes('factorial')) {
        return '```python\n' +
          'def factorial(n):\n' +
          '    """Calculate factorial using recursion."""\n' +
          '    if n == 0 or n == 1:\n' +
          '        return 1\n' +
          '    else:\n' +
          '        return n * factorial(n - 1)\n\n' +
          '# Example usage\n' +
          'result = factorial(5)\n' +
          'print(result)  # Output: 120\n' +
          '```\n\n' +
          '**Explanation:**\n' +
          'This function calculates the factorial of a number using recursion. The factorial of n (n!) is the product of all positive integers from 1 to n.\n\n' +
          '**Key Features:**\n' +
          '- Recursive implementation\n' +
          '- Base case: factorial of 0 or 1 is 1\n' +
          '- Recursive case: n * factorial(n-1)\n' +
          '- Time complexity: O(n), Space complexity: O(n) due to call stack';
      } else {
        return '```python\n' +
          '# Generated code based on your request\n' +
          'def example_function():\n' +
          '    """Your function description here."""\n' +
          '    # Add your code logic here\n' +
          '    pass\n\n' +
          '# Example usage\n' +
          'result = example_function()\n' +
          'print(result)\n' +
          '```\n\n' +
          '**Explanation:**\n' +
          'This is a template for the code you requested. In a real implementation, the code would be fully functional and tailored to your specific requirements.\n\n' +
          '**Key Features:**\n' +
          '- Feature 1: Description\n' +
          '- Feature 2: Description\n' +
          '- Feature 3: Description';
      }
    } else if (category === 'Fix') {
      return '```python\n' +
        '# Fixed code\n' +
        'def fixed_function():\n' +
        '    # Your fixed code here\n' +
        '    pass\n' +
        '```\n\n' +
        '**What was wrong:**\n' +
        '[Description of the bug or issue]\n\n' +
        '**How I fixed it:**\n' +
        '[Explanation of the fix]\n\n' +
        '**Key improvements:**\n' +
        '- Fixed the bug that caused [issue]\n' +
        '- Improved error handling\n' +
        '- Added proper input validation';
    } else { // Explain
      return '**What this code does:**\n' +
        '[Overall explanation of the code\'s purpose]\n\n' +
        '**Step-by-step breakdown:**\n' +
        '1. [Explanation of first part]\n' +
        '2. [Explanation of second part]\n' +
        '3. [Explanation of third part]\n\n' +
        '**Key concepts:**\n' +
        '- **Concept 1**: Explanation\n' +
        '- **Concept 2**: Explanation\n' +
        '- **Concept 3**: Explanation\n\n' +
        '**Example:**\n' +
        'When you run this code with [example input], it will [expected behavior]';
    }
  }

  /**
   * Generate mock life advice response
   */
  private getMockLifeAdviceResponse(message: string): string {
    const lowerMessage = message.toLowerCase();

    if (lowerMessage.includes('stress') || lowerMessage.includes('anxious') || lowerMessage.includes('worried')) {
      return `## Managing Stress and Anxiety\n\nHere are some helpful strategies:\n\n**Immediate Techniques:**\n• Take deep breaths: Inhale for 4 counts, hold for 4, exhale for 4\n• Step away from the situation for a few minutes\n• Practice the 5-4-3-2-1 grounding technique (5 things you see, 4 you touch, 3 you hear, 2 you smell, 1 you taste)\n\n**Long-term Strategies:**\n• Regular exercise or physical activity\n• Maintain a consistent sleep schedule\n• Practice mindfulness or meditation\n• Talk to someone you trust\n• Limit caffeine and alcohol\n\n**Remember:**\nIt's okay to feel stressed sometimes. What matters is how you respond to it. Be kind to yourself and take things one step at a time.\n\nIf stress is significantly impacting your daily life, consider speaking with a mental health professional.`;
    } else if (lowerMessage.includes('career') || lowerMessage.includes('job') || lowerMessage.includes('work')) {
      return `## Career Advice\n\nHere's some guidance for your career journey:\n\n**Building Your Career:**\n• Identify your strengths and interests\n• Set both short-term and long-term goals\n• Continuously learn and develop new skills\n• Build a professional network\n• Seek feedback and mentorship\n\n**Job Search Tips:**\n• Tailor your resume for each position\n• Prepare for interviews by researching the company\n• Follow up after interviews\n• Don't be discouraged by rejections - they're part of the process\n\n**Work-Life Balance:**\n• Set boundaries between work and personal time\n• Take regular breaks\n• Prioritize your health and well-being\n• Remember that your worth isn't defined by your job\n\nWhat specific aspect of your career would you like to focus on?`;
    } else if (lowerMessage.includes('relationship') || lowerMessage.includes('friend') || lowerMessage.includes('dating')) {
      return `## Relationship Advice\n\nHere are some tips for healthy relationships:\n\n**Communication:**\n• Be honest and open with your feelings\n• Listen actively when others speak\n• Express appreciation regularly\n• Address issues directly rather than avoiding them\n\n**Building Connections:**\n• Show genuine interest in others\n• Be reliable and keep your commitments\n• Respect boundaries\n• Give people space when needed\n\n**Self-Care in Relationships:**\n• Maintain your own interests and friendships\n• Don't lose yourself in the relationship\n• Set healthy boundaries\n• Remember that you can't control others' actions, only your own\n\n**Remember:**\nHealthy relationships are built on mutual respect, trust, and communication. It's okay to walk away from relationships that are consistently harmful or one-sided.\n\nWhat specific relationship situation would you like advice on?`;
    } else {
      return `## Life Advice\n\nHere's some general guidance:\n\n**Personal Growth:**\n• Focus on progress, not perfection\n• Learn from mistakes rather than dwelling on them\n• Set realistic goals and celebrate small wins\n• Practice self-compassion\n\n**Well-being:**\n• Prioritize your physical and mental health\n• Make time for activities you enjoy\n• Maintain meaningful relationships\n• Practice gratitude regularly\n\n**Decision Making:**\n• Gather information before making important decisions\n• Consider both short-term and long-term consequences\n• Trust your instincts, but also seek advice when needed\n• Remember that not making a decision is also a decision\n\n**Remember:**\nLife is a journey, not a destination. It's okay to not have everything figured out. Be patient with yourself and others.\n\nWhat specific area of your life would you like advice on?`;
    }
  }

  /**
   * Generate mock recommendations response
   */
  private getMockRecommendationsResponse(message: string, category: string): RecommendationsResponse {
    const lowerCategory = category.toLowerCase();

    if (lowerCategory.includes('movie') || lowerCategory.includes('film')) {
      return {
        message: 'Here are some great movie recommendations based on your preferences:',
        recommendations: [
          {
            title: 'The Shawshank Redemption',
            genre: 'Drama',
            year: 1994,
            description: 'Two imprisoned men bond over a number of years, finding solace and eventual redemption through acts of common decency.',
            posterUrl: 'https://via.placeholder.com/300x450?text=Movie+Poster',
            trailerUrl: 'https://www.youtube.com/watch?v=6hB3S9bIaco',
            type: 'movie',
          },
          {
            title: 'Inception',
            genre: 'Sci-Fi',
            year: 2010,
            description: 'A skilled thief is given a chance at redemption if he can pull off an impossible heist: planting an idea in someone\'s mind.',
            posterUrl: 'https://via.placeholder.com/300x450?text=Movie+Poster',
            trailerUrl: 'https://www.youtube.com/watch?v=YoHD9XEInc0',
            type: 'movie',
          },
          {
            title: 'Parasite',
            genre: 'Thriller',
            year: 2019,
            description: 'A poor family schemes to become employed by a wealthy family by infiltrating their household.',
            posterUrl: 'https://via.placeholder.com/300x450?text=Movie+Poster',
            trailerUrl: 'https://www.youtube.com/watch?v=5xH0HfJHsaY',
            type: 'movie',
          },
        ],
        type: 'movies',
      };
    } else if (lowerCategory.includes('book')) {
      return {
        message: 'Here are some excellent book recommendations:',
        recommendations: [
          {
            title: 'The Seven Husbands of Evelyn Hugo',
            author: 'Taylor Jenkins Reid',
            description: 'A captivating novel about a reclusive Hollywood icon who finally decides to tell her story.',
            coverUrl: 'https://via.placeholder.com/300x450?text=Book+Cover',
            type: 'book',
          },
          {
            title: 'Project Hail Mary',
            author: 'Andy Weir',
            description: 'A lone astronaut must save the earth from disaster in this gripping science fiction novel.',
            coverUrl: 'https://via.placeholder.com/300x450?text=Book+Cover',
            type: 'book',
          },
          {
            title: 'Atomic Habits',
            author: 'James Clear',
            description: 'An easy and proven way to build good habits and break bad ones.',
            coverUrl: 'https://via.placeholder.com/300x450?text=Book+Cover',
            type: 'book',
          },
        ],
        type: 'books',
      };
    } else if (lowerCategory.includes('food') || lowerCategory.includes('restaurant')) {
      return {
        message: 'Here are some great food recommendations:',
        recommendations: [
          {
            title: 'Italian Cuisine',
            cuisine: 'Italian',
            description: 'Authentic pasta dishes, wood-fired pizzas, and classic Italian desserts.',
            imageUrl: 'https://via.placeholder.com/300x200?text=Italian+Food',
            location: 'Downtown',
            type: 'food',
          },
          {
            title: 'Sushi & Japanese',
            cuisine: 'Japanese',
            description: 'Fresh sushi, sashimi, and traditional Japanese dishes in an elegant setting.',
            imageUrl: 'https://via.placeholder.com/300x200?text=Japanese+Food',
            location: 'City Center',
            type: 'food',
          },
          {
            title: 'Farm-to-Table',
            cuisine: 'American',
            description: 'Locally sourced ingredients prepared with modern techniques.',
            imageUrl: 'https://via.placeholder.com/300x200?text=Farm+Food',
            location: 'Riverside',
            type: 'food',
          },
        ],
        type: 'food',
      };
    } else if (lowerCategory.includes('travel')) {
      return {
        message: 'Here are some amazing travel destinations:',
        recommendations: [
          {
            title: 'Kyoto, Japan',
            description: 'Ancient temples, beautiful gardens, and rich cultural heritage.',
            imageUrl: 'https://via.placeholder.com/300x200?text=Kyoto',
            location: 'Japan',
            type: 'travel',
          },
          {
            title: 'Santorini, Greece',
            description: 'Stunning sunsets, white-washed buildings, and crystal-clear waters.',
            imageUrl: 'https://via.placeholder.com/300x200?text=Santorini',
            location: 'Greece',
            type: 'travel',
          },
          {
            title: 'Machu Picchu, Peru',
            description: 'Inca ruins, breathtaking mountain views, and rich history.',
            imageUrl: 'https://via.placeholder.com/300x200?text=Machu+Picchu',
            location: 'Peru',
            type: 'travel',
          },
        ],
        type: 'travel',
        attribution: 'Travel information is provided by Wikivoyage.',
      };
    } else {
      return {
        message: `Here are some recommendations in the ${category} category:`,
        recommendations: [
          {
            title: 'Recommendation 1',
            description: 'This is a sample recommendation with detailed information.',
            type: lowerCategory,
          },
          {
            title: 'Recommendation 2',
            description: 'Another great option worth considering.',
            type: lowerCategory,
          },
          {
            title: 'Recommendation 3',
            description: 'A third option that might interest you.',
            type: lowerCategory,
          },
        ],
        type: lowerCategory,
      };
    }
  }

  /**
   * Generate mock grammar check response
   */
  private getMockGrammarCheckResponse(message: string, mode: string): GrammarCheckResponse {
    // Simple mock corrections - in reality, this would be more sophisticated
    const corrections: Array<{ original: string; corrected: string; type: string }> = [];

    // Check for common issues
    if (message.includes('i ')) {
      corrections.push({
        original: 'i ',
        corrected: 'I ',
        type: 'capitalization',
      });
    }

    if (message.includes('dont')) {
      corrections.push({
        original: 'dont',
        corrected: "don't",
        type: 'punctuation',
      });
    }

    if (message.includes('cant')) {
      corrections.push({
        original: 'cant',
        corrected: "can't",
        type: 'punctuation',
      });
    }

    // Create corrected text
    let correctedText = message;
    corrections.forEach(correction => {
      correctedText = correctedText.replace(correction.original, correction.corrected);
    });

    // Ensure first letter is capitalized
    if (correctedText.length > 0) {
      correctedText = correctedText.charAt(0).toUpperCase() + correctedText.slice(1);
    }

    // Ensure ends with punctuation
    if (correctedText.length > 0 && !/[.!?]/.test(correctedText[correctedText.length - 1])) {
      correctedText += '.';
    }

    return {
      correctedText: correctedText || message,
      corrections: corrections.length > 0 ? corrections : [],
    };
  }

  /**
   * Generate mock travel response
   */
  private getMockTravelResponse(message: string): {
    text: string;
    itinerary?: Array<{
      day: number;
      title: string;
      description: string;
      activities: Array<{
        time: string;
        title: string;
        description: string;
        location?: string;
        duration?: string;
        cost?: string;
        icon?: string;
        text?: string;
      }>;
      agenda?: Array<{
        time: string;
        title: string;
        description: string;
        image?: string;
        type?: string;
        isDrive?: boolean;
        location?: string;
        duration?: string;
      }>;
      subtitle?: string;
      coverImage?: string;
      stats?: {
        locations: number;
        transport: string;
        travelers: string;
        budget: string;
        pace: string;
      };
    }>;
    recommendations?: Array<{
      title: string;
      description: string;
      type: 'hotel' | 'restaurant' | 'attraction' | 'activity';
      rating?: number;
      price?: string;
      imageUrl?: string;
      location?: string;
      name?: string;
    }>;
  } {
    const lowerMessage = message.toLowerCase();

    // Generate structured itinerary based on message
    let itinerary: Array<{
      day: number;
      title: string;
      description: string;
      activities: Array<{
        time: string;
        title: string;
        description: string;
        location?: string;
        duration?: string;
        cost?: string;
        icon?: string;
        text?: string;
      }>;
      agenda?: Array<{
        time: string;
        title: string;
        description: string;
        image?: string;
        type?: string;
        isDrive?: boolean;
        location?: string;
        duration?: string;
      }>;
      subtitle?: string;
      coverImage?: string;
      stats?: {
        locations: number;
        transport: string;
        travelers: string;
        budget: string;
        pace: string;
      };
    }> = [];

    // Determine number of days from message - extract any number
    let days = 3; // default

    // Check for months first (1 month = 30 days, 2 months = 60 days, 3 months = 90 days)
    const monthMatch = lowerMessage.match(/(\d+)\s*month/i) || lowerMessage.match(/month\s*(\d+)/i);
    if (monthMatch) {
      const months = parseInt(monthMatch[1], 10);
      if (months === 1) days = 30;
      else if (months === 2) days = 60;
      else if (months === 3) days = 90;
      else days = months * 30; // For any number of months
      if (days > 90) days = 90; // Cap at 90 days (3 months)
    } else if (lowerMessage.includes('1 month') || lowerMessage.includes('one month')) {
      days = 30;
    } else if (lowerMessage.includes('2 month') || lowerMessage.includes('two month')) {
      days = 60;
    } else if (lowerMessage.includes('3 month') || lowerMessage.includes('three month')) {
      days = 90;
    } else {
      // Try to extract number of days from message
      const dayMatch = lowerMessage.match(/(\d+)\s*-?\s*day/i) ||
        lowerMessage.match(/day\s*(\d+)/i) ||
        lowerMessage.match(/(\d+)\s*day/i);

      if (dayMatch) {
        days = parseInt(dayMatch[1], 10);
        if (days < 1) days = 1;
        if (days > 90) days = 90; // Cap at 90 days
      } else if (lowerMessage.includes('weekend') || lowerMessage.includes('2-day') || lowerMessage.includes('2 day')) {
        days = 2;
      } else if (lowerMessage.includes('week') || lowerMessage.includes('7-day') || lowerMessage.includes('7 day')) {
        days = 7;
      } else if (lowerMessage.includes('10-day') || lowerMessage.includes('10 day')) {
        days = 10;
      } else if (lowerMessage.includes('14-day') || lowerMessage.includes('14 day') || lowerMessage.includes('two weeks')) {
        days = 14;
      }
    }

    // Day themes for variety
    const dayThemes = [
      { title: 'Arrival and First Impressions', desc: 'Get settled and start exploring your destination.' },
      { title: 'Main Attractions', desc: 'Visit the must-see sights and landmarks.' },
      { title: 'Hidden Gems', desc: 'Discover off-the-beaten-path locations.' },
      { title: 'Cultural Immersion', desc: 'Experience local culture and traditions.' },
      { title: 'Nature and Outdoors', desc: 'Explore natural beauty and outdoor activities.' },
      { title: 'Food and Dining', desc: 'Savor local cuisine and culinary experiences.' },
      { title: 'Art and Architecture', desc: 'Admire local art, architecture, and design.' },
      { title: 'Shopping and Markets', desc: 'Browse local markets and shopping districts.' },
      { title: 'Relaxation and Wellness', desc: 'Take time to relax and rejuvenate.' },
      { title: 'Adventure Activities', desc: 'Engage in exciting adventures and activities.' },
      { title: 'Historical Exploration', desc: 'Dive deep into the history of the region.' },
      { title: 'Local Neighborhoods', desc: 'Explore different neighborhoods and districts.' },
      { title: 'Entertainment and Nightlife', desc: 'Enjoy local entertainment and nightlife.' },
      { title: 'Photography and Scenic Views', desc: 'Capture beautiful moments and views.' },
      { title: 'Day Trip Excursion', desc: 'Take a day trip to nearby attractions.' },
    ];

    // Activity templates with icons
    const activityTemplates = [
      { title: 'Check-in', icon: 'bed', time: '09:00', duration: '1 hour', text: 'Check-in at hotel' },
      { title: 'City Orientation Walk', icon: 'person-walking', time: '11:00', duration: '2 hours', text: 'City orientation walk' },
      { title: 'Lunch at Local Restaurant', icon: 'utensils', time: '14:00', duration: '1.5 hours', text: 'Lunch at local restaurant' },
      { title: 'Museum Visit', icon: 'building-columns', time: '10:00', duration: '2 hours', text: 'Visit local museum' },
      { title: 'Historic Landmark', icon: 'landmark', time: '14:00', duration: '1.5 hours', text: 'Explore historic landmark' },
      { title: 'Evening Dining', icon: 'utensils', time: '18:00', duration: '2 hours', text: 'Evening dining experience' },
      { title: 'Local Market', icon: 'store', time: '09:00', duration: '2 hours', text: 'Visit local market' },
      { title: 'Cultural Experience', icon: 'masks-theater', time: '13:00', duration: '3 hours', text: 'Cultural experience' },
      { title: 'Art Gallery', icon: 'palette', time: '17:00', duration: '1.5 hours', text: 'Visit art gallery' },
      { title: 'Nature Walk', icon: 'tree', time: '10:00', duration: '2 hours', text: 'Nature walk' },
      { title: 'Beach Visit', icon: 'umbrella-beach', time: '11:00', duration: '3 hours', text: 'Beach relaxation' },
      { title: 'Mountain Viewpoint', icon: 'mountain', time: '09:00', duration: '2 hours', text: 'Mountain viewpoint' },
      { title: 'Cooking Class', icon: 'bowl-food', time: '15:00', duration: '2 hours', text: 'Cooking class' },
      { title: 'Sunset Viewing', icon: 'sun', time: '18:00', duration: '1 hour', text: 'Sunset viewing' },
      { title: 'Local Festival', icon: 'music', time: '14:00', duration: '4 hours', text: 'Local festival' },
      { title: 'Photography Tour', icon: 'camera', time: '10:00', duration: '3 hours', text: 'Photography tour' },
      { title: 'Spa and Wellness', icon: 'spa', time: '16:00', duration: '2 hours', text: 'Spa and wellness' },
      { title: 'Shopping District', icon: 'bag-shopping', time: '11:00', duration: '2 hours', text: 'Shopping district' },
      { title: 'Local Brewery', icon: 'beer-mug-empty', time: '19:00', duration: '2 hours', text: 'Local brewery' },
      { title: 'Theater Show', icon: 'theater-masks', time: '20:00', duration: '2 hours', text: 'Theater show' },
      { title: 'Boat Tour', icon: 'ship', time: '10:00', duration: '3 hours', text: 'Boat tour' },
      { title: 'Hiking Trail', icon: 'mountain', time: '08:00', duration: '4 hours', text: 'Hiking trail' },
      { title: 'Local Concert', icon: 'guitar', time: '19:00', duration: '2 hours', text: 'Local concert' },
      { title: 'Food Market Tour', icon: 'store', time: '12:00', duration: '2 hours', text: 'Food market tour' },
      { title: 'Sunrise Viewing', icon: 'sun', time: '06:00', duration: '1 hour', text: 'Sunrise viewing' },
    ];

    // Generate day-wise structured itinerary - EVERY DAY individually, no skipping, no grouping
    // This ensures continuous day-by-day plans: Day 1, Day 2, Day 3... up to the requested number
    for (let i = 1; i <= days; i++) {
      // Cycle through themes to ensure variety even for long trips
      const themeIndex = (i - 1) % dayThemes.length;
      const theme = dayThemes[themeIndex];

      // Select 3-4 activities for each day, varying based on day number for variety
      const activityCount = 3 + (i % 2); // Alternate between 3 and 4 activities
      const selectedActivities: Array<{
        time: string;
        title: string;
        description: string;
        location?: string;
        duration?: string;
        cost?: string;
        icon?: string;
        text?: string;
      }> = [];

      // Select different activities for each day to ensure variety
      for (let j = 0; j < activityCount; j++) {
        // Use day number and activity index to select different activities
        const activityIndex = (i * 3 + j * 7) % activityTemplates.length;
        const template = activityTemplates[activityIndex];

        // Distribute activities throughout the day
        let time = template.time;
        if (j === 0) time = '09:00'; // Morning
        else if (j === 1) time = '13:00'; // Afternoon
        else if (j === 2) time = '16:00'; // Late afternoon
        else if (j === 3) time = '19:00'; // Evening

        selectedActivities.push({
          time: time,
          title: template.title,
          description: `Enjoy ${template.title.toLowerCase()} during your trip.`,
          location: 'Various',
          duration: template.duration,
          icon: template.icon,
          text: template.text,
          ...(j % 2 === 0 && { cost: j === 0 ? '$$' : '$$$' }),
        });
      }

      // Create hour-by-hour agenda for detail screen
      const agenda: Array<{
        time: string;
        title: string;
        description: string;
        image?: string;
        type?: string;
        isDrive?: boolean;
        location?: string;
        duration?: string;
      }> = [];

      // Helper to calculate drive time between activities
      const calculateDriveTime = (time1: string, time2: string): number => {
        const parseTime = (time: string): number => {
          const [hours, minutes] = time.split(':').map(Number);
          return hours * 60 + minutes;
        };

        const t1 = parseTime(time1);
        const t2 = parseTime(time2);
        const diff = t2 - t1;

        // Return drive time in minutes (15-30 minutes typical)
        if (diff > 0 && diff < 120) {
          return Math.min(30, Math.max(15, Math.floor(diff / 2)));
        }
        return 20; // Default 20 minutes
      };

      // Add activities with drive times between them
      selectedActivities.forEach((activity, actIndex) => {
        // Add the activity
        const isFood = activity.icon === 'utensils' ||
          activity.title.toLowerCase().includes('restaurant') ||
          activity.title.toLowerCase().includes('dining') ||
          activity.title.toLowerCase().includes('lunch') ||
          activity.title.toLowerCase().includes('dinner') ||
          activity.title.toLowerCase().includes('food');

        // Format time for agenda (convert "09:00" to "09:00 AM")
        const formatTime = (time: string): string => {
          if (time.includes('AM') || time.includes('PM')) return time;
          const [hours, minutes] = time.split(':');
          const hour = parseInt(hours, 10);
          const ampm = hour >= 12 ? 'PM' : 'AM';
          const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
          return `${displayHour}:${minutes} ${ampm}`;
        };

        agenda.push({
          time: formatTime(activity.time),
          title: activity.title,
          description: activity.description,
          location: activity.location,
          duration: activity.duration,
          type: isFood ? 'food' : undefined,
          // Only include image if available from API - don't use fake URLs
          // image: undefined, // Will be set only if available from actual API
        });

        // Add drive time between activities (except for the last one)
        if (actIndex < selectedActivities.length - 1) {
          const nextActivity = selectedActivities[actIndex + 1];
          const driveTime = calculateDriveTime(activity.time, nextActivity.time);
          if (driveTime > 0) {
            agenda.push({
              time: driveTime.toString() + ' min',
              title: `Drive to ${nextActivity.location || 'next location'}`,
              description: `Travel time between locations.`,
              isDrive: true,
            });
          }
        }
      });

      // Create a separate entry for EACH day - no grouping, no skipping
      itinerary.push({
        day: i, // Day number: 1, 2, 3, 4... up to requested days (30, 60, or 90)
        title: theme.title,
        description: theme.desc,
        activities: selectedActivities,
        agenda: agenda, // Hour-by-hour agenda for detail screen
        subtitle: `Total duration: ${selectedActivities.length * 2} hours • Walking ${30 + (i % 20)}%`,
        // Only include coverImage if available from API - don't use fake URLs
        // coverImage: undefined, // Will be set only if available from actual API
        stats: {
          locations: selectedActivities.length,
          transport: i % 3 === 0 ? 'Car' : i % 3 === 1 ? 'Walking' : 'Public Transport',
          travelers: '2 Travelers',
          budget: `$${50 + (i * 10)} Budget`,
          pace: i % 3 === 0 ? 'Relaxed' : i % 3 === 1 ? 'Moderate' : 'Active',
        },
      });
    }

    return {
      text: `Your ${days}-day travel itinerary has been created.`,
      itinerary: itinerary,
      recommendations: [
        {
          name: 'Grand Hotel',
          title: 'Grand Hotel',
          description: 'Luxury accommodation in the heart of the city.',
          type: 'hotel',
          rating: 4.5,
          price: '$$$',
          location: 'City Center',
        },
        {
          name: 'Local Bistro',
          title: 'Local Bistro',
          description: 'Authentic cuisine with a modern twist.',
          type: 'restaurant',
          rating: 4.8,
          price: '$$',
          location: 'Downtown',
        },
        {
          name: 'Historic Cathedral',
          title: 'Historic Cathedral',
          description: 'Beautiful architecture and rich history.',
          type: 'attraction',
          rating: 4.7,
          location: 'Old Town',
        },
      ],
    };
  }

  // Retry configuration
  private readonly MAX_RETRIES = 5; // Increased retries for better reliability
  private readonly RETRY_DELAY = 1000; // 1 second base delay
  private readonly TIMEOUT = 90000; // 90 seconds timeout

  constructor() {
    /*
    if (USE_MOCK_DATA) {
      console.log('🎭 Mock Data Mode: ENABLED');
      console.log('   All API calls will return hardcoded responses');
      console.log('   No network requests will be made');
      console.log('   No API costs will be incurred');
      return;
    }
    */


    console.log('🚀 Using direct HTTP calls to Firebase Functions');
    console.log('📍 Function URL:', this.FUNCTION_URL);
    console.log('🍳 Cooking Function URL:', this.COOKING_FUNCTION_URL);
    console.log('✍️  Rewrite Function URL:', this.REWRITE_FUNCTION_URL);
    console.log('💡 Explain Function URL:', this.EXPLAIN_FUNCTION_URL);
    console.log('✨ Brainstorm Function URL:', this.BRAINSTORM_FUNCTION_URL);
    console.log('✏️  Grammar Check Function URL:', this.CHECK_GRAMMAR_FUNCTION_URL);
    console.log('❤️ Life Advice Function URL:', this.LIFE_ADVICE_FUNCTION_URL);
    console.log('🎬 Recommendations Function URL:', this.RECOMMENDATIONS_FUNCTION_URL);

    // Validate all URLs on initialization
    try {
      this.validateURL(this.FUNCTION_URL);
      this.validateURL(this.COOKING_FUNCTION_URL);
      this.validateURL(this.REWRITE_FUNCTION_URL);
      this.validateURL(this.EXPLAIN_FUNCTION_URL);
      this.validateURL(this.BRAINSTORM_FUNCTION_URL);
      this.validateURL(this.CHECK_GRAMMAR_FUNCTION_URL);
      this.validateURL(this.LIFE_ADVICE_FUNCTION_URL);
      this.validateURL(this.RECOMMENDATIONS_FUNCTION_URL);
      console.log('✅ All URLs validated successfully');
    } catch (error: any) {
      console.log('❌ URL validation failed:', error.message);
      console.log('⚠️  Please check your API configuration in api.config.ts');
    }
  }

  /**
   * Check if error is retryable
   */
  private isRetryableError(error: any, retries: number): boolean {
    // Always retry if we have retries left
    if (retries <= 0) {
      return false;
    }

    // Retry on network errors (no response)
    if (!error.response) {
      return true;
    }

    const status = error.response?.status;
    const errorCode = error.code || error.message || '';
    const errorMessage = String(error.message || '').toLowerCase();

    // Retry on 5xx server errors
    if (status >= 500 && status < 600) {
      return true;
    }

    // Retry on 404 (might be emulator not ready or function not deployed yet)
    if (status === 404 && retries > 2) {
      return true;
    }

    // Retry on specific network error codes
    const networkErrorCodes = [
      'ECONNABORTED', // Timeout
      'ENOTFOUND', // DNS error
      'ECONNREFUSED', // Connection refused
      'ETIMEDOUT', // Connection timeout
      'EAI_AGAIN', // DNS lookup failed
      'ENETUNREACH', // Network unreachable
      'EHOSTUNREACH', // Host unreachable
    ];

    if (networkErrorCodes.some(code => errorCode.includes(code))) {
      return true;
    }

    // Retry on React Native specific network errors
    if (
      errorMessage.includes('network request failed') ||
      errorMessage.includes('network error') ||
      errorMessage.includes('failed to connect') ||
      errorMessage.includes('connection') ||
      errorMessage.includes('timeout') ||
      errorCode === 'ERR_NETWORK' ||
      errorCode === 'NETWORK_ERROR'
    ) {
      return true;
    }

    // Don't retry on other 4xx errors (client errors like 400, 401, 403)
    return false;
  }

  /**
   * Validate URL before making request
   */
  private validateURL(url: string): void {
    try {
      if (!url) {
        throw new Error('URL is required');
      }

      const urlPattern = /^(https?:\/\/)?([\w.-]+)(?::\d+)?(?:\/[^\s]*)?$/i;
      if (!urlPattern.test(url)) {
        throw new Error(`Invalid URL format: ${url}`);
      }

      // Debug builds (__DEV__) often still call deployed backends when API_MODE is
      // 'production'. Only nudge developers when they intend to use the emulator.
      if (__DEV__ && API_MODE === 'emulator') {
        const host = url.replace(/^https?:\/\//i, '').split(/[/?#:]/)[0];
        const isLocal =
          host === 'localhost' ||
          host === '10.0.2.2' ||
          host.endsWith('.ngrok.io') ||
          host.endsWith('.ngrok-free.app');

        if (!isLocal) {
          console.warn('⚠️  Warning: Using non-local URL while API_MODE is emulator:', url);
        }
      }
    } catch (error: any) {
      throw new Error(`Invalid URL: ${error.message}`);
    }
  }

  /**
   * Retry wrapper for HTTP requests with exponential backoff
   * Includes pre-check for internet connection.
   */
  private async retryRequest<T>(
    requestFn: () => Promise<T>,
    retries: number = this.MAX_RETRIES
  ): Promise<T> {
    // 1. Pre-check internet connection
    const isOnline = await checkInternetConnection();
    if (!isOnline) {
      console.log('📡 [FirebaseService] No internet connection detected.');
      throw new Error('no-internet');
    }

    try {
      return await requestFn();
    } catch (error: any) {
      // If the error is retryable, wait and try again
      if (this.isRetryableError(error, retries)) {
        const delay = this.RETRY_DELAY * (this.MAX_RETRIES - retries + 1);
        const remaining = retries - 1;
        // Silent retry
        await new Promise<void>((resolve) => setTimeout(resolve, delay));
        return this.retryRequest(requestFn, remaining);
      }

      // Not retryable or all retries exhausted, throw the error
      throw error;
    }
  }

  /**
   * Create axios request with robust configuration for React Native
   * @param url - Optional URL to validate
   * @returns Axios request configuration
   */
  private createAxiosConfig(url?: string) {
    if (url) {
      this.validateURL(url);
    }

    return {
      timeout: this.TIMEOUT,
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
        'X-Platform': Platform.OS,
        'X-App-Version': '1.0.0',
        'ngrok-skip-browser-warning': '1',
      },
      // Don't throw on any status - we'll handle errors manually
      validateStatus: (status: number) => true,
    };
  }

  /**
   * Consolidates error logging and reporting for all service methods.
   * Logs technical details for developers and reports to Crashlytics.
   * @param error - The caught error object
   * @param context - Name of the function/service context
   * @throws A cleaned up Error object for the caller
   */
  private handleServiceError(error: any, context: string): never {
    // Technical details go to console.log to avoid dev toasts (LogBox)
    console.log(`❌ [${context}] HTTP request error:`);
    console.log('Error message:', error.message);
    console.log('Error code:', error.code);

    // Report to centralized handler (silent: true because we'll re-throw to the UI)
    handleError(error, { silent: true });

    if (error.response) {
      console.log('Response status:', error.response.status);
      console.log('Response data:', error.response.data);
      const errorMsg = error.response.data?.error?.message
        || error.response.data?.message
        || error.response.data
        || error.message;
      throw new Error(`Server error: ${errorMsg}`);
    } else if (error.request) {
      console.log('❌ No response received - network issue');

      // Special troubleshooting for Android emulator
      if (error.code === 'ERR_NETWORK' || error.message?.includes('Network Error')) {
        console.log('🔴 ERR_NETWORK Detected - Android Emulator Connection Issue');
        console.log('Verify Firebase Emulator is running on port 5001 and accessible.');
      }

      const networkError: any = new Error(
        error.code === 'ERR_NETWORK'
          ? 'Network connectivity problem. Verify the server is running and accessible.'
          : 'No response from server. Please check your internet connection.'
      );
      networkError.request = error.request;
      networkError.code = error.code || 'NETWORK_ERROR';
      networkError.isNetworkError = true;
      throw networkError;
    } else {
      throw new Error(error.message || `Request failed in ${context}`);
    }
  }

  /**
   * Send message to AI (non-streaming)
   * @param message - User message
   * @param conversationHistory - Previous messages
   * @returns AI response
   */
  async sendMessage(message: string, conversationHistory: Message[] = []): Promise<string> {
    // Return mock data if enabled
    /*
    if (USE_MOCK_DATA) {
      console.log('🎭 Using mock data for sendMessage');
      // Simulate network delay
      await new Promise<void>(resolve => setTimeout(() => resolve(), 500));
      return this.getMockChatResponse(message);
    }
    */


    return this.retryRequest(async () => {
      try {
        console.log('📤 Sending message via HTTP to Firebase Functions...');
        console.log('Message:', message);
        console.log('History length:', conversationHistory.length);
        console.log('URL:', this.FUNCTION_URL);

        const requestData = {
          data: {
            message,
            conversationHistory: conversationHistory.map(msg => ({
              text: msg.text,
              isUser: msg.isUser,
            })),
          },
        };

        console.log('📞 Making HTTP POST request...');
        console.log('🔍 Validating URL and connection...');

        // Validate URL before request
        this.validateURL(this.FUNCTION_URL);

        const response = await axios.post(
          this.FUNCTION_URL,
          requestData,
          this.createAxiosConfig(this.FUNCTION_URL)
        );

        console.log('📥 Received response:', response.status, response.statusText);

        // Handle HTTP errors gracefully
        if (response.status >= 400) {
          const errorData = response.data || {};
          const errorMsg = errorData.error?.message || errorData.message || `HTTP ${response.status} error`;

          // Create error object that can be retried if needed
          const httpError: any = new Error(`Server error: ${errorMsg}`);
          httpError.response = response;
          httpError.status = response.status;
          throw httpError;
        }

        // Handle different response formats
        let data = response.data;
        if (data.result) {
          data = data.result;
        }

        if (data.success && data.data && data.data.message) {
          console.log('✅ Success! AI response:', data.data.message.substring(0, 50) + '...');
          return data.data.message;
        } else if (data.message) {
          console.log('✅ Success! Direct message response');
          return data.message;
        } else {
          console.log('❌ Response indicates failure:', data);
          throw new Error(data.error || data.message || 'Failed to get AI response');
        }
      } catch (error: any) {
        this.handleServiceError(error, 'sendMessage');
      }
    });
  }

  /**
   * Send cooking-specific message to AI
   * Uses specialized cooking function with optimized prompts
   * @param message - User cooking query
   * @param conversationHistory - Previous cooking conversation
   * @returns AI cooking response with optional videos
   */
  async sendCookingMessage(message: string, conversationHistory: Message[] = []): Promise<CookingResponse> {
    // Return mock data if enabled
    /*
    if (USE_MOCK_DATA) {
      console.log('🎭 Using mock data for sendCookingMessage');
      // Simulate network delay
      await new Promise<void>(resolve => setTimeout(() => resolve(), 600));
      return this.getMockCookingResponse(message);
    }
    */


    return this.retryRequest(async () => {
      try {
        console.log('🍳 Sending cooking message via HTTP to Firebase Functions...');
        console.log('Message:', message);
        console.log('History length:', conversationHistory.length);
        console.log('URL:', this.COOKING_FUNCTION_URL);

        const requestData = {
          data: {
            message,
            conversationHistory: conversationHistory.map(msg => ({
              text: msg.text,
              isUser: msg.isUser,
            })),
          },
        };

        console.log('📞 Making HTTP POST request to cooking function...');
        console.log('🔍 Validating URL and connection...');

        // Validate URL before request
        this.validateURL(this.COOKING_FUNCTION_URL);

        const response = await axios.post(
          this.COOKING_FUNCTION_URL,
          requestData,
          this.createAxiosConfig(this.COOKING_FUNCTION_URL)
        );

        console.log('📥 Received cooking response:', response.status, response.statusText);

        // Handle HTTP errors gracefully
        if (response.status >= 400) {
          const errorData = response.data || {};
          const errorMsg = errorData.error?.message || errorData.message || `HTTP ${response.status} error`;

          // Create error object that can be retried if needed
          const httpError: any = new Error(`Server error: ${errorMsg}`);
          httpError.response = response;
          httpError.status = response.status;
          throw httpError;
        }

        let data = response.data;
        if (data.result) {
          data = data.result;
        }

        if (data.success && data.data) {
          console.log('✅ Success! Cooking AI response:', data.data.message?.substring(0, 50) + '...');
          if (data.data.videos) {
            console.log('📹 Received YouTube videos:', data.data.videos.length);
          }
          return {
            message: data.data.message,
            videos: data.data.videos || undefined,
          };
        } else {
          console.log('❌ Response indicates failure:', data);
          throw new Error(data.error || data.message || 'Failed to get cooking AI response');
        }
      } catch (error: any) {
        this.handleServiceError(error, 'sendCookingMessage');
      }
    });
  }

  /**
   * Rewrite paragraph with intelligent context detection
   * Uses specialized rewrite function that detects email, chat, or general text
   * @param message - Text to rewrite
   * @param conversationHistory - Previous rewrite conversation
   * @returns Rewritten text with detected type
   */
  async rewriteParagraph(message: string, conversationHistory: Message[] = []): Promise<RewriteResponse> {
    // Return mock data if enabled
    /*
    if (USE_MOCK_DATA) {
      console.log('🎭 Using mock data for rewriteParagraph');
      // Simulate network delay
      await new Promise<void>(resolve => setTimeout(() => resolve(), 400));
      return this.getMockRewriteResponse(message);
    }
    */


    return this.retryRequest(async () => {
      try {
        console.log('✍️  Sending rewrite request via HTTP to Firebase Functions...');
        console.log('Message:', message);
        console.log('History length:', conversationHistory.length);
        console.log('URL:', this.REWRITE_FUNCTION_URL);

        const requestData = {
          data: {
            message,
            conversationHistory: conversationHistory.map(msg => ({
              text: msg.text,
              isUser: msg.isUser,
            })),
          },
        };

        console.log('📞 Making HTTP POST request to rewrite function...');
        console.log('🔍 Validating URL and connection...');

        // Validate URL before request
        this.validateURL(this.REWRITE_FUNCTION_URL);

        const response = await axios.post(
          this.REWRITE_FUNCTION_URL,
          requestData,
          this.createAxiosConfig(this.REWRITE_FUNCTION_URL)
        );

        console.log('📥 Received rewrite response:', response.status, response.statusText);

        // Handle HTTP errors gracefully
        if (response.status >= 400) {
          const errorData = response.data || {};
          const errorMsg = errorData.error?.message || errorData.message || `HTTP ${response.status} error`;

          // Create error object that can be retried if needed
          const httpError: any = new Error(`Server error: ${errorMsg}`);
          httpError.response = response;
          httpError.status = response.status;
          throw httpError;
        }

        let data = response.data;
        if (data.result) {
          data = data.result;
        }

        if (data.success && data.data) {
          console.log('✅ Success! Rewrite response:', data.data.message?.substring(0, 50) + '...');
          console.log('📝 Detected type:', data.data.type);
          return {
            message: data.data.message,
            type: data.data.type || 'text',
          };
        } else {
          console.log('❌ Response indicates failure:', data);
          throw new Error(data.error || data.message || 'Failed to get rewrite response');
        }
      } catch (error: any) {
        this.handleServiceError(error, 'rewriteParagraph');
      }
    });
  }

  /**
   * Rewrite paragraph with streaming simulation
   * @param message Text to rewrite
   * @param conversationHistory Previous messages
   * @param onChunk Callback for each chunk
   * @returns Complete AI response
   */
  async rewriteParagraphStream(
    message: string,
    conversationHistory: Message[] = [],
    onChunk?: (chunk: string) => void
  ): Promise<RewriteResponse> {
    const response = await this.rewriteParagraph(message, conversationHistory);

    if (onChunk) {
      const words = response.message.split(' ');
      for (let i = 0; i < words.length; i++) {
        const chunk = words.slice(0, i + 1).join(' ');
        onChunk(chunk);
        await new Promise<void>(resolve => setTimeout(resolve, 30));
      }
    }

    return response;
  }

  /**
   * Send explain message to AI
   * Uses specialized explain function with optimized prompts for clarity and simplicity
   * @param message - Topic or concept to explain
   * @param conversationHistory - Previous explanation conversation
   * @returns Simplified explanation
   */
  async sendExplainMessage(message: string, conversationHistory: Message[] = []): Promise<string> {
    // Return mock data if enabled
    /*
    if (USE_MOCK_DATA) {
      console.log('🎭 Using mock data for sendExplainMessage');
      // Simulate network delay
      await new Promise<void>(resolve => setTimeout(() => resolve(), 500));
      return this.getMockExplainResponse(message);
    }
    */


    return this.retryRequest(async () => {
      try {
        console.log('💡 Sending explain request via HTTP to Firebase Functions...');
        console.log('Message:', message);
        console.log('History length:', conversationHistory.length);
        console.log('URL:', this.EXPLAIN_FUNCTION_URL);

        const requestData = {
          data: {
            message,
            conversationHistory: conversationHistory.map(msg => ({
              text: msg.text,
              isUser: msg.isUser,
            })),
          },
        };

        console.log('📞 Making HTTP POST request to explain function...');
        console.log('🔍 Validating URL and connection...');

        // Validate URL before request
        this.validateURL(this.EXPLAIN_FUNCTION_URL);

        const response = await axios.post(
          this.EXPLAIN_FUNCTION_URL,
          requestData,
          this.createAxiosConfig(this.EXPLAIN_FUNCTION_URL)
        );

        console.log('📥 Received explain response:', response.status, response.statusText);

        // Handle HTTP errors gracefully
        if (response.status >= 400) {
          const errorData = response.data || {};
          const errorMsg = errorData.error?.message || errorData.message || `HTTP ${response.status} error`;

          // Create error object that can be retried if needed
          const httpError: any = new Error(`Server error: ${errorMsg}`);
          httpError.response = response;
          httpError.status = response.status;
          throw httpError;
        }

        // Handle different response formats
        let data = response.data;
        if (data.result) {
          data = data.result;
        }

        // Check for success
        if (data.success && data.data && data.data.message) {
          console.log('✅ Success! Explain AI response:', data.data.message.substring(0, 50) + '...');
          return data.data.message;
        } else if (data.message) {
          // Some functions might return message directly
          console.log('✅ Success! Direct message response');
          return data.message;
        } else {
          console.log('❌ Response indicates failure:', data);
          throw new Error(data.error || data.message || 'Failed to get explain response');
        }
      } catch (error: any) {
        this.handleServiceError(error, 'sendExplainMessage');
      }
    });
  }

  /**
   * Send explain message with streaming simulation
   * @param message Topic to explain
   * @param conversationHistory Previous messages
   * @param onChunk Callback for each chunk
   * @returns Complete AI response
   */
  async sendExplainMessageStream(
    message: string,
    conversationHistory: Message[] = [],
    onChunk?: (chunk: string) => void
  ): Promise<string> {
    const response = await this.sendExplainMessage(message, conversationHistory);

    if (onChunk) {
      const words = response.split(' ');
      for (let i = 0; i < words.length; i++) {
        const chunk = words.slice(0, i + 1).join(' ');
        onChunk(chunk);
        await new Promise<void>(resolve => setTimeout(resolve, 30));
      }
    }

    return response;
  }

  /**
   * Send brainstorm message to AI
   * Uses specialized brainstorm function with optimized prompts for creative idea generation
   * @param message - Topic or challenge to brainstorm
   * @param conversationHistory - Previous brainstorm conversation
   * @returns AI brainstorm response
   */
  async sendBrainstormMessage(message: string, conversationHistory: Message[] = []): Promise<string> {
    // Return mock data if enabled
    /*
    if (USE_MOCK_DATA) {
      console.log('🎭 Using mock data for sendBrainstormMessage');
      // Simulate network delay
      await new Promise<void>(resolve => setTimeout(() => resolve(), 500));
      return this.getMockBrainstormResponse(message);
    }
    */


    return this.retryRequest(async () => {
      try {
        console.log('✨ Sending brainstorm request via HTTP to Firebase Functions...');
        console.log('Message:', message);
        console.log('History length:', conversationHistory.length);
        console.log('URL:', this.BRAINSTORM_FUNCTION_URL);

        const requestData = {
          message,
          conversationHistory: conversationHistory.map(msg => ({
            text: msg.text,
            isUser: msg.isUser,
          })),
        };

        console.log('📞 Making HTTP POST request to brainstorm function...');
        console.log('🔍 Validating URL and connection...');

        // Validate URL before request
        this.validateURL(this.BRAINSTORM_FUNCTION_URL);

        const response = await axios.post(
          this.BRAINSTORM_FUNCTION_URL,
          requestData,
          this.createAxiosConfig(this.BRAINSTORM_FUNCTION_URL)
        );

        console.log('📥 Received brainstorm response:', response.status, response.statusText);

        // Handle HTTP errors gracefully
        if (response.status >= 400) {
          const errorData = response.data || {};
          const errorMsg = errorData.error?.message || errorData.message || `HTTP ${response.status} error`;

          // Create error object that can be retried if needed
          const httpError: any = new Error(`Server error: ${errorMsg}`);
          httpError.response = response;
          httpError.status = response.status;
          throw httpError;
        }

        // Handle different response formats
        let data = response.data;
        if (data.result) {
          data = data.result;
        }

        // Check for success
        if (data.success && data.data && data.data.message) {
          console.log('✅ Success! Brainstorm AI response:', data.data.message.substring(0, 50) + '...');
          return data.data.message;
        } else if (data.message) {
          // Some functions might return message directly
          console.log('✅ Success! Direct message response');
          return data.message;
        } else {
          console.log('❌ Response indicates failure:', data);
          throw new Error(data.error || data.message || 'Failed to get brainstorm response');
        }
      } catch (error: any) {
        this.handleServiceError(error, 'sendBrainstormMessage');
      }
    });
  }

  /**
   * Send brainstorm message with streaming simulation
   * @param message Topic to brainstorm
   * @param conversationHistory Previous messages
   * @param onChunk Callback for each chunk
   * @returns Complete AI response
   */
  async sendBrainstormMessageStream(
    message: string,
    conversationHistory: Message[] = [],
    onChunk?: (chunk: string) => void
  ): Promise<string> {
    const response = await this.sendBrainstormMessage(message, conversationHistory);

    if (onChunk) {
      const words = response.split(' ');
      for (let i = 0; i < words.length; i++) {
        const chunk = words.slice(0, i + 1).join(' ');
        onChunk(chunk);
        await new Promise<void>(resolve => setTimeout(resolve, 30));
      }
    }

    return response;
  }

  /**
   * Send code helper message (Generate, Fix, or Explain code)
   * 
   * @param message User's code-related message
   * @param conversationHistory Previous messages in the conversation
   * @param category Code helper category: 'Generate', 'Fix', or 'Explain'
   * @returns AI code helper response
   */
  async sendCodeHelperMessage(
    message: string,
    conversationHistory: Message[] = [],
    category: string = 'Generate'
  ): Promise<string> {
    // Return mock data if enabled
    /*
    if (USE_MOCK_DATA) {
      console.log('🎭 Using mock data for sendCodeHelperMessage');
      // Simulate network delay
      await new Promise<void>(resolve => setTimeout(() => resolve(), 500));
      return this.getMockCodeHelperResponse(message, category);
    }
    */


    return this.retryRequest(async () => {
      try {
        console.log('💻 Sending code helper request via HTTP to Firebase Functions...');
        console.log('Message:', message);
        console.log('Category:', category);
        console.log('History length:', conversationHistory.length);
        console.log('URL:', this.CODE_HELPER_FUNCTION_URL);

        const requestData = {
          data: {
            message,
            conversationHistory: conversationHistory.map(msg => ({
              text: msg.text,
              isUser: msg.isUser,
            })),
            category,
          },
        };

        console.log('📞 Making HTTP POST request to code helper function...');
        console.log('🔍 Validating URL and connection...');

        // Validate URL before request
        this.validateURL(this.CODE_HELPER_FUNCTION_URL);

        const response = await axios.post(
          this.CODE_HELPER_FUNCTION_URL,
          requestData,
          this.createAxiosConfig(this.CODE_HELPER_FUNCTION_URL)
        );

        console.log('📥 Received code helper response:', response.status, response.statusText);

        // Handle HTTP errors gracefully
        if (response.status >= 400) {
          const errorData = response.data || {};
          const errorMsg = errorData.error?.message || errorData.message || `HTTP ${response.status} error`;

          // Create error object that can be retried if needed
          const httpError: any = new Error(`Server error: ${errorMsg}`);
          httpError.response = response;
          httpError.status = response.status;
          throw httpError;
        }

        // Handle different response formats
        let data = response.data;
        if (data.result) {
          data = data.result;
        }

        // Check for success
        if (data.success && data.data && data.data.message) {
          console.log('✅ Success! Code helper AI response:', data.data.message.substring(0, 50) + '...');
          return data.data.message;
        } else if (data.message) {
          // Some functions might return message directly
          console.log('✅ Success! Direct message response');
          return data.message;
        } else {
          console.log('❌ Response indicates failure:', data);
          throw new Error(data.error || data.message || 'Failed to get code helper response');
        }
      } catch (error: any) {
        this.handleServiceError(error, 'sendCodeHelperMessage');
      }
    });
  }

  /**
   * Send code helper message with streaming simulation
   * @param message User message
   * @param conversationHistory Previous messages
   * @param category Task category
   * @param onChunk Callback for each chunk
   * @returns Complete AI response
   */
  async sendCodeHelperMessageStream(
    message: string,
    conversationHistory: Message[] = [],
    category: string = 'Generate',
    onChunk?: (chunk: string) => void
  ): Promise<string> {
    const response = await this.sendCodeHelperMessage(message, conversationHistory, category);

    if (onChunk) {
      const words = response.split(' ');
      for (let i = 0; i < words.length; i++) {
        const chunk = words.slice(0, i + 1).join(' ');
        onChunk(chunk);
        await new Promise<void>(resolve => setTimeout(resolve, 30));
      }
    }

    return response;
  }

  /**
   * Send quick answer message to AI
   * Uses specialized quick answer function for direct, factual answers
   * @param message - Question or topic
   * @param conversationHistory - Previous conversation
   * @returns Direct answer
   */

  /**
   * Send summarize message to AI
   * Uses specialized summarize function for condensing information
   * @param message - Text to summarize
   * @param conversationHistory - Previous conversation
   * @returns Summary
   */
  async sendSummarizeMessage(message: string, conversationHistory: Message[] = []): Promise<string> {
    return this.retryRequest(async () => {
      try {
        console.log('📝 Sending summarize request via HTTP to Firebase Functions...');
        console.log('Message length:', message.length);
        console.log('URL:', this.SUMMARIZE_FUNCTION_URL);

        const requestData = {
          data: {
            message,
            conversationHistory: conversationHistory.map(msg => ({
              text: msg.text,
              isUser: msg.isUser,
            })),
          },
        };

        // Validate URL before request
        this.validateURL(this.SUMMARIZE_FUNCTION_URL);

        const response = await axios.post(
          this.SUMMARIZE_FUNCTION_URL,
          requestData,
          this.createAxiosConfig(this.SUMMARIZE_FUNCTION_URL)
        );

        console.log('📥 Received summarize response:', response.status);

        if (response.status >= 400) {
          throw new Error(`HTTP ${response.status} error at ${this.SUMMARIZE_FUNCTION_URL}`);
        }

        let data = response.data;
        if (data.result) {
          data = data.result;
        }

        if (data.success && data.data && data.data.message) {
          return data.data.message;
        } else if (data.message) {
          return data.message;
        } else {
          throw new Error(data.error || 'Failed to get summarize response');
        }
      } catch (error: any) {
        this.handleServiceError(error, 'sendSummarizeMessage');
      }
    });
  }

  /**
   * Send summarize message with streaming simulation
   * @param message Text to summarize
   * @param conversationHistory Previous messages
   * @param onChunk Callback for each chunk
   * @returns Complete AI response
   */
  async sendSummarizeMessageStream(
    message: string,
    conversationHistory: Message[] = [],
    onChunk?: (chunk: string) => void
  ): Promise<string> {
    const response = await this.sendSummarizeMessage(message, conversationHistory);

    if (onChunk) {
      const words = response.split(' ');
      for (let i = 0; i < words.length; i++) {
        const chunk = words.slice(0, i + 1).join(' ');
        onChunk(chunk);
        await new Promise<void>(resolve => setTimeout(resolve, 30));
      }
    }

    return response;
  }

  /**
   * Send translate message to AI
   * Uses specialized translator function for accurately translating text between languages
   * @param message - Text to translate
   * @param fromLanguage - Source language
   * @param toLanguage - Target language
   * @param conversationHistory - Previous conversation
   * @returns Translated text
   */
  async sendTranslateMessage(
    message: string,
    fromLanguage: string = 'Auto-detect',
    toLanguage: string = 'English',
    conversationHistory: Message[] = []
  ): Promise<string> {
    return this.retryRequest(async () => {
      try {
        console.log('🌐 Sending translate request via HTTP to Firebase Functions...');
        console.log(`Translate from ${fromLanguage} to ${toLanguage}`);
        console.log('URL:', this.TRANSLATE_FUNCTION_URL);

        const requestData = {
          data: {
            message,
            fromLanguage,
            toLanguage,
            conversationHistory: conversationHistory.map(msg => ({
              text: msg.text,
              isUser: msg.isUser,
            })),
          },
        };

        // Validate URL before request
        this.validateURL(this.TRANSLATE_FUNCTION_URL);

        const response = await axios.post(
          this.TRANSLATE_FUNCTION_URL,
          requestData,
          this.createAxiosConfig(this.TRANSLATE_FUNCTION_URL)
        );

        console.log('📥 Received translate response:', response.status);

        if (response.status >= 400) {
          throw new Error(`HTTP ${response.status} error at ${this.TRANSLATE_FUNCTION_URL}`);
        }

        let data = response.data;
        if (data.result) {
          data = data.result;
        }

        if (data.success && data.data && data.data.message) {
          return data.data.message;
        } else if (data.message) {
          return data.message;
        } else {
          throw new Error(data.error || 'Failed to get translate response');
        }
      } catch (error: any) {
        this.handleServiceError(error, 'sendTranslateMessage');
      }
    });
  }

  /**
   * Send translate message with streaming simulation
   * @param message Text to translate
   * @param fromLanguage Source language
   * @param toLanguage Target language
   * @param conversationHistory Previous messages
   * @param onChunk Callback for each chunk
   * @returns Complete AI response
   */
  async sendTranslateMessageStream(
    message: string,
    fromLanguage: string = 'Auto-detect',
    toLanguage: string = 'English',
    conversationHistory: Message[] = [],
    onChunk?: (chunk: string) => void
  ): Promise<string> {
    const response = await this.sendTranslateMessage(message, fromLanguage, toLanguage, conversationHistory);

    if (onChunk) {
      const words = response.split(' ');
      for (let i = 0; i < words.length; i++) {
        const chunk = words.slice(0, i + 1).join(' ');
        onChunk(chunk);
        await new Promise<void>(resolve => setTimeout(resolve, 30));
      }
    }

    return response;
  }

  /**
   * Send life advice message to AI
   * Uses specialized life advice function with optimized prompts for empathetic and helpful advice
   * @param message - Topic or situation to get advice on
   * @param conversationHistory - Previous life advice conversation
   * @returns AI life advice response
   */
  async sendLifeAdviceMessage(message: string, conversationHistory: Message[] = []): Promise<string> {
    // Return mock data if enabled
    /*
    if (USE_MOCK_DATA) {
      console.log('🎭 Using mock data for sendLifeAdviceMessage');
      // Simulate network delay
      await new Promise<void>(resolve => setTimeout(() => resolve(), 500));
      return this.getMockLifeAdviceResponse(message);
    }
    */


    return this.retryRequest(async () => {
      try {
        console.log('❤️ Sending life advice request via HTTP to Firebase Functions...');
        console.log('Message:', message);
        console.log('History length:', conversationHistory.length);
        console.log('URL:', this.LIFE_ADVICE_FUNCTION_URL);

        const requestData = {
          data: {
            message,
            conversationHistory: conversationHistory.map(msg => ({
              text: msg.text,
              isUser: msg.isUser,
            })),
          },
        };

        console.log('📞 Making HTTP POST request to life advice function...');
        console.log('🔍 Validating URL and connection...');

        // Validate URL before request
        this.validateURL(this.LIFE_ADVICE_FUNCTION_URL);

        const response = await axios.post(
          this.LIFE_ADVICE_FUNCTION_URL,
          requestData,
          this.createAxiosConfig(this.LIFE_ADVICE_FUNCTION_URL)
        );

        console.log('📥 Received life advice response:', response.status, response.statusText);

        // Handle HTTP errors gracefully
        if (response.status >= 400) {
          const errorData = response.data || {};
          const errorMsg = errorData.error?.message || errorData.message || `HTTP ${response.status} error`;

          // Create error object that can be retried if needed
          const httpError: any = new Error(`Server error: ${errorMsg}`);
          httpError.response = response;
          httpError.status = response.status;
          throw httpError;
        }

        // Handle different response formats
        let data = response.data;
        if (data.result) {
          data = data.result;
        }

        // Check for success
        if (data.success && data.data && data.data.message) {
          console.log('✅ Success! Life Advice AI response:', data.data.message.substring(0, 50) + '...');
          return data.data.message;
        } else if (data.message) {
          // Some functions might return message directly
          console.log('✅ Success! Direct message response');
          return data.message;
        } else {
          console.log('❌ Response indicates failure:', data);
          throw new Error(data.error || data.message || 'Failed to get life advice response');
        }
      } catch (error: any) {
        this.handleServiceError(error, 'sendLifeAdviceMessage');
      }
    });
  }

  /**
   * Send life advice message with streaming simulation
   * @param message Text for advice
   * @param conversationHistory Previous messages
   * @param onChunk Callback for each chunk
   * @returns Complete AI response
   */
  async sendLifeAdviceMessageStream(
    message: string,
    conversationHistory: Message[] = [],
    onChunk?: (chunk: string) => void
  ): Promise<string> {
    const response = await this.sendLifeAdviceMessage(message, conversationHistory);

    if (onChunk) {
      const words = response.split(' ');
      for (let i = 0; i < words.length; i++) {
        const chunk = words.slice(0, i + 1).join(' ');
        onChunk(chunk);
        await new Promise<void>(resolve => setTimeout(resolve, 30));
      }
    }

    return response;
  }



  /**
   * Ensure user profile exists in Firestore
   * Calls the ensureUserProfile cloud function
   */
  async ensureUserProfile(): Promise<void> {
    if (USE_MOCK_DATA) return;

    return this.retryRequest(async () => {
      try {
        console.log('👤 Ensuring user profile exists...');
        console.log('URL:', this.ENSURE_USER_PROFILE_URL);

        // We use direct HTTP call instead of functions SDK to ensure we can pass the
        // ngrok-skip-browser-warning header and handle connectivity consistently
        const requestData = {
          data: {},
        };

        this.validateURL(this.ENSURE_USER_PROFILE_URL);

        const response = await axios.post(
          this.ENSURE_USER_PROFILE_URL,
          requestData,
          this.createAxiosConfig(this.ENSURE_USER_PROFILE_URL)
        );

        if (response.status >= 400) {
          const errorData = response.data || {};
          const errorMsg = errorData.error?.message || errorData.message || `HTTP ${response.status} error`;
          throw new Error(`Server error: ${errorMsg}`);
        }

        console.log('✅ User profile ensured');
      } catch (error: any) {
        handleError(error, { silent: true });
      }
    });
  }

  /**
   * Send recommendations message to AI
   * Uses specialized recommendations function for movie, book, food, and travel recommendations
   * @param message - User request for recommendations
   * @param conversationHistory - Previous recommendations conversation
   * @param category - Selected category (Movies, Books, Food, Travel, etc.)
   * @returns AI response with recommendations data
   */
  async sendRecommendationsMessage(
    message: string,
    conversationHistory: Message[] = [],
    category: string = 'Movies'
  ): Promise<RecommendationsResponse> {
    // Return mock data if enabled
    /*
    if (USE_MOCK_DATA) {
      console.log('🎭 Using mock data for sendRecommendationsMessage');
      // Simulate network delay
      await new Promise<void>(resolve => setTimeout(() => resolve(), 600));
      return this.getMockRecommendationsResponse(message, category);
    }
    */


    return this.retryRequest(async () => {
      try {
        console.log('🎬 Sending recommendations request via HTTP to Firebase Functions...');
        console.log('Message:', message);
        console.log('Category:', category);
        console.log('History length:', conversationHistory.length);
        console.log('URL:', this.RECOMMENDATIONS_FUNCTION_URL);

        const requestData = {
          data: {
            message,
            conversationHistory: conversationHistory.map(msg => ({
              text: msg.text,
              isUser: msg.isUser,
            })),
            category,
          },
        };

        console.log('📞 Making HTTP POST request to recommendations function...');
        console.log('🔍 Validating URL and connection...');

        // Validate URL before request
        this.validateURL(this.RECOMMENDATIONS_FUNCTION_URL);

        const response = await axios.post(
          this.RECOMMENDATIONS_FUNCTION_URL,
          requestData,
          this.createAxiosConfig(this.RECOMMENDATIONS_FUNCTION_URL)
        );

        console.log('📥 Received recommendations response:', response.status, response.statusText);

        // Handle HTTP errors gracefully
        if (response.status >= 400) {
          const errorData = response.data || {};
          const errorMsg = errorData.error?.message || errorData.message || `HTTP ${response.status} error`;

          // Create error object that can be retried if needed
          const httpError: any = new Error(`Server error: ${errorMsg}`);
          httpError.response = response;
          httpError.status = response.status;
          throw httpError;
        }

        // Handle different response formats
        let data = response.data;
        if (data.result) {
          data = data.result;
        }

        // Check for success
        if (data.success && data.data) {
          console.log('✅ Success! Recommendations AI response');
          console.log('📊 Recommendations count:', data.data.recommendations?.length || 0);
          return {
            message: data.data.message || '',
            recommendations: data.data.recommendations || null,
            type: data.data.type || category.toLowerCase(),
            attribution: data.data.attribution || undefined,
          };
        } else if (data.message) {
          // Some functions might return message directly
          console.log('✅ Success! Direct message response');
          return {
            message: data.message,
            recommendations: data.recommendations || null,
            type: data.type || category.toLowerCase(),
            attribution: data.attribution || undefined,
          };
        } else {
          console.log('❌ Response indicates failure:', data);
          throw new Error(data.error || data.message || 'Failed to get recommendations response');
        }
      } catch (error: any) {
        this.handleServiceError(error, 'sendRecommendationsMessage');
      }
    });
  }

  /**
   * Send message with streaming support
   * Note: React Native doesn't natively support EventSource/SSE
   * This method uses polling as a fallback
   * For true streaming, consider using a WebSocket-based solution
   * 
   * @param message - User message
   * @param conversationHistory - Previous messages
   * @param onChunk - Callback for each chunk received
   * @returns Complete AI response
   */
  async sendMessageStream(
    message: string,
    conversationHistory: Message[] = [],
    onChunk?: (chunk: string) => void
  ): Promise<string> {
    // For now, we'll use the non-streaming version
    // In production, you might want to implement WebSocket streaming
    // or use libraries like react-native-sse for SSE support

    const response = await this.sendMessage(message, conversationHistory);

    // Simulate streaming by sending chunks
    if (onChunk) {
      const words = response.split(' ');
      for (let i = 0; i < words.length; i++) {
        const chunk = words.slice(0, i + 1).join(' ');
        onChunk(chunk);
        await new Promise<void>(resolve => setTimeout(resolve, 30)); // Simulate streaming delay
      }
    }

    return response;
  }

  /**
   * Check grammar and get corrections
   * Uses specialized grammar check function with support for different writing modes
   * @param message - Text to check for grammar
   * @param mode - Writing mode (general, professional, academic, casual)
   * @returns Corrected text with list of corrections
   */
  async checkGrammar(
    message: string,
    mode: 'general' | 'professional' | 'academic' | 'casual' = 'general'
  ): Promise<GrammarCheckResponse> {
    console.log('✏️  Checking grammar via Firebase Functions...');
    try {
      return await this.retryRequest(async () => {
        // No local try/catch here to avoid intermediate error logs
        // retryRequest will handle retries silently

        // Basic configuration and request
        const requestData = {
          data: {
            message,
            mode,
          },
        };

        // Validate URL before request
        this.validateURL(this.CHECK_GRAMMAR_FUNCTION_URL);

        const response = await axios.post(
          this.CHECK_GRAMMAR_FUNCTION_URL,
          requestData,
          this.createAxiosConfig(this.CHECK_GRAMMAR_FUNCTION_URL)
        );

        // Handle HTTP errors that should be retried or are fatal
        if (response.status >= 400) {
          const errorData = response.data || {};
          const errorMsg = errorData.error?.message || errorData.message || `HTTP ${response.status} error`;
          const httpError: any = new Error(errorMsg);
          httpError.response = response;
          httpError.status = response.status;
          throw httpError;
        }

        let data = response.data;
        if (data.result) {
          data = data.result;
        }

        if (data.success && data.data) {
          console.log('✅ Success! Grammar check response');
          return {
            correctedText: data.data.correctedText || message,
            corrections: data.data.corrections || [],
          };
        } else {
          throw new Error(data.error || data.message || 'Failed to get grammar check response');
        }
      });
    } catch (error: any) {
      this.handleServiceError(error, 'checkGrammar');
    }
  }

  /**
   * Check grammar with streaming simulation for the corrected text
   * @param message Text to check
   * @param mode Writing mode
   * @param onChunk Callback for each chunk of corrected text
   * @returns Complete grammar check response
   */
  async checkGrammarStream(
    message: string,
    mode: 'general' | 'professional' | 'academic' | 'casual' = 'general',
    onChunk?: (chunk: string) => void
  ): Promise<GrammarCheckResponse> {
    const response = await this.checkGrammar(message, mode);

    if (onChunk && response.correctedText) {
      const words = response.correctedText.split(' ');
      for (let i = 0; i < words.length; i++) {
        const chunk = words.slice(0, i + 1).join(' ');
        onChunk(chunk);
        await new Promise<void>(resolve => setTimeout(resolve, 30));
      }
    }

    return response;
  }

  /**
   * Send a travel-related message to the backend
   * @param message The user's travel query
   * @param conversationHistory Previous messages in the conversation
   * @returns Promise with the AI's response
   */
  async sendTravelMessage(
    message: string,
    conversationHistory: Array<{ text: string; isUser: boolean }> = []
  ): Promise<{
    text: string;
    itinerary?: Array<{
      day: number;
      title: string;
      description: string;
      activities: Array<{
        time: string;
        title: string;
        description: string;
        location?: string;
        duration?: string;
        cost?: string;
      }>;
    }>;
    recommendations?: Array<{
      title: string;
      description: string;
      type: 'hotel' | 'restaurant' | 'attraction' | 'activity';
      rating?: number;
      price?: string;
      imageUrl?: string;
      location?: string;
    }>;
  }> {
    try {
      console.log('✈️ Sending travel message:', message.substring(0, 100) + (message.length > 100 ? '...' : ''));

      // Prepare the request data
      const requestData = {
        message,
        conversationHistory,
        timestamp: new Date().toISOString(),
        platform: Platform.OS,
        version: '1.0.0',
      };

      // Make the API request with retry logic
      const response = await this.retryRequest(async () => {
        return axios.post(
          this.TRAVEL_FUNCTION_URL,
          requestData,
          this.createAxiosConfig(this.TRAVEL_FUNCTION_URL)
        );
      });

      console.log('✈️ Received travel response:', response.status, response.statusText);

      // Handle HTTP errors gracefully
      if (response.status >= 400) {
        const errorData = response.data || {};
        const errorMsg = errorData.error?.message || errorData.message || `HTTP ${response.status} error`;

        // Create error object that can be retried if needed
        const httpError: any = new Error(`Server error: ${errorMsg}`);
        httpError.response = response;
        httpError.status = response.status;
        throw httpError;
      }

      // The backend returns the data directly in the response
      const responseData = response.data;

      // Check if we have a direct response with text
      if (responseData.text) {
        console.log('✅ Success! Travel response received');
        return {
          text: responseData.text,
          itinerary: responseData.itinerary || [],
          recommendations: responseData.recommendations || []
        };
      }

      // Handle wrapped response format (if present)
      const data = responseData.data || responseData;

      if (data.text) {
        return {
          text: data.text,
          itinerary: data.itinerary || [],
          recommendations: data.recommendations || []
        };
      }

      // If we get here, the response format is unexpected
      console.log('❌ Unexpected response format:', responseData);
      throw new Error('Unexpected response format from travel service');
    } catch (error: any) {
      handleError(error, { silent: true });
      // Return a friendly error message
      return {
        text: 'I encountered an issue while planning your trip. Please try again later or provide more details about your travel plans.',
        itinerary: [],
        recommendations: [],
      };
    }
  }

  /**
   * Send quick answer message to AI
   * @param message - User question
   * @param conversationHistory - Previous conversation
   * @returns Quick factual answer
   */
  async sendQuickAnswerMessage(message: string, conversationHistory: Message[] = []): Promise<string> {
    return this.retryRequest(async () => {
      try {
        console.log('⚡ Sending Quick Answer request via HTTP to Firebase Functions...');
        console.log('Message:', message);
        console.log('History length:', conversationHistory.length);
        console.log('URL:', this.QUICK_ANSWER_FUNCTION_URL);

        const requestData = {
          data: {
            message,
            conversationHistory: conversationHistory.map(msg => ({
              text: msg.text,
              isUser: msg.isUser,
            })),
          },
        };

        // Validate URL before request
        this.validateURL(this.QUICK_ANSWER_FUNCTION_URL);

        const response = await axios.post(
          this.QUICK_ANSWER_FUNCTION_URL,
          requestData,
          this.createAxiosConfig(this.QUICK_ANSWER_FUNCTION_URL)
        );

        console.log('📥 Received Quick Answer response:', response.status);

        if (response.status >= 400) {
          const errorData = response.data || {};
          const errorMsg = errorData.error?.message || errorData.message || `HTTP ${response.status} error`;
          const httpError: any = new Error(`Server error: ${errorMsg}`);
          httpError.response = response;
          httpError.status = response.status;
          throw httpError;
        }

        let data = response.data;
        if (data.result) {
          data = data.result;
        }

        if (data.success && data.data) {
          return data.data.message;
        } else {
          throw new Error(data.error || data.message || 'Failed to get Quick Answer');
        }
      } catch (error: any) {
        handleError(error, { silent: true });
        throw error;
      }
    });
  }

  /**
   * Send quick answer message with streaming simulation
   * @param message User question
   * @param conversationHistory Previous conversation
   * @param onChunk Callback for each chunk
   * @returns Complete AI answer
   */
  async sendQuickAnswerMessageStream(
    message: string,
    conversationHistory: Message[] = [],
    onChunk?: (chunk: string) => void
  ): Promise<string> {
    const response = await this.sendQuickAnswerMessage(message, conversationHistory);

    if (onChunk) {
      const words = response.split(' ');
      for (let i = 0; i < words.length; i++) {
        const chunk = words.slice(0, i + 1).join(' ');
        onChunk(chunk);
        await new Promise<void>(resolve => setTimeout(resolve, 30));
      }
    }

    return response;
  }

  /**
   * Send planner message to AI
   * Uses specialized planner function for structured plans
   * @param message - Topic or situation to get advice on
   * @param conversationHistory - Previous messages for context
   * @returns AI response with a structured plan
   */
  async sendPlannerMessage(message: string, conversationHistory: Message[] = []): Promise<string> {
    return this.retryRequest(async () => {
      try {
        if (USE_MOCK_DATA) {
          await new Promise<void>(resolve => setTimeout(() => resolve(), 1500));
          return "## 📅 4-Week Plan\n\nHere is a structured mock plan for you.\n\n### Week 1\n• Day 1: Warm up\n• Day 2: Training\n\nHope this helps!";
        }

        const requestData = {
          data: {
            message: message,
            conversationHistory: conversationHistory.map(msg => ({
              isUser: msg.isUser,
              text: msg.text,
            })),
          }
        };

        this.validateURL(this.PLANNER_FUNCTION_URL);
        console.log('📤 Sending Planner request to:', this.PLANNER_FUNCTION_URL);

        const response = await axios.post(
          this.PLANNER_FUNCTION_URL,
          requestData,
          this.createAxiosConfig(this.PLANNER_FUNCTION_URL)
        );

        console.log('📥 Received Planner response status:', response.status);
        console.log('📥 Planner response data:', JSON.stringify(response.data)?.slice(0, 500));

        if (response.status >= 400) {
          const errorData = response.data || {};
          const errorMsg = errorData.error?.message || errorData.message || `HTTP ${response.status} error`;
          const httpError: any = new Error(`Server error: ${errorMsg}`);
          httpError.response = response;
          httpError.status = response.status;
          throw httpError;
        }

        let data = response.data;
        if (data.result) {
          data = data.result;
        }

        if (data.success && data.data) {
          return data.data.message;
        } else {
          throw new Error(data.error || data.message || 'Failed to get Planner response');
        }
      } catch (error: any) {
        handleError(error, { silent: true });
        throw error;
      }
    });
  }

  /**
   * Send planner message with streaming simulation
   * @param message User question
   * @param conversationHistory Previous conversation
   * @param onChunk Callback for each chunk
   * @returns Complete AI answer
   */
  async sendPlannerMessageStream(
    message: string,
    conversationHistory: Message[] = [],
    onChunk?: (chunk: string) => void
  ): Promise<string> {
    const response = await this.sendPlannerMessage(message, conversationHistory);

    if (onChunk) {
      const words = response.split(' ');
      for (let i = 0; i < words.length; i++) {
        const chunk = words.slice(0, i + 1).join(' ');
        onChunk(chunk);
        await new Promise<void>(resolve => setTimeout(resolve, 30));
      }
    }

    return response;
  }
}

export default new FirebaseService();

