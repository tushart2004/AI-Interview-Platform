/**
 * Webcam Service — manages camera stream and real-time emotion detection
 * using face-api.js (TinyFaceDetector + FaceExpressions).
 */
import * as faceapi from 'face-api.js';

const MODEL_URL = '/models';

class WebcamService {
  constructor() {
    this.stream = null;
    this.videoElement = null;
    this.canvas = null;
    this.ctx = null;
    this.isCapturing = false;
    this.captureInterval = null;
    this.modelsLoaded = false;
    this.modelLoadPromise = null;
    // Smoothing: keep last N detections to reduce jitter
    this._recentDetections = [];
    this._smoothingWindow = 3;
  }

  /**
   * Load face-api.js models (called once, cached)
   */
  async loadModels() {
    if (this.modelsLoaded) return;
    if (this.modelLoadPromise) return this.modelLoadPromise;

    this.modelLoadPromise = (async () => {
      try {
        console.log('🧠 Loading face detection models...');
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
          faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL),
        ]);
        this.modelsLoaded = true;
        console.log('✅ Face detection models loaded');
      } catch (error) {
        console.error('❌ Failed to load face models:', error);
        this.modelLoadPromise = null;
        throw error;
      }
    })();

    return this.modelLoadPromise;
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

      // Preload face-api models
      this.loadModels().catch(() => {});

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
    this._recentDetections = [];
    this.stopCapturing();
  }

  /**
   * Capture a single frame as base64 for backend analysis
   */
  captureFrame() {
    if (!this.videoElement || !this.ctx) return null;
    this.ctx.drawImage(this.videoElement, 0, 0, 320, 240);
    return this.canvas.toDataURL('image/jpeg', 0.6);
  }

  /**
   * Detect emotions from webcam using face-api.js
   * Returns: { emotion, confidence, stress, engagement, eyeContact, rawExpressions }
   */
  async detectEmotion() {
    if (!this.modelsLoaded || !this.videoElement) {
      return WebcamService.simulateEmotion();
    }

    try {
      const detection = await faceapi
        .detectSingleFace(this.videoElement, new faceapi.TinyFaceDetectorOptions({
          inputSize: 320,
          scoreThreshold: 0.4,
        }))
        .withFaceLandmarks()
        .withFaceExpressions();

      if (!detection) {
        // No face detected — return last known or default
        return this._lastEmotion || {
          emotion: 'neutral',
          confidence: 50,
          stress: 10,
          engagement: 30,
          eyeContact: false,
          rawExpressions: {},
        };
      }

      const expressions = detection.expressions;
      const landmarks = detection.landmarks;

      // Push into smoothing buffer
      this._recentDetections.push(expressions);
      if (this._recentDetections.length > this._smoothingWindow) {
        this._recentDetections.shift();
      }

      // Average expressions over the smoothing window
      const smoothed = this._smoothExpressions(this._recentDetections);

      // Map face-api expression names to our UI emotion labels
      const emotionMap = this._mapToUIEmotion(smoothed);
      const dominantEmotion = emotionMap.emotion;

      // Calculate eye contact from face landmarks
      const eyeContact = this._estimateEyeContact(landmarks, detection.detection.box);

      // Derive confidence, stress, engagement from expressions
      const confidence = this._calcConfidence(smoothed);
      const stress = this._calcStress(smoothed);
      const engagement = this._calcEngagement(smoothed, eyeContact);

      const result = {
        emotion: dominantEmotion,
        confidence,
        stress,
        engagement,
        eyeContact,
        rawExpressions: smoothed,
      };

      this._lastEmotion = result;
      return result;
    } catch (error) {
      console.warn('Emotion detection error:', error.message);
      return this._lastEmotion || WebcamService.simulateEmotion();
    }
  }

  /**
   * Smooth expressions across recent detections to reduce jitter
   */
  _smoothExpressions(detectionsArray) {
    const keys = ['neutral', 'happy', 'sad', 'angry', 'fearful', 'disgusted', 'surprised'];
    const smoothed = {};
    keys.forEach((k) => {
      const sum = detectionsArray.reduce((acc, d) => acc + (d[k] || 0), 0);
      smoothed[k] = sum / detectionsArray.length;
    });
    return smoothed;
  }

  /**
   * Map face-api.js 7-emotion output to UI-friendly labels
   */
  _mapToUIEmotion(expressions) {
    // Find the dominant raw expression
    let maxScore = -1;
    let dominant = 'neutral';
    for (const [key, score] of Object.entries(expressions)) {
      if (score > maxScore) {
        maxScore = score;
        dominant = key;
      }
    }

    // Map raw face-api labels → UI-friendly names
    const labelMap = {
      neutral: 'neutral',
      happy: 'happy',
      sad: 'sad',
      angry: 'nervous',     // anger often appears as nervousness in interviews
      fearful: 'nervous',
      disgusted: 'confused',
      surprised: 'surprised',
    };

    return {
      emotion: labelMap[dominant] || 'neutral',
      raw: dominant,
      score: maxScore,
    };
  }

  /**
   * Estimate eye contact based on face landmarks position in frame
   * If the face is roughly centered and facing forward, eye contact is likely
   */
  _estimateEyeContact(landmarks, box) {
    try {
      const leftEye = landmarks.getLeftEye();
      const rightEye = landmarks.getRightEye();
      const nose = landmarks.getNose();

      // Eye center positions
      const leftCenter = this._centerOf(leftEye);
      const rightCenter = this._centerOf(rightEye);
      const noseTop = nose[0]; // bridge of nose

      // Check horizontal symmetry (face facing camera)
      const eyeMidX = (leftCenter.x + rightCenter.x) / 2;
      const noseOffsetX = Math.abs(noseTop.x - eyeMidX);
      const eyeDistance = Math.abs(rightCenter.x - leftCenter.x);

      // If nose is roughly centered between eyes, person is facing camera
      const facingCamera = noseOffsetX < eyeDistance * 0.2;

      // Check if face is in the middle portion of the frame
      const faceCenterX = box.x + box.width / 2;
      const faceCenterY = box.y + box.height / 2;
      const inCenter = faceCenterX > 160 && faceCenterX < 480 && faceCenterY > 100 && faceCenterY < 380;

      return facingCamera && inCenter;
    } catch {
      return true; // default to true if landmarks are available
    }
  }

  _centerOf(points) {
    const x = points.reduce((s, p) => s + p.x, 0) / points.length;
    const y = points.reduce((s, p) => s + p.y, 0) / points.length;
    return { x, y };
  }

  /**
   * Calculate confidence score (0-100)
   * High happy/neutral → confident, high fearful/sad → low confidence
   */
  _calcConfidence(expressions) {
    const positive = (expressions.happy || 0) * 0.5 + (expressions.neutral || 0) * 0.35 + (expressions.surprised || 0) * 0.1;
    const negative = (expressions.fearful || 0) * 0.5 + (expressions.sad || 0) * 0.3 + (expressions.angry || 0) * 0.15;
    const raw = (positive - negative * 0.6 + 0.3) * 100;
    return Math.round(Math.max(0, Math.min(100, raw)));
  }

  /**
   * Calculate stress score (0-100)
   */
  _calcStress(expressions) {
    const stress = (expressions.fearful || 0) * 0.4 + (expressions.angry || 0) * 0.3 +
                   (expressions.sad || 0) * 0.2 + (expressions.disgusted || 0) * 0.1;
    return Math.round(Math.max(0, Math.min(100, stress * 100)));
  }

  /**
   * Calculate engagement score (0-100)
   */
  _calcEngagement(expressions, eyeContact) {
    const neutralPenalty = (expressions.neutral || 0) > 0.85 ? -15 : 0;
    const eyeBonus = eyeContact ? 35 : 0;
    const expressiveness = (1 - (expressions.neutral || 0)) * 40;
    const happyBonus = (expressions.happy || 0) * 20;
    return Math.round(Math.max(0, Math.min(100, eyeBonus + expressiveness + happyBonus + 20 + neutralPenalty)));
  }

  /**
   * Start periodic emotion detection and call the onFrame callback
   * @param {Function} onFrame - Callback receiving emotion data
   * @param {number} intervalMs - Detection interval (default 2000ms for smoother results)
   */
  startCapturing(onFrame, intervalMs = 2000) {
    this.isCapturing = true;
    this.captureInterval = setInterval(async () => {
      if (!this.isCapturing) return;
      try {
        const emotionData = await this.detectEmotion();
        if (emotionData && onFrame) {
          onFrame(emotionData);
        }
      } catch (err) {
        console.warn('Capture cycle error:', err.message);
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
   * Fallback: simulate emotion when face-api models aren't loaded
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

const webcamServiceInstance = new WebcamService();
export default webcamServiceInstance;
