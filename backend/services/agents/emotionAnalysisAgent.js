/**
 * Emotion & Confidence Analysis Agent (#7)
 * Processes webcam emotion data: facial expressions, eye contact, confidence,
 * stress, engagement, body language evaluation.
 */

class EmotionAnalysisAgent {
  constructor() {
    // Emotion labels matched to face-api.js / TensorFlow.js output
    this.emotionLabels = ['happy', 'sad', 'angry', 'surprised', 'disgusted', 'fearful', 'neutral'];
  }

  /**
   * Analyze a batch of emotion snapshots captured during an answer
   * Each snapshot: { timestamp, emotions: { happy, sad, angry, ... }, eyeContact, headPosition }
   */
  analyzeSnapshots(snapshots) {
    if (!snapshots || snapshots.length === 0) {
      return this._getDefaultAnalysis();
    }

    // Aggregate emotions
    const emotionTotals = {};
    this.emotionLabels.forEach((e) => (emotionTotals[e] = 0));
    let eyeContactCount = 0;
    const timeline = [];

    snapshots.forEach((snap) => {
      const emotions = snap.emotions || {};
      this.emotionLabels.forEach((e) => {
        emotionTotals[e] += emotions[e] || 0;
      });
      if (snap.eyeContact) eyeContactCount++;

      // Build timeline
      timeline.push({
        timestamp: snap.timestamp,
        emotion: this._getDominant(emotions),
        confidence: this._calculateConfidence(emotions),
      });
    });

    const count = snapshots.length;

    // Average emotions
    const avgEmotions = {};
    this.emotionLabels.forEach((e) => {
      avgEmotions[e] = Math.round((emotionTotals[e] / count) * 100) / 100;
    });

    const dominantEmotion = this._getDominant(avgEmotions);
    const confidence = this._calculateConfidenceScore(avgEmotions);
    const stress = this._calculateStressScore(avgEmotions);
    const engagement = this._calculateEngagementScore(avgEmotions, eyeContactCount / count);
    const eyeContact = Math.round((eyeContactCount / count) * 100);

    return {
      dominantEmotion,
      emotions: avgEmotions,
      confidence,
      stress,
      engagement,
      eyeContact,
      nervousness: this._calculateNervousness(avgEmotions, stress),
      attentionLevel: this._calculateAttention(eyeContact, engagement),
      timeline,
      snapshotCount: count,
    };
  }

  /**
   * Analyze a single frame's emotion data
   */
  analyzeSingleFrame(frameData) {
    const emotions = frameData.emotions || {};
    return {
      dominantEmotion: this._getDominant(emotions),
      confidence: this._calculateConfidence(emotions),
      stress: this._calculateStress(emotions),
      engagement: emotions.neutral < 0.7 ? 'engaged' : 'passive',
      eyeContact: frameData.eyeContact || false,
    };
  }

  /**
   * Get confidence trend over a session
   */
  getConfidenceTrend(snapshots, windowSize = 5) {
    if (!snapshots || snapshots.length < windowSize) return [];

    const trend = [];
    for (let i = 0; i <= snapshots.length - windowSize; i++) {
      const window = snapshots.slice(i, i + windowSize);
      const avgConfidence = window.reduce((sum, s) => {
        return sum + this._calculateConfidence(s.emotions || {});
      }, 0) / windowSize;

      trend.push({
        timestamp: window[Math.floor(windowSize / 2)].timestamp,
        confidence: Math.round(avgConfidence),
      });
    }

    return trend;
  }

  // --- Private methods ---

  _getDominant(emotions) {
    let max = -1;
    let dominant = 'neutral';
    for (const [emotion, score] of Object.entries(emotions || {})) {
      if (score > max) {
        max = score;
        dominant = emotion;
      }
    }
    return dominant;
  }

  _calculateConfidence(emotions) {
    const e = emotions || {};
    // High confidence: happy, neutral with high scores. Low: fearful, sad
    const positive = (e.happy || 0) * 0.4 + (e.neutral || 0) * 0.3 + (e.surprised || 0) * 0.1;
    const negative = (e.fearful || 0) * 0.4 + (e.sad || 0) * 0.3 + (e.angry || 0) * 0.1;
    return Math.round(Math.max(0, Math.min(100, (positive - negative + 0.5) * 100)));
  }

  _calculateConfidenceScore(avgEmotions) {
    return this._calculateConfidence(avgEmotions);
  }

  _calculateStress(emotions) {
    const e = emotions || {};
    return Math.round(((e.fearful || 0) * 0.4 + (e.angry || 0) * 0.3 + (e.sad || 0) * 0.2 + (e.disgusted || 0) * 0.1) * 100);
  }

  _calculateStressScore(avgEmotions) {
    return this._calculateStress(avgEmotions);
  }

  _calculateEngagementScore(avgEmotions, eyeContactRatio) {
    const neutralPenalty = (avgEmotions.neutral || 0) > 0.8 ? -20 : 0;
    const eyeBonus = eyeContactRatio * 40;
    const emotionBonus = (1 - (avgEmotions.neutral || 0)) * 40;
    return Math.round(Math.max(0, Math.min(100, eyeBonus + emotionBonus + 20 + neutralPenalty)));
  }

  _calculateNervousness(avgEmotions, stressScore) {
    const fear = (avgEmotions.fearful || 0) * 100;
    return Math.round(Math.max(0, Math.min(100, (stressScore * 0.5 + fear * 0.5))));
  }

  _calculateAttention(eyeContactPct, engagementScore) {
    return Math.round((eyeContactPct * 0.6 + engagementScore * 0.4));
  }

  _getDefaultAnalysis() {
    return {
      dominantEmotion: 'neutral',
      emotions: { neutral: 1 },
      confidence: 50,
      stress: 0,
      engagement: 50,
      eyeContact: 50,
      nervousness: 0,
      attentionLevel: 50,
      timeline: [],
      snapshotCount: 0,
    };
  }
}

module.exports = EmotionAnalysisAgent;
