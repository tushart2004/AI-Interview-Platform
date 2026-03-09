/**
 * AI Feedback Generator Agent (#12)
 * After interview: personalized feedback, improvement tips,
 * practice area recommendations, better answer examples, improvement plan.
 */
const { getAICompletion } = require('../../config/ai');
const parseAIResponse = require('../../utils/parseAIResponse');

class FeedbackGeneratorAgent {
  constructor() {
    this.systemPrompt = `You are an expert career coach and interview trainer.
You provide detailed, constructive, and actionable feedback on interview performances.
Your feedback should be encouraging yet honest, with specific examples and suggestions.
You create personalized improvement plans based on identified weaknesses.`;
  }

  /**
   * Generate a comprehensive feedback report for a completed session
   */
  async generateReport({ session, responses, user }) {
    const summary = this._buildPerformanceSummary(responses);

    const prompt = `Generate comprehensive interview feedback.

**Candidate:** ${user?.name || 'Candidate'}
**Target Role:** ${session.jobRole}
**Interview Type:** ${session.roundType}
**Simulation Mode:** ${session.simulationMode}

**Performance Summary:**
- Total Questions: ${responses.length}
- Average Score: ${summary.avgScore}/100
- Best Category: ${summary.bestCategory} (${summary.bestCategoryScore}/100)
- Weakest Category: ${summary.worstCategory} (${summary.worstCategoryScore}/100)
- Communication Score: ${summary.avgCommunication}/100
- Confidence Level: ${summary.avgConfidence}/100

**Individual Responses:**
${summary.responseSummaries.map((r, i) => 
  `Q${i + 1} [${r.category}/${r.difficulty}]: Score ${r.score}/100 - ${r.brief}`
).join('\n')}

Generate a detailed feedback report in JSON:
{
  "summary": "2-3 paragraph overall assessment",
  "strengths": ["strength1", "strength2", "strength3"],
  "weaknesses": ["weakness1", "weakness2", "weakness3"],
  "improvementTips": [
    { "area": "Area name", "tip": "Specific actionable tip", "priority": "High/Medium/Low" }
  ],
  "recommendedPracticeAreas": ["area1", "area2"],
  "betterAnswers": [
    { "questionIndex": 0, "improvement": "How to improve this answer" }
  ],
  "improvementPlan": {
    "shortTerm": ["1-week goals"],
    "mediumTerm": ["1-month goals"],
    "longTerm": ["3-month goals"],
    "resources": [
      { "title": "Resource name", "url": "URL or search term", "type": "Article/Video/Course/Book/Practice" }
    ]
  },
  "careerSuggestions": {
    "readiness": "Ready/Almost Ready/Needs Work",
    "suggestedRoles": ["role1", "role2"],
    "skillGaps": ["gap1", "gap2"]
  }
}`;

    try {
      const response = await getAICompletion(prompt, this.systemPrompt, { maxTokens: 3000 });
      const feedback = parseAIResponse(response);

      // Map betterAnswers to actual question IDs
      if (feedback.betterAnswers && responses.length > 0) {
        feedback.betterAnswers = feedback.betterAnswers.map((ba) => {
          const idx = ba.questionIndex || 0;
          const resp = responses[idx];
          return {
            questionId: resp?.questionId?._id || resp?.questionId,
            userAnswer: resp?.answerText?.substring(0, 200) || '',
            suggestedAnswer: ba.suggestedAnswer || '',
            improvement: ba.improvement || '',
          };
        }).filter((ba) => ba.questionId);
      }

      return feedback;
    } catch (error) {
      console.error('Feedback generation failed:', error.message);
      return this._getDefaultFeedback(summary);
    }
  }

  /**
   * Generate quick feedback for a single answer (during interview)
   */
  async generateQuickFeedback(question, answer, score) {
    const prompt = `Give brief (2-3 sentence) constructive feedback on this interview answer.
Question: ${question.description || question.title}
Answer: ${answer}
Score: ${score}/100

Respond in JSON: { "feedback": "...", "tip": "..." }`;

    try {
      const response = await getAICompletion(prompt, this.systemPrompt);
      return parseAIResponse(response);
    } catch (error) {
      return {
        feedback: score >= 70 ? 'Good answer with solid points.' : 'Consider being more specific and structured.',
        tip: 'Use the STAR method for behavioral questions.',
      };
    }
  }

  // --- Private methods ---

  _buildPerformanceSummary(responses) {
    const evaluated = responses.filter((r) => r.isEvaluated);

    if (evaluated.length === 0) {
      return {
        avgScore: 0,
        avgCommunication: 0,
        avgConfidence: 0,
        bestCategory: 'N/A',
        bestCategoryScore: 0,
        worstCategory: 'N/A',
        worstCategoryScore: 0,
        responseSummaries: [],
      };
    }

    const avg = (arr) => arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : 0;

    // Category scores
    const categoryScores = {};
    evaluated.forEach((r) => {
      const cat = r.questionId?.category || 'Unknown';
      if (!categoryScores[cat]) categoryScores[cat] = [];
      categoryScores[cat].push(r.score || 0);
    });

    const categoryAvgs = Object.entries(categoryScores).map(([cat, scores]) => ({
      category: cat,
      avgScore: avg(scores),
    }));
    categoryAvgs.sort((a, b) => b.avgScore - a.avgScore);

    return {
      avgScore: avg(evaluated.map((r) => r.score || 0)),
      avgCommunication: avg(evaluated.map((r) => r.communicationScores?.fluency || 0)),
      avgConfidence: avg(evaluated.map((r) => r.emotionData?.confidence || 0)),
      bestCategory: categoryAvgs[0]?.category || 'N/A',
      bestCategoryScore: categoryAvgs[0]?.avgScore || 0,
      worstCategory: categoryAvgs[categoryAvgs.length - 1]?.category || 'N/A',
      worstCategoryScore: categoryAvgs[categoryAvgs.length - 1]?.avgScore || 0,
      responseSummaries: evaluated.map((r) => ({
        category: r.questionId?.category || 'Unknown',
        difficulty: r.questionId?.difficulty || 'Medium',
        score: r.score || 0,
        brief: (r.answerText || '').substring(0, 100),
      })),
    };
  }

  _getDefaultFeedback(summary) {
    return {
      summary: `You completed the interview with an average score of ${summary.avgScore}/100. Your strongest area was ${summary.bestCategory} and you should focus on improving ${summary.worstCategory}.`,
      strengths: ['Completed the full interview', 'Attempted all questions'],
      weaknesses: ['Could improve depth of answers', 'Work on structured responses'],
      improvementTips: [
        { area: 'Preparation', tip: 'Practice with mock interviews regularly', priority: 'High' },
        { area: 'Structure', tip: 'Use STAR method for behavioral questions', priority: 'Medium' },
      ],
      recommendedPracticeAreas: [summary.worstCategory, 'Communication Skills'],
      betterAnswers: [],
      improvementPlan: {
        shortTerm: ['Practice 2 mock interviews this week'],
        mediumTerm: ['Complete 20 practice sessions this month'],
        longTerm: ['Achieve consistent 80+ scores across all categories'],
        resources: [],
      },
      careerSuggestions: {
        readiness: summary.avgScore >= 70 ? 'Almost Ready' : 'Needs Work',
        suggestedRoles: [],
        skillGaps: [],
      },
    };
  }
}

module.exports = FeedbackGeneratorAgent;
