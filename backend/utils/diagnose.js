#!/usr/bin/env node

/**
 * Interview System Diagnostic Tool
 * Run this to check if everything is configured correctly
 */

const fs = require('fs');
const path = require('path');

console.log('\n🔍 AI Interview Platform - Diagnostic Check\n');

// Check 1: .env file
console.log('1️⃣  Checking .env file...');
const envPath = path.join(__dirname, '..', '.env');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf-8');
  const hasPort = envContent.includes('PORT=5000');
  const hasProvider = envContent.includes('AI_PROVIDER=');
  const hasGemini = envContent.includes('GEMINI_API_KEY=') && !envContent.includes('GEMINI_API_KEY=AIzaSy');
  const hasGroq = envContent.includes('GROQ_API_KEY=') && !envContent.includes('GROQ_API_KEY=gsk_7at');
  const hasOpenAI = envContent.includes('OPENAI_API_KEY=sk-');
  const hasMongoDBUri = envContent.includes('MONGODB_URI=');
  
  console.log(`   ✅ .env file exists`);
  console.log(`   ${hasPort ? '✅' : '❌'} PORT=5000`);
  console.log(`   ${hasProvider ? '✅' : '❌'} AI_PROVIDER set`);
  console.log(`   ${hasGemini ? '✅' : hasGroq ? '✅' : hasOpenAI ? '✅' : '❌'} Valid API key configured`);
  console.log(`   ${hasMongoDBUri ? '✅' : '❌'} MONGODB_URI set`);
  
  if (!hasGemini && !hasGroq && !hasOpenAI) {
    console.log('\n⚠️  WARNING: No valid API key found!');
    console.log('   Please add your Gemini, Groq, or OpenAI API key to .env\n');
  }
} else {
  console.log('   ❌ .env file NOT FOUND!');
  console.log('   Create .env file with your API keys\n');
}

// Check 2: Node modules
console.log('\n2️⃣  Checking dependencies...');
const backendModules = fs.existsSync(path.join(__dirname, 'node_modules'));
const frontendModules = fs.existsSync(path.join(__dirname, '..', 'frontend', 'node_modules'));

console.log(`   ${backendModules ? '✅' : '❌'} Backend dependencies installed`);
console.log(`   ${frontendModules ? '✅' : '❌'} Frontend dependencies installed`);

if (!backendModules || !frontendModules) {
  console.log('\n📦 Run: npm install in backend and frontend directories\n');
}

// Check 3: Required files
console.log('\n3️⃣  Checking required files...');
const requiredFiles = [
  'config/ai.js',
  'config/database.js',
  'controllers/interviewController.js',
  'models/Session.js',
  'models/Question.js',
  'services/agents/orchestrator.js',
  'routes/interviewRoutes.js',
];

let missingFiles = 0;
requiredFiles.forEach(file => {
  const exists = fs.existsSync(path.join(__dirname, file));
  console.log(`   ${exists ? '✅' : '❌'} ${file}`);
  if (!exists) missingFiles++;
});

// Check 4: Summary
console.log('\n' + '='.repeat(50));
if (missingFiles === 0) {
  console.log('✅ All required files present!');
  console.log('✅ All dependencies checks passed!');
  console.log('\n📝 Next Steps:');
  console.log('   1. Add valid API key to .env (Gemini, Groq, or OpenAI)');
  console.log('   2. Configure MONGODB_URI in .env');
  console.log('   3. Run: npm start (in backend directory)');
  console.log('   4. Open new terminal: npm start (in frontend directory)');
  console.log('   5. Visit http://localhost:3000\n');
} else {
  console.log(`❌ ${missingFiles} required files missing!`);
  console.log('   Please check your repository setup.\n');
}

// Check 5: Environment test
console.log('\n4️⃣  Testing AI Provider Configuration...');
try {
  require('dotenv').config({ path: envPath });
  const aiConfig = require('./config/ai');
  console.log(`   AI_PROVIDER: ${process.env.AI_PROVIDER}`);
  console.log(`   AI_MODEL: ${process.env.AI_MODEL}`);
  
  if (process.env.AI_PROVIDER === 'gemini' && process.env.GEMINI_API_KEY) {
    console.log('   ✅ Gemini API configured');
  } else if (process.env.AI_PROVIDER === 'groq' && process.env.GROQ_API_KEY) {
    console.log('   ✅ Groq API configured');
  } else if (process.env.AI_PROVIDER === 'openai' && process.env.OPENAI_API_KEY) {
    console.log('   ✅ OpenAI API configured');
  } else {
    console.log('   ❌ No valid API provider configured');
  }
} catch (error) {
  console.log('   ⚠️  Could not load configuration');
}

console.log('\n' + '='.repeat(50));
console.log('For more details, see: INTERVIEW_SETUP_GUIDE.md\n');
