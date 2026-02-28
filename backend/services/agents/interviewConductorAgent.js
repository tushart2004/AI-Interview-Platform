/**
 * AI Interview Conductor Agent (#2)
 * The Virtual Interviewer - greets candidate, explains rules, controls flow,
 * dynamically selects questions, maintains conversational tone.
 */
const { getAICompletion } = require('../../config/ai');
const parseAIResponse = require('../../utils/parseAIResponse');

class InterviewConductorAgent {
  constructor() {
    this.systemPrompt = `You are an expert AI interviewer conducting a professional interview simulation. 
You are warm yet professional. You maintain a conversational tone while being thorough.
Your role is to guide the candidate through the interview, provide transitions between questions,
and keep the momentum going. You adapt your tone based on the simulation mode.`;
  }

  /**
   * Generate a greeting for the candidate
   */
  async greetCandidate(candidateName, jobRole, simulationMode = 'Normal') {
    const modeInstructions = {
      Normal: 'Be warm and welcoming. Put the candidate at ease.',
      Stress: 'Be direct and slightly challenging. This is a stress interview simulation.',
      'Rapid-Fire': 'Be quick and energetic. Mention that answers should be concise.',
      Panel: 'Introduce yourself as part of a panel. Mention there are multiple interviewers.',
      'Company-Specific': 'Mirror the interview culture of a top tech company.',
    };

    const prompt = `Greet the interview candidate.
Candidate Name: ${candidateName || 'Candidate'}
Position: ${jobRole}
Mode: ${simulationMode}
Instructions: ${modeInstructions[simulationMode] || modeInstructions.Normal}

Provide a brief greeting (2-3 sentences), explain the interview format briefly, and ask if they're ready.
Respond in JSON: { "greeting": "...", "rules": "..." }`;

    try {
      console.log(`🎤 AI Conductor: Generating greeting for ${simulationMode} mode`);
      const response = await getAICompletion(prompt, this.systemPrompt);
      console.log(`   ✅ Greeting generated`);
      return parseAIResponse(response);
    } catch (error) {
      console.error(`   ❌ AI greeting generation failed: ${error.message}`);
      console.log(`   🔄 Using fallback greeting...`);
      return {
        greeting: `Hello ${candidateName || 'there'}! Welcome to your ${jobRole} interview practice session. I'll be your interviewer today.`,
        rules: `I'll ask you a series of questions. Take your time to think, and answer naturally as you would in a real interview. Let's begin when you're ready!`,
      };
    }
  }

  /**
   * Generate transition/follow-up message between questions
   */
  async getNextAction({ currentScore, questionIndex, totalQuestions, isLastQuestion, simulationMode }) {
    if (isLastQuestion) {
      return {
        action: 'complete',
        message: "That was your last question. Thank you for your responses. Let me compile your feedback.",
      };
    }

    const progress = ((questionIndex / totalQuestions) * 100).toFixed(0);
    const encouragement = currentScore >= 70 ? 'positive' : currentScore >= 40 ? 'neutral' : 'encouraging';

    const toneMap = {
      positive: "Great answer! Let's move to the next question.",
      neutral: "Thank you for that response. Let's continue.",
      encouraging: "Good effort! Let's try the next one.",
    };

    const modeTransitions = {
      Normal: toneMap[encouragement],
      Stress: "Interesting. Let's see how you handle this next one.",
      'Rapid-Fire': "Next question, quickly now.",
      Panel: "Thank you. My colleague has the next question.",
      'Company-Specific': toneMap[encouragement],
    };

    return {
      action: 'next_question',
      message: modeTransitions[simulationMode] || toneMap[encouragement],
      progress: `Question ${questionIndex + 1} of ${totalQuestions} (${progress}%)`,
    };
  }

  /**
   * Generate closing message
   */
  async closeInterview(overallScore, candidateName) {
    const prompt = `The interview is complete. 
Candidate: ${candidateName || 'Candidate'}
Overall Score: ${overallScore}/100

Generate a professional closing message (2-3 sentences) that:
- Thanks the candidate
- Gives a general sense of performance (without exact scores)
- Encourages continued practice

Respond in JSON: { "closing": "...", "encouragement": "..." }`;

    try {
      const response = await getAICompletion(prompt, this.systemPrompt);
      return parseAIResponse(response);
    } catch (error) {
      return {
        closing: `Thank you for completing this interview session, ${candidateName || 'Candidate'}. I appreciate the time and effort you put into your responses.`,
        encouragement: 'Review your detailed feedback to identify areas for improvement. Consistent practice leads to great results!',
      };
    }
  }
}

module.exports = InterviewConductorAgent;
