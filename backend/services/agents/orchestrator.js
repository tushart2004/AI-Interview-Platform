/**
 * Central Orchestrator - Controls all AI agents and interview flow
 * 
 * Flow: User → Webcam + Mic → Speech-to-Text Agent → Answer Evaluation Agent
 *       → Interview Conductor Agent → Emotion Analysis Agent → Performance Scoring
 *       → Dashboard Storage (MongoDB)
 */
const InterviewConductorAgent = require('./interviewConductorAgent');
const QuestionGenerationAgent = require('./questionGenerationAgent');
const AnswerEvaluationAgent = require('./answerEvaluationAgent');
const EmotionAnalysisAgent = require('./emotionAnalysisAgent');
const SpeechAnalysisAgent = require('./speechAnalysisAgent');
const FeedbackGeneratorAgent = require('./feedbackGeneratorAgent');
const AdaptiveDifficultyEngine = require('../adaptiveDifficultyEngine');
const Session = require('../../models/Session');
const Response = require('../../models/Response');
const FeedbackReport = require('../../models/FeedbackReport');
const User = require('../../models/User');

class Orchestrator {
  constructor() {
    this.conductor = new InterviewConductorAgent();
    this.questionGenerator = new QuestionGenerationAgent();
    this.answerEvaluator = new AnswerEvaluationAgent();
    this.emotionAnalyzer = new EmotionAnalysisAgent();
    this.speechAnalyzer = new SpeechAnalysisAgent();
    this.feedbackGenerator = new FeedbackGeneratorAgent();
    this.difficultyEngine = new AdaptiveDifficultyEngine();
  }

  /**
   * Initialize a new interview session
   */
  async initializeSession(userId, config) {
    const {
      jobRole,
      roundType = 'Mixed',
      difficulty: rawDifficulty = 'Adaptive',
      simulationMode: rawSimMode = 'Normal',
      companyStyle = null,
      companyName = null,
      numQuestions,
      totalRounds,
      timePerQuestion = 180,
      maxDuration = 1800,
      webcamEnabled = true,
      rounds = null,
    } = config;

    // Normalize config values to match schema enums
    const difficulty = rawDifficulty === 'Mixed' ? 'Adaptive' : rawDifficulty;
    const simulationMode = rawSimMode.replace(/\s+/g, '-'); // 'Rapid Fire' → 'Rapid-Fire'
    const questionCount = numQuestions || totalRounds || 10;
    const company = companyStyle || companyName || null;

    console.log(`\n🎯 Interview Session Initialization`);
    console.log(`   Job Role: ${jobRole}`);
    console.log(`   Simulation Mode: ${simulationMode}`);
    console.log(`   Difficulty: ${difficulty}`);
    console.log(`   Questions: ${questionCount}`);

    // Create session
    const session = new Session({
      userId,
      title: `${jobRole} ${roundType} Interview`,
      jobRole,
      roundType,
      difficulty,
      simulationMode,
      companyStyle: company,
      timePerQuestion,
      maxDuration,
      isRecorded: webcamEnabled,
      status: 'setup',
    });

    // Generate questions based on config
    const user = await User.findById(userId);
    console.log(`\n📚 Generating questions...`);
    const questions = await this.questionGenerator.generateQuestionSet({
      jobRole,
      category: roundType,
      difficulty,
      count: questionCount,
      simulationMode,
      companyStyle: company,
      resumeText: user?.resumeText,
      skills: user?.skills,
      previousPerformance: user?.skillScores,
    });

    console.log(`   ✅ Generated/Retrieved ${questions.length} questions`);
    
    if (questions.length === 0) {
      throw new Error('Failed to generate any questions. Please check AI configuration.');
    }

    session.questions = questions.map((q) => q._id);

    // Setup multi-round if specified
    if (rounds && rounds.length > 0) {
      session.rounds = rounds.map((round, idx) => ({
        roundNumber: idx + 1,
        roundType: round.type,
        questions: [],
        responses: [],
        roundScore: 0,
        status: 'pending',
      }));
    }

    // Get greeting from conductor
    console.log(`\n🎤 Getting AI greeting...`);
    let greeting;
    try {
      const greetingData = await this.conductor.greetCandidate(user?.name, jobRole, simulationMode);
      // Extract greeting text - the conductor returns {greeting: "...", rules: "..."}
      if (typeof greetingData === 'object' && greetingData.greeting) {
        greeting = greetingData.greeting + (greetingData.rules ? ' ' + greetingData.rules : '');
      } else if (typeof greetingData === 'string') {
        greeting = greetingData;
      } else {
        greeting = `Welcome to your ${jobRole} interview! Let's begin.`;
      }
    } catch (greetErr) {
      console.error('   ❌ Greeting generation failed:', greetErr.message);
      greeting = `Welcome to your ${jobRole} interview! I'll be asking you a series of questions. Take your time and answer naturally. Let's begin!`;
    }
    console.log(`   ✅ Greeting generated`);

    session.status = 'started';
    session.startedAt = new Date();
    await session.save();

    console.log(`\n✨ Interview session created: ${session._id}\n`);

    return {
      session,
      greeting,
      firstQuestion: questions[0],
      totalQuestions: questions.length,
    };
  }

