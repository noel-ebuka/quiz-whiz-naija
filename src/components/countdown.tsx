
'use client';

import { useState, useEffect } from 'react';
import { differenceInSeconds } from 'date-fns';

export function Countdown({ to }: { to: string }) {
    const [secondsLeft, setSecondsLeft] = useState<number | null>(null);

    useEffect(() => {
        const calculateSecondsLeft = () => {
            const targetDate = new Date(to);
            const now = new Date();
            const diff = differenceInSeconds(targetDate, now);
            return diff > 0 ? diff : 0;
        };

        setSecondsLeft(calculateSecondsLeft());

        const interval = setInterval(() => {
            setSecondsLeft(calculateSecondsLeft());
        }, 1000);

        return () => clearInterval(interval);
    }, [to]);

    if (secondsLeft === null) return null;
    if (secondsLeft <= 0) return <span className="text-destructive font-semibold">Expired</span>;
    
    const days = Math.floor(secondsLeft / (3600 * 24));
    const hours = Math.floor((secondsLeft % (3600 * 24)) / 3600);
    const minutes = Math.floor((secondsLeft % 3600) / 60);
    const seconds = secondsLeft % 60;
    
    const parts: string[] = [];
    if (days > 0) parts.push(`${days}d`);
    if (hours > 0) parts.push(`${hours}h`);
    if (minutes > 0) parts.push(`${minutes}m`);
    if (seconds > 0 || parts.length === 0) parts.push(`${seconds}s`);

    return <span className="font-semibold text-primary">{parts.join(' ')}</span>;
}
