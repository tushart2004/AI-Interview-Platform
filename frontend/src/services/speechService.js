/**
 * Speech Recognition Service — wraps the Web Speech API
 * for real-time speech-to-text during interviews.
 */

class SpeechService {
  constructor() {
    this.recognition = null;
    this.isListening = false;
    this.transcript = '';
    this.interimTranscript = '';
    this.onResultCallback = null;
    this.onEndCallback = null;
    this.supported = 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window;
  }

  /**
   * Initialize speech recognition
   * @param {Object} options
   * @param {string} options.language - Language code (default: 'en-US')
   * @param {boolean} options.continuous - Continuous listening (default: true)
   * @param {boolean} options.interimResults - Show interim results (default: true)
   */
  init(options = {}) {
    if (!this.supported) {
      console.warn('Speech Recognition not supported in this browser');
      return false;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    this.recognition = new SpeechRecognition();
    this.recognition.lang = options.language || 'en-US';
    this.recognition.continuous = options.continuous ?? true;
    this.recognition.interimResults = options.interimResults ?? true;

    this.recognition.onresult = (event) => {
      let interim = '';
      let final = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          final += result[0].transcript + ' ';
        } else {
          interim += result[0].transcript;
        }
      }

      if (final) {
        this.transcript += final;
      }
      this.interimTranscript = interim;

      if (this.onResultCallback) {
        this.onResultCallback({
          transcript: this.transcript.trim(),
          interimTranscript: this.interimTranscript,
          isFinal: !!final,
        });
      }
    };

    this.recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      if (event.error === 'no-speech' && this.isListening) {
        // Restart on no-speech timeout
        this.recognition.start();
      }
    };

    this.recognition.onend = () => {
      // Auto-restart if still supposed to be listening
      if (this.isListening) {
        try {
          this.recognition.start();
        } catch (e) {
          // Already started
        }
      }
      if (this.onEndCallback) {
        this.onEndCallback(this.transcript.trim());
      }
    };

    return true;
  }

  /**
   * Start listening
   * @param {Function} onResult - Called with { transcript, interimTranscript, isFinal }
   * @param {Function} onEnd - Called when recognition stops
   */
  start(onResult, onEnd) {
    if (!this.recognition) {
      if (!this.init()) return false;
    }

    this.transcript = '';
    this.interimTranscript = '';
    this.onResultCallback = onResult;
    this.onEndCallback = onEnd;
    this.isListening = true;

    try {
      this.recognition.start();
      return true;
    } catch (err) {
      console.error('Failed to start speech recognition:', err);
      return false;
    }
  }

  /**
   * Stop listening
   * @returns {string} Final transcript
   */
  stop() {
    this.isListening = false;
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch (e) {
        // Not started
      }
    }
    return this.transcript.trim();
  }

  /**
   * Reset transcript
   */
  reset() {
    this.transcript = '';
    this.interimTranscript = '';
  }

  /**
   * Get current transcript
   */
  getTranscript() {
    return this.transcript.trim();
  }

  /**
   * Check if the browser supports speech recognition
   */
  isSupported() {
    return this.supported;
  }
}

const speechServiceInstance = new SpeechService();
export default speechServiceInstance;
