#!/usr/bin/env node

/**
 * AI Interview Platform - Setup Verification Script
 * Verifies all components needed for AI to work properly
 * Run: node verify-ai-setup.js
 */

const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

// Load environment
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath });
}

console.log(`
╔════════════════════════════════════════════════════════════╗
║  🤖 AI INTERVIEW PLATFORM - AI SETUP VERIFICATION         ║
║  Checking all AI requirements                              ║
╚════════════════════════════════════════════════════════════╝
`);

let allGood = true;

// Check 1: Environment Variables
console.log(`\n1️⃣  ENVIRONMENT CONFIGURATION`);
console.log(`   ${'='.repeat(50)}`);

const envVars = {
  'MONGODB_URI': { required: true, pattern: /mongodb/ },
  'AI_PROVIDER': { required: true, values: ['gemini', 'groq', 'openai'] },
  'AI_MODEL': { required: true },
  'GEMINI_API_KEY': { required: false, pattern: /^AIzaSy/ },
  'GROQ_API_KEY': { required: false, pattern: /^gsk_/ },
  'OPENAI_API_KEY': { required: false, pattern: /^sk-/ },
};

let apiKeyFound = false;

for (const [key, config] of Object.entries(envVars)) {
  const value = process.env[key];
  const isSet = !!value;
  
  if (config.required && !isSet) {
    console.log(`   ❌ ${key}: NOT SET (required)`);
    allGood = false;
  } else if (isSet) {
    if (config.pattern && !config.pattern.test(value)) {
      console.log(`   ⚠️  ${key}: Set but may be invalid`);
    } else if (config.values && !config.values.includes(value)) {
      console.log(`   ⚠️  ${key}: Value "${value}" not in expected values`);
    } else {
      console.log(`   ✅ ${key}: Configured`);
      
      // Track found API keys
      if (key.includes('API_KEY') && isSet) {
        apiKeyFound = true;
      }
    }
  }
}

if (!apiKeyFound) {
  console.log(`\n   ⚠️  WARNING: No valid API key found!`);
  console.log(`   At least one of these must be configured:`);
  console.log(`   - GEMINI_API_KEY (get at: https://ai.google.dev/)`);
  console.log(`   - GROQ_API_KEY (get at: https://console.groq.com/)`);
  console.log(`   - OPENAI_API_KEY (get at: https://platform.openai.com/)`);
  allGood = false;
}

// Check 2: Dependencies
console.log(`\n2️⃣  DEPENDENCIES CHECK`);
console.log(`   ${'='.repeat(50)}`);

const requiredPackages = [
  '@google/generative-ai',
  'axios',
  'express',
  'mongoose',
  'dotenv',
];

let depsOk = true;
for (const pkg of requiredPackages) {
  try {
    require.resolve(pkg);
    console.log(`   ✅ ${pkg}`);
  } catch (e) {
    console.log(`   ❌ ${pkg}: NOT INSTALLED`);
    depsOk = false;
    allGood = false;
  }
}

if (!depsOk) {
  console.log(`\n   Run npm install to install missing packages`);
}

// Check 3: AI Configuration Files
console.log(`\n3️⃣  AI CONFIGURATION FILES`);
console.log(`   ${'='.repeat(50)}`);

const requiredFiles = [
  { path: 'config/ai.js', name: 'AI Provider Config' },
  { path: 'services/agents/questionGenerationAgent.js', name: 'Question Generator' },
  { path: 'services/agents/answerEvaluationAgent.js', name: 'Answer Evaluator' },
  { path: 'services/agents/interviewConductorAgent.js', name: 'Interview Conductor' },
  { path: 'services/agents/orchestrator.js', name: 'Orchestrator' },
];

for (const file of requiredFiles) {
  const fullPath = path.join(__dirname, file.path);
  if (fs.existsSync(fullPath)) {
    console.log(`   ✅ ${file.name}`);
  } else {
    console.log(`   ❌ ${file.name}: NOT FOUND`);
    allGood = false;
  }
}

// Check 4: Database Connection
console.log(`\n4️⃣  DATABASE READINESS`);
console.log(`   ${'='.repeat(50)}`);

const mongoUri = process.env.MONGODB_URI;
if (mongoUri) {
  console.log(`   📍 MongoDB URI: ${mongoUri}`);
  console.log(`   ⚠️  Database connection will be tested at runtime`);
  console.log(`   ← Make sure MongoDB is running (MongoDB Compass)`);
} else {
  console.log(`   ❌ MONGODB_URI not configured`);
  allGood = false;
}

// Check 5: Seeded Data
console.log(`\n5️⃣  SEEDED QUESTION DATA`);
console.log(`   ${'='.repeat(50)}`);

const seedFile = path.join(__dirname, 'utils/seedQuestions.js');
if (fs.existsSync(seedFile)) {
  console.log(`   ✅ seedQuestions.js exists`);
  console.log(`   → Run: npm run seed`);
} else {
  console.log(`   ❌ seedQuestions.js not found`);
  allGood = false;
}

// Check 6: Test Script
console.log(`\n6️⃣  AI TESTING CAPABILITY`);
console.log(`   ${'='.repeat(50)}`);

const testFile = path.join(__dirname, 'utils/testAIProvider.js');
if (fs.existsSync(testFile)) {
  console.log(`   ✅ testAIProvider.js exists`);
  console.log(`   → Run: npm run test-ai`);
} else {
  console.log(`   ❌ testAIProvider.js not found`);
  allGood = false;
}

// Summary
console.log(`\n${'='.repeat(60)}`);

if (allGood) {
  console.log(`\n✨ ALL AI REQUIREMENTS MET! ✨`);
  console.log(`\n🚀 Next Steps:`);
  console.log(`   1. npm run seed             (add sample questions)`);
  console.log(`   2. npm run test-ai          (verify AI working)`);
  console.log(`   3. npm start                (start backend)`);
  console.log(`   4. Open http://localhost:3000 in browser`);
  process.exit(0);
} else {
  console.log(`\n❌ SOME ISSUES FOUND`);
  console.log(`\n🔧 Fix Requirements:`);
  console.log(`   1. Add missing API keys to .env`);
  console.log(`   2. Run: npm install`);
  console.log(`   3. Start MongoDB (MongoDB Compass)`);
  console.log(`   4. Run this script again`);
  process.exit(1);
}
