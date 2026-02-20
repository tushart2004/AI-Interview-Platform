/**
 * Webcam Service — manages camera stream and basic emotion detection placeholders.
 * Real emotion detection uses the backend EmotionAnalysisAgent; 
 * this service captures frames and sends snapshots.
 */

class WebcamService {
  constructor() {
    this.stream = null;
    this.videoElement = null;
    this.canvas = null;
    this.ctx = null;
    this.isCapturing = false;
    this.captureInterval = null;
  }

  async startCamera(videoElement) {
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: 'user' },
        audio: false,
      });
      this.videoElement = videoElement;
      if (videoElement) {
        videoElement.srcObject = this.stream;
      }
      // Create canvas for frame capture
      this.canvas = document.createElement('canvas');
      this.canvas.width = 320;
      this.canvas.height = 240;
      this.ctx = this.canvas.getContext('2d');
      return this.stream;
    } catch (error) {
      console.error('Webcam access denied:', error);
      throw new Error('Camera access denied. Please enable camera permissions.');
    }
  }

  stopCamera() {
    if (this.stream) {
      this.stream.getTracks().forEach((track) => track.stop());
      this.stream = null;
    }
    if (this.videoElement) {
      this.videoElement.srcObject = null;
    }
    this.stopCapturing();
  }

  /**
   * Capture a single frame as base64 for emotion analysis
   */
  captureFrame() {
    if (!this.videoElement || !this.ctx) return null;
    this.ctx.drawImage(this.videoElement, 0, 0, 320, 240);
    return this.canvas.toDataURL('image/jpeg', 0.6);
  }

  /**
   * Start periodic frame capture and call the onFrame callback
   * @param {Function} onFrame - Callback receiving { frame, timestamp }
   * @param {number} intervalMs - Capture interval (default 3000ms)
   */
  startCapturing(onFrame, intervalMs = 3000) {
    this.isCapturing = true;
    this.captureInterval = setInterval(() => {
      if (!this.isCapturing) return;
      const frame = this.captureFrame();
      if (frame && onFrame) {
        onFrame({ frame, timestamp: Date.now() });
      }
    }, intervalMs);
  }

  stopCapturing() {
    this.isCapturing = false;
    if (this.captureInterval) {
      clearInterval(this.captureInterval);
      this.captureInterval = null;
    }
  }

  /**
   * Simulate emotion detection (placeholder — in production use face-api.js or backend AI).
   * Returns a mock emotion object for UI testing.
   */
  static simulateEmotion() {
    const emotions = ['neutral', 'happy', 'focused', 'confused', 'nervous'];
    const emotion = emotions[Math.floor(Math.random() * emotions.length)];
    return {
      emotion,
      confidence: Math.round(60 + Math.random() * 35),
      stress: Math.round(10 + Math.random() * 40),
      engagement: Math.round(50 + Math.random() * 45),
      eyeContact: Math.random() > 0.2,
    };
  }
}

export default new WebcamService();
