import { useEffect, useRef, useCallback, useState } from 'react';
import { useDispatch } from 'react-redux';
import { setStream, setCurrentEmotion, setWebcamError } from '../redux/webcamSlice';
import webcamService from '../services/webcamService';

/**
 * Hook to manage webcam stream and periodic emotion snapshots.
 */
const useWebcam = ({ autoStart = false, captureInterval = 2000 } = {}) => {
  const dispatch = useDispatch();
  const videoRef = useRef(null);
  const [isActive, setIsActive] = useState(false);
  const [modelsReady, setModelsReady] = useState(false);

  const startWebcam = useCallback(async () => {
    try {
      const stream = await webcamService.startCamera(videoRef.current);
      dispatch(setStream(stream));
      setIsActive(true);

      // Load face-api models, then start real detection
      webcamService.loadModels()
        .then(() => {
          setModelsReady(true);
          console.log('✅ Face detection ready — using real emotion analysis');
        })
        .catch(() => {
          console.warn('⚠️ Face models failed to load — using simulated emotions');
        });

      // Start periodic real emotion detection
      webcamService.startCapturing((emotionData) => {
        dispatch(setCurrentEmotion(emotionData));
      }, captureInterval);

      return stream;
    } catch (err) {
      dispatch(setWebcamError(err.message));
      throw err;
    }
  }, [dispatch, captureInterval]);

  const stopWebcam = useCallback(() => {
    webcamService.stopCamera();
    dispatch(setStream(null));
    setIsActive(false);
  }, [dispatch]);

  const captureFrame = useCallback(() => {
    return webcamService.captureFrame();
  }, []);

  useEffect(() => {
    if (autoStart) {
      startWebcam();
    }
    return () => {
      webcamService.stopCamera();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { videoRef, isActive, modelsReady, startWebcam, stopWebcam, captureFrame };
};

export default useWebcam;
