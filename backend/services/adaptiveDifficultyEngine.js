/**
 * Adaptive Difficulty Engine (#8)
 * Dynamically adjusts question difficulty based on candidate performance.
 * If candidate answers well → increase difficulty.
 * If struggling → simplify questions.
 * Creates a real interview feel with dynamic question branching.
 */

class AdaptiveDifficultyEngine {
  constructor() {
    this.difficultyLevels = ['Easy', 'Medium', 'Hard', 'Expert'];
    this.scoreThresholds = {
      increaseAt: 75, // score above this → harder questions
      decreaseAt: 40, // score below this → easier questions
    };
    this.history = []; // track difficulty changes
  }

  /**
   * Determine next question difficulty based on current answer score
   */
  getNextDifficulty(currentScore, sessionDifficulty = 'Adaptive') {
    if (sessionDifficulty !== 'Adaptive') {
      return sessionDifficulty;
    }

    const currentLevel = this._getCurrentLevel();

    if (currentScore >= this.scoreThresholds.increaseAt) {
      return this._increase(currentLevel);
    } else if (currentScore <= this.scoreThresholds.decreaseAt) {
      return this._decrease(currentLevel);
    }

    return currentLevel;
  }

  /**
   * Calculate adaptive difficulty from a window of recent scores
   */
  getAdaptiveDifficulty(recentScores, windowSize = 3) {
    if (!recentScores || recentScores.length === 0) return 'Medium';

    const window = recentScores.slice(-windowSize);
    const avgScore = window.reduce((a, b) => a + b, 0) / window.length;
    const trend = this._getTrend(window);

    // Consider both average and trend
    if (avgScore >= 80 && trend >= 0) return 'Expert';
    if (avgScore >= 65 && trend >= 0) return 'Hard';
    if (avgScore >= 45) return 'Medium';
    return 'Easy';
  }

  /**
   * Get a difficulty score (1-100) for more granular difficulty matching
   */
  getDifficultyScore(recentScores) {
    if (!recentScores || recentScores.length === 0) return 50;

    const window = recentScores.slice(-5);
    const avgScore = window.reduce((a, b) => a + b, 0) / window.length;

    // Target difficulty slightly above current performance
    return Math.min(100, Math.max(1, Math.round(avgScore * 1.1)));
  }

  /**
   * Decide if question branching should occur
   * Returns the type of branching needed
   */
  getBranchingDecision(score, questionIndex, totalQuestions) {
    const progress = questionIndex / totalQuestions;

    if (score >= 90 && progress < 0.7) {
      return {
        action: 'follow_up',
        reason: 'Excellent answer - probe deeper with follow-up',
        difficultyAdjust: 'increase',
      };
    }

    if (score <= 30 && progress < 0.5) {
      return {
        action: 'simplify',
        reason: 'Struggling - provide a simpler version',
        difficultyAdjust: 'decrease',
      };
    }

    if (score >= 70 && progress > 0.5) {
      return {
        action: 'challenge',
        reason: 'Doing well in later half - add challenge',
        difficultyAdjust: 'increase',
      };
    }

    return {
      action: 'continue',
      reason: 'Normal progression',
      difficultyAdjust: 'maintain',
    };
  }

  /**
   * Record a score and return updated difficulty tracking
   */
  recordScore(score, difficulty) {
    this.history.push({ score, difficulty, timestamp: Date.now() });

    return {
      currentStreak: this._getStreak(),
      averagePerformance: this._getAveragePerformance(),
      suggestedDifficulty: this.getAdaptiveDifficulty(this.history.map((h) => h.score)),
      difficultyHistory: this.history.map((h) => h.difficulty),
    };
  }

  /**
   * Reset engine for a new session
   */
  reset() {
    this.history = [];
  }

  // --- Private methods ---

  _getCurrentLevel() {
    if (this.history.length === 0) return 'Medium';
    return this.history[this.history.length - 1].difficulty || 'Medium';
  }

  _increase(currentLevel) {
    const idx = this.difficultyLevels.indexOf(currentLevel);
    if (idx < this.difficultyLevels.length - 1) {
      return this.difficultyLevels[idx + 1];
    }
    return currentLevel;
  }

  _decrease(currentLevel) {
    const idx = this.difficultyLevels.indexOf(currentLevel);
    if (idx > 0) {
      return this.difficultyLevels[idx - 1];
    }
    return currentLevel;
  }

  _getTrend(scores) {
    if (scores.length < 2) return 0;
    const first = scores.slice(0, Math.floor(scores.length / 2));
    const second = scores.slice(Math.floor(scores.length / 2));
    const avgFirst = first.reduce((a, b) => a + b, 0) / first.length;
    const avgSecond = second.reduce((a, b) => a + b, 0) / second.length;
    return avgSecond - avgFirst;
  }

  _getStreak() {
    let streak = 0;
    for (let i = this.history.length - 1; i >= 0; i--) {
      if (this.history[i].score >= 70) streak++;
      else break;
    }
    return streak;
  }

  _getAveragePerformance() {
    if (this.history.length === 0) return 0;
    return Math.round(
      this.history.reduce((sum, h) => sum + h.score, 0) / this.history.length
    );
  }
}

module.exports = AdaptiveDifficultyEngine;
