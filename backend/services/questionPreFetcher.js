/**
 * Background Question Pre-Fetcher
 * Periodically generates questions via AI and stores them in the database.
 * During interviews, questions are fetched from the DB (no live AI calls needed).
 */
const { getAICompletion } = require('../config/ai');
const parseAIResponse = require('../utils/parseAIResponse');
const Question = require('../models/Question');

const JOB_ROLES = [
  'Frontend Developer', 'Backend Developer', 'Full Stack Developer',
  'Data Scientist', 'DevOps Engineer', 'Mobile Developer',
  'Product Manager', 'UI/UX Designer', 'System Architect',
  'QA Engineer', 'Data Analyst', 'Cloud Engineer',
  'SDE', 'HR', 'System Design', 'Other',
];

const CATEGORIES = ['Technical', 'Behavioral', 'HR', 'Situational', 'Coding Logic', 'System Design', 'Leadership', 'Communication'];
const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];

const SYSTEM_PROMPT = `You are an expert interview question designer. 
You create realistic, challenging, and role-appropriate interview questions.
Questions should be clear, specific, and test real competencies.
Always provide expected key points, sample answers, and follow-up questions.`;

const MIN_QUESTIONS_PER_COMBO = 5;

/**
 * Check how many questions exist for a given combination and generate if needed
 */
async function fillQuestionsForCombo(jobRole, category, difficulty) {
  const count = await Question.countDocuments({ jobRole, category, difficulty, isActive: true });
  
  if (count >= MIN_QUESTIONS_PER_COMBO) {
    return 0; // Already enough
  }

  const needed = MIN_QUESTIONS_PER_COMBO - count;
  console.log(`   📝 Need ${needed} more ${difficulty} ${category} questions for ${jobRole}`);

  const prompt = `Generate ${needed} ${difficulty} difficulty ${category} interview questions for a ${jobRole} position.

Each question should be unique, practical, and commonly asked in real interviews.

Respond in JSON array format:
[{
  "title": "Short question title",
  "description": "Complete question text that an interviewer would ask",
  "expectedKeyPoints": ["key point 1", "key point 2", "key point 3"],
  "sampleAnswer": "A comprehensive ideal answer",
  "hints": ["hint if candidate is stuck"],
  "followUpQuestions": ["a relevant follow-up question"],
  "tags": ["tag1", "tag2"]
}]`;

  try {
    const response = await getAICompletion(prompt, SYSTEM_PROMPT, { maxTokens: 2500 });
    const parsed = parseAIResponse(response);
    const questions = Array.isArray(parsed) ? parsed : [parsed];

    let saved = 0;
    for (const qData of questions) {
      if (!qData.title || !qData.description) continue;
      try {
        const q = new Question({
          title: qData.title,
          description: qData.description,
          category,
          jobRole,
          difficulty,
          expectedKeyPoints: qData.expectedKeyPoints || [],
          sampleAnswer: qData.sampleAnswer || '',
          hints: qData.hints || [],
          followUpQuestions: qData.followUpQuestions || [],
          tags: qData.tags || [],
          generatedBy: 'ai',
          difficultyScore: difficulty === 'Easy' ? 25 : difficulty === 'Hard' ? 75 : 50,
        });
        await q.save();
        saved++;
      } catch (saveErr) {
        // Skip duplicates or validation errors
      }
    }
    console.log(`   ✅ Saved ${saved} questions for ${jobRole}/${category}/${difficulty}`);
    return saved;
  } catch (err) {
    console.error(`   ❌ AI generation failed for ${jobRole}/${category}/${difficulty}: ${err.message}`);
    return 0;
  }
}

/**
 * Run a single pass of the pre-fetcher across common combinations.
 * Only fills gaps — skips combos that already have enough questions.
 */
async function runPreFetchPass() {
  console.log('\n🔄 [Pre-Fetcher] Starting background question generation pass...');
  let totalGenerated = 0;
  
  // Prioritize the most common roles and categories
  const priorityRoles = ['Full Stack Developer', 'Frontend Developer', 'Backend Developer', 'Data Scientist', 'DevOps Engineer'];
  const priorityCategories = ['Technical', 'Behavioral', 'Situational', 'HR'];

  for (const role of priorityRoles) {
    for (const cat of priorityCategories) {
      for (const diff of DIFFICULTIES) {
        try {
          const generated = await fillQuestionsForCombo(role, cat, diff);
          totalGenerated += generated;
        } catch (err) {
          console.error(`   ⚠️ Error for ${role}/${cat}/${diff}: ${err.message}`);
        }
      }
    }
  }

  console.log(`🔄 [Pre-Fetcher] Pass complete. Generated ${totalGenerated} new questions.\n`);
  return totalGenerated;
}

/**
 * Start the periodic background pre-fetcher.
 * Runs once on startup (after a delay), then every interval.
 */
function startBackgroundPreFetcher(intervalMinutes = 60) {
  // First run after 30 seconds (let server boot up and DB connect)
  setTimeout(async () => {
    try {
      const totalQuestions = await Question.countDocuments({ isActive: true });
      console.log(`📊 [Pre-Fetcher] Current question pool: ${totalQuestions} questions`);
      
      if (totalQuestions < 50) {
        console.log('📊 [Pre-Fetcher] Pool is small, running initial fill...');
        await runPreFetchPass();
      } else {
        console.log('📊 [Pre-Fetcher] Pool is adequate, skipping initial fill.');
      }
    } catch (err) {
      console.error('❌ [Pre-Fetcher] Initial run failed:', err.message);
    }
  }, 30000);

  // Then run periodically
  setInterval(async () => {
    try {
      await runPreFetchPass();
    } catch (err) {
      console.error('❌ [Pre-Fetcher] Periodic run failed:', err.message);
    }
  }, intervalMinutes * 60 * 1000);

  console.log(`✅ [Pre-Fetcher] Background question pre-fetcher scheduled (every ${intervalMinutes} min)`);
}

module.exports = { startBackgroundPreFetcher, runPreFetchPass, fillQuestionsForCombo };
