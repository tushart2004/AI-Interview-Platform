/**
 * Answer Evaluation Agent (#6)
 * Evaluates: Technical correctness, Relevance, Depth, Structured thinking,
 * Communication clarity. Produces Knowledge, Communication, Confidence, Overall scores.
 */
const { getAICompletion } = require('../../config/ai');
const parseAIResponse = require('../../utils/parseAIResponse');

class AnswerEvaluationAgent {
  constructor() {
    this.systemPrompt = `You are an expert interview answer evaluator.
You assess answers on multiple dimensions: technical accuracy, relevance,
completeness, structured thinking, clarity, and depth.
You provide constructive, actionable feedback with specific examples.
Be fair but honest in your evaluations.`;
  }

  /**
   * Evaluate a candidate's answer to an interview question
   */
  async evaluate({ question, answer, codeAnswer = null }) {
    if (!answer && !codeAnswer) {
      console.log(`⏭️  Answer skipped - no response provided`);
      return this._getSkippedEvaluation();
    }

    const isCodingQuestion = !!codeAnswer && question.codingMeta;

    console.log(`🤖 AI Evaluator: Analyzing ${isCodingQuestion ? 'coding' : 'verbal'} answer`);
    console.log(`   Category: ${question.category} | Difficulty: ${question.difficulty}`);

    const prompt = this._buildEvaluationPrompt(question, answer, codeAnswer, isCodingQuestion);

    try {
      console.log(`   📤 Sending evaluation request to AI...`);
      const response = await getAICompletion(prompt, this.systemPrompt);
      const evaluation = parseAIResponse(response);

      console.log(`   ✅ Evaluation complete`);
      console.log(`      Technical: ${evaluation.technicalAccuracy}/100`);
      console.log(`      Clarity: ${evaluation.clarity}/100`);
      console.log(`      Completeness: ${evaluation.completeness}/100`);

      return {
        relevance: this._clamp(evaluation.relevance || 0),
        clarity: this._clamp(evaluation.clarity || 0),
        completeness: this._clamp(evaluation.completeness || 0),
        technicalAccuracy: this._clamp(evaluation.technicalAccuracy || 0),
        structuredThinking: this._clamp(evaluation.structuredThinking || 0),
        depth: this._clamp(evaluation.depth || 0),
        overallScore: this._clamp(evaluation.overallScore || 0),
        feedback: evaluation.feedback || 'No feedback available.',
        strengths: evaluation.strengths || [],
        improvements: evaluation.improvements || [],
        betterAnswer: evaluation.betterAnswer || null,
        codingResults: isCodingQuestion ? evaluation.codingResults : null,
      };
    } catch (error) {
      console.error(`   ❌ AI evaluation failed: ${error.message}`);
      console.log(`   🔄 Using fallback evaluation...`);
      return this._getDefaultEvaluation(answer);
    }
  }

  /**
   * Batch evaluate multiple answers (for session completion)
   */
  async batchEvaluate(questionAnswerPairs) {
    const results = [];
    for (const pair of questionAnswerPairs) {
      const result = await this.evaluate(pair);
      results.push(result);
    }
    return results;
  }

  // --- Private methods ---

  _buildEvaluationPrompt(question, answer, codeAnswer, isCoding) {
    let prompt = `Evaluate this interview answer:

**Question:** ${question.description || question.title}
**Category:** ${question.category}
**Difficulty:** ${question.difficulty}
**Expected Key Points:** ${(question.expectedKeyPoints || []).join(', ')}
${question.sampleAnswer ? `**Sample Answer:** ${question.sampleAnswer}` : ''}

**Candidate's Answer:** ${answer || '(no verbal answer)'}`;

    if (isCoding) {
      prompt += `\n\n**Code Submitted:**\n\`\`\`\n${codeAnswer}\n\`\`\``;
      if (question.codingMeta?.complexityExpected) {
        prompt += `\n**Expected Complexity:** ${question.codingMeta.complexityExpected}`;
      }
    }

    prompt += `\n\nEvaluate on a 0-100 scale for each dimension. Give specific, actionable feedback.
Also suggest a better answer the candidate could have given.

Respond in JSON:
{
  "relevance": 0-100,
  "clarity": 0-100,
  "completeness": 0-100,
  "technicalAccuracy": 0-100,
  "structuredThinking": 0-100,
  "depth": 0-100,
  "overallScore": 0-100,
  "feedback": "Detailed feedback paragraph",
  "strengths": ["strength1", "strength2"],
  "improvements": ["improvement1", "improvement2"],
  "betterAnswer": "A complete better answer example"${isCoding ? `,
  "codingResults": {
    "correctness": 0-100,
    "efficiency": 0-100,
    "codeQuality": 0-100,
    "complexityAnalysis": "O(n) analysis"
  }` : ''}
}`;

    return prompt;
  }

  _getSkippedEvaluation() {
    return {
      relevance: 0,
      clarity: 0,
      completeness: 0,
      technicalAccuracy: 0,
      structuredThinking: 0,
      depth: 0,
      overallScore: 0,
      feedback: 'Question was skipped. No answer provided.',
      strengths: [],
      improvements: ['Attempt to answer every question, even partially.'],
      betterAnswer: null,
      codingResults: null,
    };
  }

  _getDefaultEvaluation(answer) {
    const length = (answer || '').split(' ').length;
    const baseScore = Math.min(50, length * 2);
    return {
      relevance: baseScore,
      clarity: baseScore,
      completeness: Math.round(baseScore * 0.8),
      technicalAccuracy: Math.round(baseScore * 0.7),
      structuredThinking: Math.round(baseScore * 0.6),
      depth: Math.round(baseScore * 0.5),
      overallScore: baseScore,
      feedback: 'Evaluation could not be performed by AI. Basic scoring applied based on answer length.',
      strengths: ['Answer was provided'],
      improvements: ['Try to be more detailed and specific'],
      betterAnswer: null,
      codingResults: null,
    };
  }

  _clamp(value, min = 0, max = 100) {
    return Math.max(min, Math.min(max, Math.round(value)));
  }
}

module.exports = AnswerEvaluationAgent;
