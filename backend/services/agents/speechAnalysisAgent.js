/**
 * Speech Analysis Agent (#5)
 * Analyzes: Fluency, Filler words (uh, um, like, you know), Speech speed,
 * Pauses, Clarity. Real-time transcription analysis.
 */

class SpeechAnalysisAgent {
  constructor() {
    this.fillerPatterns = [
      'uh', 'um', 'uhm', 'umm', 'like', 'you know', 'basically',
      'actually', 'literally', 'so basically', 'kind of', 'sort of',
      'i mean', 'right', 'yeah', 'well', 'okay so', 'hmm',
    ];
  }

  /**
   * Analyze a speech transcript
   */
  analyze({ transcript, duration, rawMetrics = null }) {
    if (!transcript || transcript.trim().length === 0) {
      return this._getDefaultAnalysis();
    }

    const words = this._tokenize(transcript);
    const wordCount = words.length;
    const durationSeconds = duration || 60;

    // Words per minute
    const wordsPerMinute = Math.round((wordCount / durationSeconds) * 60);

    // Filler word detection
    const fillerAnalysis = this._detectFillers(transcript);

    // Pause detection (from raw metrics or estimated)
    const pauseCount = rawMetrics?.pauseCount || this._estimatePauses(transcript, durationSeconds);

    // Sentence analysis
    const sentences = this._getSentences(transcript);
    const avgSentenceLength = sentences.length > 0
      ? Math.round(wordCount / sentences.length)
      : wordCount;

    // Fluency score
    const fluency = this._calculateFluency({
      wordsPerMinute,
      fillerRatio: fillerAnalysis.ratio,
      pauseCount,
      avgSentenceLength,
      wordCount,
    });

    // Clarity score
    const clarity = this._calculateClarity({
      avgSentenceLength,
      vocabulary: this._vocabularyDiversity(words),
      fillerRatio: fillerAnalysis.ratio,
    });

    return {
      wordCount,
      wordsPerMinute,
      fluency,
      clarity,
      fillerWordCount: fillerAnalysis.count,
      fillerWords: fillerAnalysis.found,
      fillerRatio: fillerAnalysis.ratio,
      pauseCount,
      averageSentenceLength: avgSentenceLength,
      sentenceCount: sentences.length,
      vocabularyDiversity: this._vocabularyDiversity(words),
      speechSpeedRating: this._rateSpeechSpeed(wordsPerMinute),
      duration: durationSeconds,
    };
  }

  /**
   * Real-time analysis of partial transcript (for live feedback)
   */
  analyzeLive(partialTranscript, elapsedSeconds) {
    const words = this._tokenize(partialTranscript);
    const wpm = elapsedSeconds > 0 ? Math.round((words.length / elapsedSeconds) * 60) : 0;
    const fillers = this._detectFillers(partialTranscript);

    return {
      currentWPM: wpm,
      speedStatus: this._rateSpeechSpeed(wpm),
      fillerCount: fillers.count,
      recentFillers: fillers.found.slice(-3),
    };
  }

  // --- Private methods ---

  _tokenize(text) {
    return text.toLowerCase().split(/\s+/).filter((w) => w.length > 0);
  }

  _getSentences(text) {
    return text.split(/[.!?]+/).filter((s) => s.trim().length > 0);
  }

  _detectFillers(text) {
    const lower = text.toLowerCase();
    const found = [];
    let count = 0;

    for (const filler of this.fillerPatterns) {
      const regex = new RegExp(`\\b${filler}\\b`, 'gi');
      const matches = lower.match(regex);
      if (matches) {
        count += matches.length;
        found.push(...matches.map(() => filler));
      }
    }

    const totalWords = this._tokenize(text).length;
    const ratio = totalWords > 0 ? Math.round((count / totalWords) * 100) / 100 : 0;

    return { count, found: [...new Set(found)], ratio };
  }

  _estimatePauses(transcript, duration) {
    // Estimate based on word gaps vs speaking rate
    const words = this._tokenize(transcript).length;
    const expectedTime = (words / 140) * 60; // 140 WPM normal rate
    const extraTime = Math.max(0, duration - expectedTime);
    return Math.round(extraTime / 3); // ~3 seconds per pause
  }

  _vocabularyDiversity(words) {
    if (words.length === 0) return 0;
    const unique = new Set(words).size;
    return Math.round((unique / words.length) * 100);
  }

  _calculateFluency({ wordsPerMinute, fillerRatio, pauseCount, avgSentenceLength, wordCount }) {
    let score = 70; // base score

    // WPM scoring (ideal: 120-160)
    if (wordsPerMinute >= 120 && wordsPerMinute <= 160) score += 15;
    else if (wordsPerMinute >= 100 && wordsPerMinute <= 180) score += 8;
    else score -= 10;

    // Filler penalty
    score -= Math.round(fillerRatio * 100);

    // Pause penalty (mild)
    score -= Math.min(15, pauseCount * 2);

    // Sentence structure bonus
    if (avgSentenceLength >= 10 && avgSentenceLength <= 25) score += 10;

    // Length bonus
    if (wordCount >= 50) score += 5;

    return Math.max(0, Math.min(100, score));
  }

  _calculateClarity({ avgSentenceLength, vocabulary, fillerRatio }) {
    let score = 65;

    // Sentence length (ideal: 12-20 words)
    if (avgSentenceLength >= 12 && avgSentenceLength <= 20) score += 15;
    else if (avgSentenceLength >= 8 && avgSentenceLength <= 30) score += 8;
    else score -= 10;

    // Vocabulary diversity
    score += Math.round(vocabulary * 0.2);

    // Filler penalty
    score -= Math.round(fillerRatio * 80);

    return Math.max(0, Math.min(100, score));
  }

  _rateSpeechSpeed(wpm) {
    if (wpm < 80) return 'Too Slow';
    if (wpm < 120) return 'Slightly Slow';
    if (wpm <= 160) return 'Optimal';
    if (wpm <= 200) return 'Slightly Fast';
    return 'Too Fast';
  }

  _getDefaultAnalysis() {
    return {
      wordCount: 0,
      wordsPerMinute: 0,
      fluency: 0,
      clarity: 0,
      fillerWordCount: 0,
      fillerWords: [],
      fillerRatio: 0,
      pauseCount: 0,
      averageSentenceLength: 0,
      sentenceCount: 0,
      vocabularyDiversity: 0,
      speechSpeedRating: 'No Speech',
      duration: 0,
    };
  }
}

module.exports = SpeechAnalysisAgent;
