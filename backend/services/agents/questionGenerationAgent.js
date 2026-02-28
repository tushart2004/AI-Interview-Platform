/**
 * AI Question Generation Agent (#3)
 * Generates role-specific, adaptive, resume-based questions.
 * Categories: Technical, Behavioral, Situational, Coding Logic, Resume-Based
 */
const { getAICompletion } = require('../../config/ai');
const parseAIResponse = require('../../utils/parseAIResponse');
const Question = require('../../models/Question');

class QuestionGenerationAgent {
  constructor() {
    this.systemPrompt = `You are an expert interview question designer. 
You create realistic, challenging, and role-appropriate interview questions.
Questions should be clear, specific, and test real competencies.
Always provide expected key points, sample answers, and follow-up questions.`;
  }

  /**
   * Generate a complete set of questions for an interview session
   */
  async generateQuestionSet({
    jobRole,
    category = 'Mixed',
    difficulty = 'Adaptive',
    count = 10,
    simulationMode = 'Normal',
    companyStyle = null,
    resumeText = null,
    skills = [],
    previousPerformance = null,
  }) {
    const categories = this._getCategoryDistribution(category, count, simulationMode);
    const questions = [];

    for (const cat of categories) {
      const diffLevel = difficulty === 'Adaptive'
        ? this._adaptDifficulty(previousPerformance, cat.category)
        : difficulty;

      const generated = await this._generateQuestions({
        jobRole,
        category: cat.category,
        difficulty: diffLevel,
        count: cat.count,
        companyStyle,
        resumeText: cat.category === 'Resume-Based' ? resumeText : null,
        skills,
      });

      questions.push(...generated);
    }

    // Shuffle for mixed feel
    return this._shuffle(questions).slice(0, count);
  }

  /**
   * Generate a single AI question
   */
  async generateSingleQuestion({ jobRole, category, difficulty, companyStyle, resumeText, skills }) {
    const prompt = this._buildPrompt({
      jobRole,
      category,
      difficulty,
      companyStyle,
      resumeText,
      skills,
      count: 1,
    });

    try {
      const response = await getAICompletion(prompt, this.systemPrompt);
      const parsed = parseAIResponse(response);
      const qData = Array.isArray(parsed) ? parsed[0] : parsed;

      const question = new Question({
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
        companySpecific: companyStyle,
        generatedBy: resumeText ? 'resume-based' : 'ai',
        difficultyScore: this._difficultyToScore(difficulty),
      });

      await question.save();
      return question;
    } catch (error) {
      console.error('Question generation failed:', error.message);
      // Fallback to database question
      return this._getFallbackQuestion(jobRole, category, difficulty);
    }
  }

  /**
   * Generate resume-based questions
   */
  async generateResumeQuestions(resumeText, jobRole, count = 5) {
    const prompt = `Based on this resume, generate ${count} interview questions that probe the candidate's claimed experience and skills.

Resume Content:
${resumeText}

Target Role: ${jobRole}

Generate questions that:
1. Verify claimed experiences with specific scenarios
2. Probe depth of knowledge in listed technologies
3. Ask about challenges in mentioned projects
4. Test problem-solving related to their background

Respond in JSON array format:
[{
  "title": "Short title",
  "description": "Full question text",
  "expectedKeyPoints": ["point1", "point2"],
  "sampleAnswer": "Ideal answer",
  "category": "Resume-Based",
  "hints": ["hint1"],
  "followUpQuestions": ["follow-up1"]
}]`;

    try {
      const response = await getAICompletion(prompt, this.systemPrompt);
      const parsed = parseAIResponse(response);
      const questions = [];

      for (const qData of parsed) {
        const q = new Question({
          title: qData.title,
          description: qData.description,
          category: 'Resume-Based',
          jobRole,
          difficulty: 'Medium',
          expectedKeyPoints: qData.expectedKeyPoints || [],
          sampleAnswer: qData.sampleAnswer || '',
          hints: qData.hints || [],
          followUpQuestions: qData.followUpQuestions || [],
          generatedBy: 'resume-based',
        });
        await q.save();
        questions.push(q);
      }

      return questions;
    } catch (error) {
      console.error('Resume question generation failed:', error.message);
      return [];
    }
  }

  // --- Private methods ---

