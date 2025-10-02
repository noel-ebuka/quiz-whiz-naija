
'use client';

import { useState, useEffect, useRef } from 'react';
import { userNotifications, loadData } from '@/lib/data-manager';

export function useNotificationSound() {
  const [unreadCount, setUnreadCount] = useState(0);
  const audioContextRef = useRef<AudioContext | null>(null);

  // Function to initialize AudioContext safely on user interaction
  const initializeAudioContext = () => {
    if (!audioContextRef.current) {
        try {
            audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        } catch (e) {
            console.error("Web Audio API is not supported in this browser.", e);
        }
    }
  };


  useEffect(() => {
    // Attempt to initialize on component mount (might be blocked by browser policy)
    initializeAudioContext();
    // Also add event listeners to initialize on first user interaction
    const events = ['click', 'keydown', 'touchstart'];
    events.forEach(event => window.addEventListener(event, initializeAudioContext, { once: true }));

    loadData();
    const userId = localStorage.getItem('loggedInUserId');
    const initialUnread = userNotifications.filter(n => n.userId === userId && !n.read).length;
    setUnreadCount(initialUnread);

    // Poll for changes in notifications
    const interval = setInterval(() => {
        loadData();
        const userId = localStorage.getItem('loggedInUserId');
        const currentUnread = userNotifications.filter(n => n.userId === userId && !n.read).length;
        setUnreadCount(currentUnread);
    }, 2000); // Check every 2 seconds

    return () => {
        clearInterval(interval);
        events.forEach(event => window.removeEventListener(event, initializeAudioContext));
        audioContextRef.current?.close().catch(console.error);
    };
  }, []);

  const playSound = () => {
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
  };

  return { unreadCount, setUnreadCount, playSound };
}
