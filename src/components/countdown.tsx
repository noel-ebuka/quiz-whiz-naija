
'use client';

import { useState, useEffect } from 'react';
import { differenceInSeconds, isAfter } from 'date-fns';
import { cn } from '@/lib/utils';

export function Countdown({ to, className }: { to: string, className?: string }) {
    const [timeLeft, setTimeLeft] = useState<number | null>(null);

    useEffect(() => {
        const targetDate = new Date(to);

        const updateCountdown = () => {
            const now = new Date();
            const diff = differenceInSeconds(targetDate, now);
            setTimeLeft(diff > 0 ? diff : 0);
        };

        updateCountdown(); // Initial calculation
        const intervalId = setInterval(updateCountdown, 1000);

        return () => clearInterval(intervalId);
    }, [to]);

    if (timeLeft === null) {
        // Render nothing or a placeholder on the server and initial client render
        return null; 
    }

    if (timeLeft <= 0) {
        return <span className={cn("text-destructive font-semibold", className)}>Expired</span>;
    }
    
    const days = Math.floor(timeLeft / (3600 * 24));
    const hours = Math.floor((timeLeft % (3600 * 24)) / 3600);
    const minutes = Math.floor((timeLeft % 3600) / 60);
    const seconds = timeLeft % 60;
    
    const parts: string[] = [];
    if (days > 0) parts.push(`${days}d`);
    if (hours > 0) parts.push(`${hours}h`);
    if (minutes > 0) parts.push(`${minutes}m`);
    if (seconds > 0 || parts.length === 0) parts.push(`${seconds}s`);

    return <span className={cn("font-semibold text-primary", className)}>{parts.join(' ')}</span>;
}
