
'use client';

import { useState, useEffect, useRef, useCallback } from 'react';

export function useNotificationSound() {
  const audioContextRef = useRef<AudioContext | null>(null);

  const initializeAudioContext = useCallback(() => {
    if (typeof window !== 'undefined' && !audioContextRef.current) {
        try {
            audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        } catch (e) {
            console.error("Web Audio API is not supported in this browser.", e);
        }
    }
  }, []);

  useEffect(() => {
    initializeAudioContext();
    const events = ['click', 'keydown', 'touchstart'];
    events.forEach(event => window.addEventListener(event, initializeAudioContext, { once: true }));

    return () => {
        events.forEach(event => window.removeEventListener(event, initializeAudioContext));
        if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
          audioContextRef.current.close().catch(console.error);
        }
    };
  }, [initializeAudioContext]);

  const playSound = useCallback(() => {
    const audioContext = audioContextRef.current;
    if (!audioContext || audioContext.state !== 'running') return;

    try {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(600, audioContext.currentTime); // High pitch
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime); // Volume

        gainNode.gain.exponentialRampToValueAtTime(0.00001, audioContext.currentTime + 0.2); // Fade out quickly
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.2);
    } catch (e) {
        console.error("Could not play notification sound.", e);
    }
  }, []);

  return { playSound };
}