  /**
   * Process a candidate's answer through the full agent pipeline
   */
  async processAnswer(sessionId, questionId, answerData) {
    const {
      answerText,
      answerTranscript,
      audioDuration,
      emotionSnapshots = [],
      speechMetrics = null,
      codeAnswer = null,
    } = answerData;

    const session = await Session.findById(sessionId).populate('questions');
    if (!session) throw new Error('Session not found');

    const question = session.questions.find((q) => q._id.toString() === questionId);
    if (!question) throw new Error('Question not found in session');

    console.log(`\n📊 Processing Answer - Question: "${question.title}"`);

    // Step 1: Speech Analysis
    console.log(`   🔊 Analyzing speech patterns...`);
    const speechAnalysis = this.speechAnalyzer.analyze({
      transcript: answerTranscript || answerText,
      duration: audioDuration,
      rawMetrics: speechMetrics,
    });
    console.log(`      ✅ Fluency: ${speechAnalysis.fluency}%`);

    // Step 2: Answer Evaluation (AI)
    console.log(`   🤖 Running AI Answer Evaluator...`);
    const evaluation = await this.answerEvaluator.evaluate({
      question,
      answer: answerText || answerTranscript,
      codeAnswer,
    });
    console.log(`      ✅ Score: ${evaluation.overallScore}/100`);
    console.log(`      📝 Feedback: ${evaluation.feedback.substring(0, 100)}...`);

    // Step 3: Emotion Analysis
    console.log(`   😊 Analyzing emotional response...`);
    const emotionAnalysis = this.emotionAnalyzer.analyzeSnapshots(emotionSnapshots);
    console.log(`      ✅ Confidence: ${emotionAnalysis.confidence}%`);

    // Step 4: Create Response record
    const response = new Response({
      userId: session.userId,
      sessionId: session._id,
      questionId: question._id,
      answerText: answerText || answerTranscript,
      answerTranscript,
      codeAnswer,
      answerDuration: audioDuration || 0,
      score: evaluation.overallScore,
      evaluationDetails: {
        relevance: evaluation.relevance,
        clarity: evaluation.clarity,
        completeness: evaluation.completeness,
        technicalAccuracy: evaluation.technicalAccuracy,
        structuredThinking: evaluation.structuredThinking,
        depth: evaluation.depth,
      },
      communicationScores: {
        fluency: speechAnalysis.fluency,
        fillerWordCount: speechAnalysis.fillerWordCount,
        fillerWords: speechAnalysis.fillerWords,
        speechSpeed: speechAnalysis.wordsPerMinute,
        pauseCount: speechAnalysis.pauseCount,
        clarity: speechAnalysis.clarity,
      },
      emotionData: {
        dominantEmotion: emotionAnalysis.dominantEmotion,
        confidence: emotionAnalysis.confidence,
        engagement: emotionAnalysis.engagement,
        stress: emotionAnalysis.stress,
        eyeContact: emotionAnalysis.eyeContact,
        emotionTimeline: emotionAnalysis.timeline,
      },
      feedback: evaluation.feedback,
      strengths: evaluation.strengths,
      improvements: evaluation.improvements,
      betterAnswer: evaluation.betterAnswer,
      isEvaluated: true,
      evaluatedAt: new Date(),
    });

    // Handle coding results
    if (codeAnswer && question.codingMeta) {
      response.codingResults = evaluation.codingResults || {};
    }

    await response.save();

    // Step 5: Update session
    session.responses.push(response._id);
    session.currentQuestionIndex += 1;
    await session.save();

    // Step 6: Adaptive difficulty - determine next question difficulty
    const nextDifficulty = this.difficultyEngine.getNextDifficulty(
      evaluation.overallScore,
      session.difficulty
    );

    // Step 7: Conductor determines next action
    const isLastQuestion = session.currentQuestionIndex >= session.questions.length;
    const conductorResponse = await this.conductor.getNextAction({
      currentScore: evaluation.overallScore,
      questionIndex: session.currentQuestionIndex,
      totalQuestions: session.questions.length,
      isLastQuestion,
      simulationMode: session.simulationMode,
    });

    return {
      response,
      evaluation,
      speechAnalysis,
      emotionAnalysis,
      nextDifficulty,
      conductorMessage: conductorResponse.message,
      isComplete: isLastQuestion,
      nextQuestion: isLastQuestion ? null : session.questions[session.currentQuestionIndex],
    };
  }