  async _generateQuestions({ jobRole, category, difficulty, count, companyStyle, resumeText, skills }) {
    if (resumeText && category === 'Resume-Based') {
      console.log(`🤖 AI: Generating ${count} resume-based questions for ${jobRole}`);
      return this.generateResumeQuestions(resumeText, jobRole, count);
    }

    console.log(`📝 Question Generation: ${category} (${difficulty}) for ${jobRole}`);
    
    // Try to get from DB first
    const existing = await Question.find({
      jobRole,
      category,
      difficulty,
      isActive: true,
    }).limit(count);

    console.log(`   📦 Found ${existing.length} existing questions in database`);

    // Always try to generate fresh questions via AI
    const aiQuestions = [];
    let aiSuccess = false;
    
    try {
      console.log(`   🤖 Attempting to generate ${count} fresh questions via AI...`);
      const prompt = this._buildPrompt({ jobRole, category, difficulty, companyStyle, skills, count });
      const response = await getAICompletion(prompt, this.systemPrompt);
      
      const parsed = parseAIResponse(response);
      const questions = Array.isArray(parsed) ? parsed : [parsed];

      console.log(`   ✅ AI generated ${questions.length} questions successfully`);

      // Save generated questions to database
      for (const qData of questions) {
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
            companySpecific: companyStyle,
            generatedBy: 'ai',
            difficultyScore: this._difficultyToScore(difficulty),
          });
          await q.save();
          aiQuestions.push(q);
        } catch (saveError) {
          console.warn(`   ⚠️ Failed to save AI question: ${saveError.message}`);
        }
      }
      
      aiSuccess = true;
      console.log(`   💾 Saved ${aiQuestions.length} questions to database`);
    } catch (error) {
      console.error(`   ❌ AI question generation failed: ${error.message}`);
      console.log(`   🔄 Falling back to database questions...`);
    }

    // Return AI questions if successful, otherwise return combination of existing + AI
    if (aiSuccess && aiQuestions.length > 0) {
      console.log(`   ✨ Using ${aiQuestions.length} fresh AI-generated questions`);
      return aiQuestions.slice(0, count);
    }

    // Fallback: return existing questions
    if (existing.length > 0) {
      console.log(`   ♻️ Using ${existing.length} questions from database`);
      return this._shuffle(existing).slice(0, count);
    }

    // Last resort: generate via AI if we have nothing in DB
    if (!aiSuccess) {
      console.log(`   🆘 No questions in database, attempting AI generation as last resort...`);
      try {
        const prompt = this._buildPrompt({ jobRole, category, difficulty, companyStyle, skills, count });
        const response = await getAICompletion(prompt, this.systemPrompt);
        const parsed = parseAIResponse(response);
        const questions = Array.isArray(parsed) ? parsed : [parsed];

        const savedQuestions = [];
        for (const qData of questions) {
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
            companySpecific: companyStyle,
            generatedBy: 'ai',
            difficultyScore: this._difficultyToScore(difficulty),
          });
          await q.save();
          savedQuestions.push(q);
        }
        console.log(`   ✅ Last resort AI generation succeeded with ${savedQuestions.length} questions`);
        return savedQuestions;
      } catch (lastResortError) {
        console.error(`   ❌ Last resort AI generation also failed: ${lastResortError.message}`);
        return [];
      }
    }

    return [];
  }

  _buildPrompt({ jobRole, category, difficulty, companyStyle, resumeText, skills, count }) {
    let prompt = `Generate ${count} ${difficulty} difficulty ${category} interview question(s) for a ${jobRole} position.`;

    if (companyStyle) {
      prompt += `\nStyle: ${companyStyle}-style interview questions.`;
    }
    if (skills && skills.length > 0) {
      prompt += `\nCandidate skills: ${skills.join(', ')}`;
    }
    if (resumeText) {
      prompt += `\nResume: ${resumeText.substring(0, 500)}`;
    }

    prompt += `\n\nRespond in JSON array format:
[{
  "title": "Short question title",
  "description": "Complete question text",
  "expectedKeyPoints": ["key point 1", "key point 2", "key point 3"],
  "sampleAnswer": "A comprehensive sample answer",
  "hints": ["hint 1"],
  "followUpQuestions": ["follow-up question 1"],
  "tags": ["tag1", "tag2"]
}]`;

    return prompt;
  }

  _getCategoryDistribution(category, total, simulationMode) {
    if (category !== 'Mixed') {
      return [{ category, count: total }];
    }

    const distributions = {
      Normal: { Technical: 0.4, Behavioral: 0.2, Situational: 0.2, 'Coding Logic': 0.1, HR: 0.1 },
      Stress: { Technical: 0.3, Situational: 0.3, Behavioral: 0.2, HR: 0.1, Leadership: 0.1 },
      'Rapid-Fire': { Technical: 0.5, 'Coding Logic': 0.2, Behavioral: 0.2, Situational: 0.1 },
      Panel: { Technical: 0.3, Behavioral: 0.2, Situational: 0.2, HR: 0.15, Leadership: 0.15 },
    };

    const dist = distributions[simulationMode] || distributions.Normal;
    return Object.entries(dist).map(([cat, ratio]) => ({
      category: cat,
      count: Math.max(1, Math.round(total * ratio)),
    }));
  }

  _adaptDifficulty(performance, category) {
    if (!performance) return 'Medium';
    const score = performance.technical || performance.communication || 50;
    if (score >= 80) return 'Hard';
    if (score >= 50) return 'Medium';
    return 'Easy';
  }

  _difficultyToScore(difficulty) {
    const map = { Easy: 25, Medium: 50, Hard: 75, Expert: 90 };
    return map[difficulty] || 50;
  }

  _shuffle(array) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  async _getFallbackQuestion(jobRole, category, difficulty) {
    return Question.findOne({ jobRole, category, difficulty, isActive: true });
  }
}

module.exports = QuestionGenerationAgent;
