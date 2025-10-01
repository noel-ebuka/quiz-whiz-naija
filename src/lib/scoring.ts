

export class PointsCalculator {
    private settings: {
        BASE_POINTS: number;
        MAX_SPEED_BONUS: number;
        MAX_TIME_PENALTY: number;
        SAFE_TIME_THRESHOLD: number;
        DIFFICULTY_MULTIPLIER: { [key: string]: number };
    };

    constructor() {
        this.settings = {
            BASE_POINTS: 100,
            MAX_SPEED_BONUS: 50,
            MAX_TIME_PENALTY: 30,
            SAFE_TIME_THRESHOLD: 0.7, // 70% of total time
            DIFFICULTY_MULTIPLIER: {
                EASY: 1.0,
                MEDIUM: 1.5, 
                HARD: 2.0,
                EXPERT: 2.5
            }
        };
    }

    calculateQuestionScore({
        isCorrect,
        timeTaken, // in milliseconds
        totalTime, // in milliseconds  
        difficulty = 'MEDIUM',
        streakCount = 0
    }: {
        isCorrect: boolean;
        timeTaken: number;
        totalTime: number;
        difficulty?: 'EASY' | 'MEDIUM' | 'HARD' | 'EXPERT';
        streakCount?: number;
    }) {
        // Validation
        if (!isCorrect) {
            return { points: 0, breakdown: { base: 0, bonus: 0, penalty: 0, streak: 0 } };
        }

        if (timeTaken < 1000) { // Minimum 1 second to prevent cheating
            timeTaken = 1000;
        }
        if (timeTaken > totalTime) {
            timeTaken = totalTime;
        }

        const breakdown: { [key: string]: number } = {};
        
        // Base Points
        breakdown.base = this.settings.BASE_POINTS * this.settings.DIFFICULTY_MULTIPLIER[difficulty];
        
        // Speed Bonus (exponential decay)
        const timeLeftRatio = (totalTime - timeTaken) / totalTime;
        breakdown.bonus = this.settings.MAX_SPEED_BONUS * Math.pow(timeLeftRatio, 2);
        
        // Time Penalty (only if answered slowly)
        if (timeTaken > totalTime * this.settings.SAFE_TIME_THRESHOLD) {
            const overtime = timeTaken - (totalTime * this.settings.SAFE_TIME_THRESHOLD);
            const maxOvertime = totalTime * (1 - this.settings.SAFE_TIME_THRESHOLD);
            breakdown.penalty = this.settings.MAX_TIME_PENALTY * (overtime / maxOvertime);
        } else {
            breakdown.penalty = 0;
        }
        
        // Streak Bonus
        breakdown.streak = streakCount >= 5 ? breakdown.base * 0.1 : 0;
        
        // Total Calculation
        const totalPoints = breakdown.base + breakdown.bonus - breakdown.penalty + breakdown.streak;
        
        const roundedPoints = Math.max(0, Math.round(totalPoints * 100) / 100);

        return {
            points: roundedPoints,
            breakdown: {
                base: Math.round(breakdown.base * 100) / 100,
                bonus: Math.round(breakdown.bonus * 100) / 100, 
                penalty: Math.round(breakdown.penalty * 100) / 100,
                streak: Math.round(breakdown.streak * 100) / 100
            }
        };
    }

    calculateMaxScore(questionCount: number, difficulty: 'EASY' | 'MEDIUM' | 'HARD' | 'EXPERT' = 'MEDIUM') {
        const basePoints = this.settings.BASE_POINTS * this.settings.DIFFICULTY_MULTIPLIER[difficulty];
        const speedBonus = this.settings.MAX_SPEED_BONUS; // Theoretical max
        // Assuming a high streak for max score calculation
        const streakBonus = basePoints * 0.1;
        
        // Max score is base + bonus (assuming no penalty and max streak)
        const maxScorePerQuestion = basePoints + speedBonus + streakBonus;
        return Math.round(maxScorePerQuestion * questionCount * 100) / 100;
    }
}
