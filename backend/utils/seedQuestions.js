#!/usr/bin/env node

/**
 * Seed initial questions into MongoDB
 * Run: node utils/seedQuestions.js
 */

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const Question = require('../models/Question');

const SAMPLE_QUESTIONS = [
  // Frontend Questions
  {
    title: 'Explain the Virtual DOM in React',
    description: 'What is the Virtual DOM and how does it improve performance in React applications?',
    category: 'Technical',
    jobRole: 'Frontend Developer',
    difficulty: 'Medium',
    expectedKeyPoints: [
      'Virtual DOM is an in-memory representation of real DOM',
      'React uses diffing algorithm to find changes',
      'Batches updates for better performance',
      'Re-render affects only changed elements'
    ],
    sampleAnswer: 'The Virtual DOM is React\'s abstraction of the DOM. React creates a virtual copy of the UI... changes are batched and reconciled efficiently, reducing actual DOM modifications.',
    hints: ['Think about reconciliation', 'Consider batch updates'],
    followUpQuestions: ['How does React\'s reconciliation algorithm work?', 'What is key prop and why is it important?'],
    tags: ['React', 'Performance', 'Frontend'],
    generatedBy: 'manual'
  },
  {
    title: 'What is CSS Grid and Flexbox?',
    description: 'Explain the differences between CSS Grid and Flexbox and when to use each.',
    category: 'Technical',
    jobRole: 'Frontend Developer',
    difficulty: 'Easy',
    expectedKeyPoints: [
      'Flexbox is 1D layout (row or column)',
      'Grid is 2D layout (rows and columns)',
      'Flexbox for navigation and small components',
      'Grid for page layout'
    ],
    sampleAnswer: 'Flexbox and Grid are CSS layout modules. Flexbox works on single dimension layouts, distributing space along an axis... Grid works on 2D layouts allowing complex arrangements.',
    hints: ['Think dimensionally', 'Consider use cases'],
    followUpQuestions: ['How would you create a complex dashboard layout?'],
    tags: ['CSS', 'Layout', 'Frontend'],
    generatedBy: 'manual'
  },

  // Backend Questions
  {
    title: 'Explain REST API design principles',
    description: 'What are the key principles of RESTful API design?',
    category: 'Technical',
    jobRole: 'Backend Developer',
    difficulty: 'Medium',
    expectedKeyPoints: [
      'Client-Server architecture',
      'Stateless requests',
      'HTTP methods (GET, POST, PUT, DELETE)',
      'Resources and URI conventions',
      'Status codes'
    ],
    sampleAnswer: 'REST (Representational State Transfer) uses HTTP for communication. Key principles include using HTTP verbs correctly, stateless requests, proper status codes, and resource-based URLs.',
    hints: ['Remember acronym HATEOAS', 'Think about HTTP verbs'],
    followUpQuestions: ['What are common HTTP status codes?', 'How would you version your API?'],
    tags: ['API', 'REST', 'Backend'],
    generatedBy: 'manual'
  },
  {
    title: 'Explain database indexing',
    description: 'What is database indexing and how does it improve query performance?',
    category: 'Technical',
    jobRole: 'Backend Developer',
    difficulty: 'Hard',
    expectedKeyPoints: [
      'Index is data structure that speeds up queries',
      'Trade-off between read and write performance',
      'B-Tree and Hash index types',
      'Composite indexes',
      'Cost of maintaining indexes'
    ],
    sampleAnswer: 'Indexing creates data structures (like B-Trees) that allow databases to find data without scanning all rows. This speeds up queries but slows writes as indexes must be updated.',
    hints: ['Think about data structures', 'Consider trade-offs'],
    followUpQuestions: ['When should you avoid creating indexes?', 'How do you optimize a slow query?'],
    tags: ['Database', 'Performance', 'Backend'],
    generatedBy: 'manual'
  },

  // Behavioral Questions
  {
    title: 'Tell me about a challenging project',
    description: 'Describe a challenging project you worked on and how you overcame the difficulties.',
    category: 'Behavioral',
    jobRole: 'Full Stack Developer',
    difficulty: 'Medium',
    expectedKeyPoints: [
      'Specific challenge described',
      'Your role and contributions',
      'Problem-solving approach',
      'Outcome and learnings'
    ],
    sampleAnswer: 'I worked on a real-time chat application... the challenge was handling thousands of concurrent connections. I used WebSockets instead of polling, implemented proper connection pooling...',
    hints: ['Use STAR method', 'Show initiative'],
    followUpQuestions: ['What would you do differently?', 'What did you learn?'],
    tags: ['Behavioral', 'Experience'],
    generatedBy: 'manual'
  },

  // System Design (Mock)
  {
    title: 'Design a URL Shortening Service',
    description: 'Design a system like bit.ly that shortens URLs',
    category: 'System Design',
    jobRole: 'Full Stack Developer',
    difficulty: 'Hard',
    expectedKeyPoints: [
      'Requirements: short URL, redirect, high traffic',
      'Database schema design',
      'Load balancing',
      'Caching strategy',
      'URL encoding/hashing'
    ],
    sampleAnswer: 'Requirements: Generate unique short codes, billion URLs/year... Use base62 encoding for codes, store in SQL DB with index on short_code, add Redis cache for hot URLs...',
    hints: ['Think about scale', 'Consider encoding schemes'],
    followUpQuestions: ['How would you handle collisions?', 'What about expiration?'],
    tags: ['System Design', 'Architecture'],
    generatedBy: 'manual'
  },

  // Coding Logic  
  {
    title: 'Two Sum Problem',
    description: 'Given an array of integers and a target, find two numbers that add up to target.',
    category: 'Coding Logic',
    jobRole: 'SDE',
    difficulty: 'Easy',
    expectedKeyPoints: [
      'O(n) time complexity solution',
      'Hash map approach',
      'Two-pointer approach possible for sorted',
      'Handle edge cases'
    ],
    sampleAnswer: 'Use a hash map to store seen numbers. For each number, check if (target - number) exists in map. If yes, found pair. Time: O(n), Space: O(n).',
    hints: ['Try hash map', 'Think complementary numbers'],
    followUpQuestions: ['Can you do it in-place?', 'What if unsorted?'],
    tags: ['LeetCode', 'Arrays', 'Coding'],
    generatedBy: 'manual'
  }
];