  /**
   * Complete session and generate final feedback
   */
  async completeSession(sessionId) {
    const session = await Session.findById(sessionId)
      .populate('questions')
      .populate('responses')
      .populate('userId');

    if (!session) throw new Error('Session not found');

    // Calculate overall scores
    const responses = await Response.find({ sessionId }).populate('questionId');
    const scores = this._calculateOverallScores(responses);

    session.overallScore = scores.overall;
    session.knowledgeScore = scores.knowledge;
    session.communicationScore = scores.communication;
    session.confidenceScore = scores.confidence;
    session.technicalScore = scores.technical;

    // Aggregate emotion data
    session.emotionSummary = this._aggregateEmotionData(responses);
    session.speechSummary = this._aggregateSpeechData(responses);

    session.status = 'completed';
    session.completedAt = new Date();
    session.totalDuration = Math.round(
      (session.completedAt - session.startedAt) / 1000
    );

    // Generate comprehensive feedback report
    let feedbackReport;
    try {
      feedbackReport = await this.feedbackGenerator.generateReport({
        session,
        responses,
        user: session.userId,
      });
    } catch (feedbackErr) {
      console.error('❌ AI feedback generation failed:', feedbackErr.message);
      feedbackReport = this.feedbackGenerator._getDefaultFeedback(
        this.feedbackGenerator._buildPerformanceSummary(responses)
      );
    }

    // Save AI feedback summary back to the session document
    session.aiFeedback = {
      summary: typeof feedbackReport.summary === 'string' ? feedbackReport.summary : null,
      strengths: feedbackReport.strengths || [],
      weaknesses: feedbackReport.weaknesses || [],
      improvementTips: (feedbackReport.improvementTips || []).map(t => typeof t === 'string' ? t : t?.tip || ''),
      recommendedPracticeAreas: feedbackReport.recommendedPracticeAreas || [],
      overallVerdict: this._getVerdict(scores.overall),
    };

    await session.save();

    const report = new FeedbackReport({
      userId: session.userId._id || session.userId,
      sessionId: session._id,
      overallRating: scores.overall,
      verdict: this._getVerdict(scores.overall),
      scores: {
        knowledge: scores.knowledge,
        communication: scores.communication,
        confidence: scores.confidence,
        problemSolving: scores.problemSolving,
        technical: scores.technical,
        behavioral: scores.behavioral,
      },
      summary: feedbackReport.summary,
      strengths: feedbackReport.strengths,
      weaknesses: feedbackReport.weaknesses,
      improvementTips: feedbackReport.improvementTips,
      recommendedPracticeAreas: feedbackReport.recommendedPracticeAreas,
      betterAnswers: feedbackReport.betterAnswers,
      improvementPlan: feedbackReport.improvementPlan,
      careerSuggestions: feedbackReport.careerSuggestions,
    });

    await report.save();

    // Update user stats
    await this._updateUserStats(session.userId._id || session.userId, scores);

    // Conductor closing message
    let closingMessage;
    try {
      const closingData = await this.conductor.closeInterview(
        scores.overall,
        session.userId.name
      );
      if (typeof closingData === 'object' && closingData.closing) {
        closingMessage = closingData.closing + (closingData.encouragement ? ' ' + closingData.encouragement : '');
      } else if (typeof closingData === 'string') {
        closingMessage = closingData;
      } else {
        closingMessage = 'Thank you for completing this interview. Review your feedback for improvement tips!';
      }
    } catch (closeErr) {
      closingMessage = 'Thank you for completing this interview. Review your feedback below!';
    }

    return {
      session,
      report,
      closingMessage,
      scores,
    };
  }

  // --- Private helpers ---

