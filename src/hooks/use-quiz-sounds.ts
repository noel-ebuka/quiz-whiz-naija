
'use client';

import { useRef, useCallback, useEffect } from 'react';

export function useQuizSounds() {
  const audioContextRef = useRef<AudioContext | null>(null);
  const tickTockSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);

  const initializeAudioContext = useCallback(() => {
    if (typeof window !== 'undefined' && !audioContextRef.current) {
      try {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      } catch (e) {
        console.error("Web Audio API is not supported.", e);
      }
    }
  }, []);

  useEffect(() => {
    const events = ['click', 'keydown', 'touchstart'];
    events.forEach(event => window.addEventListener(event, initializeAudioContext, { once: true }));
    return () => {
      events.forEach(event => window.removeEventListener(event, initializeAudioContext));
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close().catch(console.error);
      }
    };
  }, [initializeAudioContext]);

  const playSound = useCallback((type: 'correct' | 'incorrect') => {
    const audioContext = audioContextRef.current;
    if (!audioContext || audioContext.state !== 'running') return;

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    if (type === 'correct') {
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(600, audioContext.currentTime);
      gain.gain.setValueAtTime(0.2, audioContext.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 0.3);
      oscillator.frequency.exponentialRampToValueAtTime(900, audioContext.currentTime + 0.1);
    } else { // incorrect
      oscillator.type = 'square';
      oscillator.frequency.setValueAtTime(200, audioContext.currentTime);
      gain.gain.setValueAtTime(0.15, audioContext.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 0.2);
      oscillator.frequency.exponentialRampToValueAtTime(100, audioContext.currentTime + 0.1);
    }

    oscillator.start();
    oscillator.stop(audioContext.currentTime + (type === 'correct' ? 0.3 : 0.2));
  }, []);

  const startTickTock = useCallback(() => {
    const audioContext = audioContextRef.current;
    if (!audioContext || audioContext.state !== 'running' || tickTockSourceRef.current) return;
    
    const tickTock = () => {
        if (!tickTockSourceRef.current) return;
        
        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();

        oscillator.type = 'triangle';
        oscillator.frequency.value = 800;
        gain.gain.setValueAtTime(0.1, audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 0.05);

        oscillator.connect(gain);
        gain.connect(audioContext.destination);
        
        oscillator.start();
        oscillator.stop(audioContext.currentTime + 0.05);
    };

    tickTockSourceRef.current = audioContext.createBufferSource(); // Dummy node to manage state
    gainNodeRef.current = audioContext.createGain(); // Store gain node
    
    // This is a simplified loop using setTimeout
    const intervalId = setInterval(tickTock, 500);
    tickTockSourceRef.current.onended = () => clearInterval(intervalId);

  }, []);

  const stopTickTock = useCallback(() => {
    if (tickTockSourceRef.current) {
        tickTockSourceRef.current.onended?.(new Event('end')); // Manually trigger onended to clear interval
        tickTockSourceRef.current.stop(0);
        tickTockSourceRef.current = null;
    }
  }, []);

  return { playSound, startTickTock, stopTickTock };
}
