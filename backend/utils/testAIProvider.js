#!/usr/bin/env node

/**
 * AI Interview Platform - AI Provider Test
 * Verifies that all AI agents are working correctly
 * Run: node utils/testAIProvider.js
 */

const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const { getAICompletion } = require('../config/ai');

console.log(`
╔════════════════════════════════════════════════╗
║  AI Interview Platform - AI Provider Test      ║
║  Testing all AI Agents                         ║
╚════════════════════════════════════════════════╝
`);

// Test data
const tests = [
  {
    name: 'Question Generation',
    type: 'Question Generation',
    prompt: `Generate 2 technical interview questions for a Frontend Developer with medium difficulty.
Respond in JSON format:
[{
  "title": "Question title",
  "description": "Full question",
  "expectedKeyPoints": ["point1", "point2"],
  "sampleAnswer": "Sample answer",
  "hints": ["hint1"],
  "followUpQuestions": ["follow-up"],
  "tags": ["tag1"]
}]`,
    systemPrompt: `You are an expert interview question designer. Create clear, challenging questions.`,
  },
  {
    name: 'Answer Evaluation',
    type: 'Answer Evaluation',
    prompt: `Evaluate this interview answer:
**Question:** Explain React's Virtual DOM
**Category:** Technical
**Difficulty:** Medium
**Expected Key Points:** Virtual DOM abstraction, reconciliation, performance benefits
**Candidate's Answer:** The Virtual DOM is an in-memory representation of the real DOM. React uses it to efficiently update the UI by calculating differences before applying changes.

Provide evaluation in JSON:
{
  "technicalAccuracy": 75,
  "clarity": 80,
  "completeness": 70,
  "relevance": 85,
  "structuredThinking": 80,
  "depth": 75,
  "overallScore": 79,
  "feedback": "Good understanding of the concept...",
  "strengths": ["clear explanation", "correct concept"],
  "improvements": ["more depth on diffing algorithm"]
}`,
    systemPrompt: `You are an expert interview evaluator. Assess answers fairly but honestly.`,
  },
  {
    name: 'Interview Greeting',
    type: 'Interview Conductor',
    prompt: `Greet an interview candidate:
Candidate Name: John
Position: Backend Developer
Mode: Normal
Instructions: Be warm and welcoming.

Respond in JSON: { "greeting": "...", "rules": "..." }`,
    systemPrompt: `You are a professional AI interviewer. Be warm yet professional.`,
  },
  {
    name: 'Resume-Based Questions',
    type: 'Resume Analysis',
    prompt: `Generate 2 resume-based interview questions for this resume:
RESUME:
John Smith
Skills: Python, Django, PostgreSQL, AWS
Experience: Built REST APIs using Django, 3 years backend experience

Target Role: Backend Developer

Generate in JSON format:
[{
  "title": "Question title",
  "description": "Full question",
  "expectedKeyPoints": ["point1"],
  "sampleAnswer": "Sample answer",
  "category": "Resume-Based",
  "hints": ["hint1"],
  "followUpQuestions": ["follow-up"]
}]`,
    systemPrompt: `You are an expert in creating resume-based interview questions.`,
  },
];

async function runTests() {
  console.log(`\n🔧 Configuration Check`);
  console.log(`   AI Provider: ${process.env.AI_PROVIDER}`);
  console.log(`   AI Model: ${process.env.AI_MODEL}`);
  console.log(`   Gemini Key: ${process.env.GEMINI_API_KEY ? '✅ Configured' : '❌ Missing'}`);
  console.log(`   Groq Key: ${process.env.GROQ_API_KEY ? '✅ Configured' : '❌ Missing'}`);
  console.log(`   OpenAI Key: ${process.env.OPENAI_API_KEY ? '✅ Configured' : '❌ Missing'}`);

  if (!process.env.GEMINI_API_KEY && !process.env.GROQ_API_KEY && !process.env.OPENAI_API_KEY) {
    console.error(`\n❌ ERROR: No API keys configured!`);
    console.error(`   Add API keys to .env file`);
    process.exit(1);
  }

  console.log(`\n📊 Running AI Agent Tests\n`);

  let passCount = 0;
  let failCount = 0;

  for (const test of tests) {
    process.stdout.write(`   Testing ${test.name}... `);

    try {
      const startTime = Date.now();
      const response = await getAICompletion(test.prompt, test.systemPrompt, {
        temperature: 0.7,
        maxTokens: 1500,
      });
      const duration = Date.now() - startTime;

      // Verify response is valid
      if (response && response.length > 10) {
        console.log(`✅ PASS (${duration}ms)`);
        console.log(`      Response length: ${response.length} chars`);
        
        // Try to parse JSON if it looks like JSON
        if (response.includes('{') && response.includes('}')) {
          try {
            const parsed = JSON.parse(response);
            console.log(`      ✅ Valid JSON response`);
          } catch (e) {
            console.log(`      ⚠️  Response contains JSON but isn't valid`);
          }
        }
        
        passCount++;
      } else {
        console.log(`❌ FAIL - Empty or too short response`);
        failCount++;
      }
    } catch (error) {
      console.log(`❌ FAIL`);
      console.error(`      Error: ${error.message}`);
      failCount++;
    }

    // Add small delay between requests
    await new Promise(resolve => setTimeout(resolve, 500));
  }

  console.log(`\n${'='.repeat(50)}`);
  console.log(`\n📈 Test Results`);
  console.log(`   ✅ Passed: ${passCount}/${tests.length}`);
  console.log(`   ❌ Failed: ${failCount}/${tests.length}`);

  if (failCount === 0) {
    console.log(`\n✨ All AI agents are working correctly!`);
    console.log(`\n🚀 Recommendations:`);
    console.log(`   1. Start backend: node server.js`);
    console.log(`   2. Start frontend: npm start`);
    console.log(`   3. Begin interview session`);
    console.log(`   4. Monitor console for AI agent logs`);
    process.exit(0);
  } else {
    console.log(`\n⚠️  Some tests failed. Check your API configuration.`);
    console.log(`\n🔧 Troubleshooting:`);
    console.log(`   1. Verify API keys in .env file`);
    console.log(`   2. Check internet connection`);
    console.log(`   3. Verify API provider status`);
    console.log(`   4. Try different AI_PROVIDER in .env`);
    process.exit(1);
  }
}

// Run tests
runTests().catch(err => {
  console.error(`\n❌ Fatal Error: ${err.message}`);
  process.exit(1);
});