  _calculateOverallScores(responses) {
    if (!responses.length) {
      return { overall: 0, knowledge: 0, communication: 0, confidence: 0, technical: 0, problemSolving: 0, behavioral: 0 };
    }

    const avg = (arr) => arr.reduce((a, b) => a + b, 0) / arr.length;

    const evalScores = responses.filter((r) => r.isEvaluated);
    const relevanceScores = evalScores.map((r) => r.evaluationDetails?.relevance || 0);
    const clarityScores = evalScores.map((r) => r.evaluationDetails?.clarity || 0);
    const completenessScores = evalScores.map((r) => r.evaluationDetails?.completeness || 0);
    const techScores = evalScores.map((r) => r.evaluationDetails?.technicalAccuracy || 0);
    const commScores = evalScores.map((r) => r.communicationScores?.fluency || 0);
    const confScores = evalScores.map((r) => r.emotionData?.confidence || 0);
    const overallScores = evalScores.map((r) => r.score || 0);

    return {
      overall: Math.round(avg(overallScores)),
      knowledge: Math.round(avg(relevanceScores)),
      communication: Math.round(avg(commScores)),
      confidence: Math.round(avg(confScores)),
      technical: Math.round(avg(techScores)),
      problemSolving: Math.round(avg(completenessScores)),
      behavioral: Math.round(avg(clarityScores)),
    };
  }

  _aggregateEmotionData(responses) {
    const data = responses.filter((r) => r.emotionData?.dominantEmotion);
    if (!data.length) return {};

    const avg = (arr) => Math.round(arr.reduce((a, b) => a + b, 0) / arr.length);

    return {
      dominantEmotion: this._mode(data.map((r) => r.emotionData.dominantEmotion)),
      confidenceLevel: avg(data.map((r) => r.emotionData?.confidence || 0)),
      engagementLevel: avg(data.map((r) => r.emotionData?.engagement || 0)),
      stressLevel: avg(data.map((r) => r.emotionData?.stress || 0)),
      eyeContactPercentage: avg(data.map((r) => r.emotionData?.eyeContact || 0)),
    };
  }

  _aggregateSpeechData(responses) {
    const data = responses.filter((r) => r.communicationScores);
    if (!data.length) return {};

    const avg = (arr) => Math.round(arr.reduce((a, b) => a + b, 0) / arr.length);
    const sum = (arr) => arr.reduce((a, b) => a + b, 0);

    return {
      averageFluency: avg(data.map((r) => r.communicationScores?.fluency || 0)),
      fillerWordCount: sum(data.map((r) => r.communicationScores?.fillerWordCount || 0)),
      averageSpeechSpeed: avg(data.map((r) => r.communicationScores?.speechSpeed || 0)),
      totalPauses: sum(data.map((r) => r.communicationScores?.pauseCount || 0)),
      totalSpeakingTime: sum(data.map((r) => r.answerDuration || 0)),
    };
  }

  _mode(arr) {
    const freq = {};
    arr.forEach((v) => (freq[v] = (freq[v] || 0) + 1));
    return Object.entries(freq).sort((a, b) => b[1] - a[1])[0]?.[0] || 'neutral';
  }

  _getVerdict(score) {
    if (score >= 85) return 'Strong Hire';
    if (score >= 70) return 'Hire';
    if (score >= 55) return 'Lean Hire';
    if (score >= 40) return 'Lean No Hire';
    return 'No Hire';
  }

  async _updateUserStats(userId, scores) {
    const user = await User.findById(userId);
    if (!user) return;

    const totalSessions = await Session.countDocuments({ userId, status: 'completed' });
    const sessions = await Session.find({ userId, status: 'completed' }).select('overallScore');
    const avgScore = sessions.length
      ? Math.round(sessions.reduce((s, sess) => s + sess.overallScore, 0) / sessions.length)
      : 0;

    user.totalInterviews = totalSessions;
    user.averageScore = avgScore;
    user.lastInterviewDate = new Date();
    user.skillScores = {
      technical: scores.technical,
      behavioral: scores.behavioral,
      communication: scores.communication,
      confidence: scores.confidence,
      problemSolving: scores.problemSolving,
    };

    // Streak
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    yesterday.setHours(0, 0, 0, 0);
    if (user.lastInterviewDate && user.lastInterviewDate >= yesterday) {
      user.currentStreak += 1;
    } else {
      user.currentStreak = 1;
    }
    if (user.currentStreak > user.longestStreak) {
      user.longestStreak = user.currentStreak;
    }

    // XP
    user.addXP(Math.round(scores.overall / 2) + 25);

    await user.save();
  }
}

module.exports = new Orchestrator();
