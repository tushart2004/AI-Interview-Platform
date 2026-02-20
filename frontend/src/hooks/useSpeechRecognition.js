import { useState, useCallback, useEffect, useRef } from 'react';
import speechService from '../services/speechService';

/**
 * Hook for speech recognition with real-time transcript updates.
 */
const useSpeechRecognition = () => {
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isSupported] = useState(speechService.isSupported());
  const isListeningRef = useRef(false);

  const startListening = useCallback(() => {
    if (!isSupported) return false;
    speechService.reset();
    setTranscript('');
    setInterimTranscript('');

    const started = speechService.start(
      ({ transcript: t, interimTranscript: it }) => {
        setTranscript(t);
        setInterimTranscript(it);
      },
      (finalTranscript) => {
        setTranscript(finalTranscript);
        if (!isListeningRef.current) {
          setIsListening(false);
        }
      }
    );

    if (started) {
      setIsListening(true);
      isListeningRef.current = true;
    }
    return started;
  }, [isSupported]);

  const stopListening = useCallback(() => {
    isListeningRef.current = false;
    const finalTranscript = speechService.stop();
    setIsListening(false);
    setTranscript(finalTranscript);
    setInterimTranscript('');
    return finalTranscript;
  }, []);

  const resetTranscript = useCallback(() => {
    speechService.reset();
    setTranscript('');
    setInterimTranscript('');
  }, []);

  useEffect(() => {
    return () => {
      speechService.stop();
    };
  }, []);

  return {
    transcript,
    interimTranscript,
    isListening,
    isSupported,
    startListening,
    stopListening,
    resetTranscript,
  };
};

export default useSpeechRecognition;