async function seedQuestions() {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/ai-interview-platform';
    
    console.log('\n📚 Starting Question Bank Seeding...\n');
    console.log(`Connecting to: ${mongoURI}\n`);
    
    await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 10000,
    });

    // Check existing questions
    const existingCount = await Question.countDocuments();
    console.log(`Existing questions in database: ${existingCount}\n`);

    if (existingCount > 50) {
      console.log('✅ Database already has sufficient questions. Skipping seed.\n');
      await mongoose.connection.close();
      return;
    }

    // Insert sample questions
    const result = await Question.insertMany(SAMPLE_QUESTIONS);
    console.log(`✅ Successfully inserted ${result.length} sample questions\n`);

    // Show summary
    const categories = await Question.collection.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]).toArray();

    const roles = await Question.collection.aggregate([
      { $group: { _id: '$jobRole', count: { $sum: 1 } } }
    ]).toArray();

    console.log('📊 Questions by Category:');
    categories.forEach(cat => console.log(`   ${cat._id}: ${cat.count}`));

    console.log('\n📊 Questions by Role:');
    roles.forEach(role => console.log(`   ${role._id}: ${role.count}`));

    console.log('\n✅ Seeding complete!\n');
    await mongoose.connection.close();
  } catch (error) {
    console.error('❌ Seeding failed:', error.message);
    console.error('\nMake sure MongoDB is running:');
    console.error('  - MongoDB Compass for GUI');
    console.error('  - Or: mongod for CLI');
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  seedQuestions();
}

module.exports = seedQuestions;
