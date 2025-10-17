
'use client';
import { useState, useEffect, useCallback, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { allQuizzes, quizQuestions, loadData, allUsers, userTransactions, leaderboardEntries, saveData } from '@/lib/data-manager';
import { notFound, useRouter, useParams } from 'next/navigation';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Check, X, Clock, Hourglass, Ban, RefreshCw, BarChart, Share2, Download, Copy, Loader2, Trophy, Zap } from 'lucide-react';
import { isAfter, differenceInSeconds, endOfWeek, isBefore } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { PointsCalculator } from '@/lib/scoring';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import type { Quiz, User, Question, LeaderboardEntry } from '@/lib/types';
import Link from 'next/link';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import * as React from 'react';
import * as htmlToImage from 'html-to-image';
import { Icons } from '@/components/icons';
import { cn } from '@/lib/utils';
import { useQuizSounds } from '@/hooks/use-quiz-sounds';

// Fisher-Yates shuffle algorithm
function shuffleArray<T>(array: T[]): T[] {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
}

type QuizState = {
    shuffledQuestions: Question[];
    currentQuestionIndex: number;
    score: number;
    streak: number;
    quizComplete: boolean;
    questionStartTime: string | null; // Added to track timer
    lifelineUsed: boolean;
};


export default function QuizPlayPage() {
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  
  const [quiz, setQuiz] = useState<Quiz | undefined>(undefined);
  const [user, setUser] = useState<User | null>(null);
  const [shuffledQuestions, setShuffledQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [quizStarted, setQuizStarted] = useState(false);
  const [timeUntilStart, setTimeUntilStart] = useState(0);
  const [isDisqualified, setIsDisqualified] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const [isRetaking, setIsRetaking] = useState(false);
  const [quizComplete, setQuizComplete] = useState(false);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [questionStartTime, setQuestionStartTime] = useState<string | null>(null);
  const [lifelineUsed, setLifelineUsed] = useState(false);
  const [fiftyFiftyOptions, setFiftyFiftyOptions] = useState<string[]>([]);
  const { playSound, startTickTock, stopTickTock } = useQuizSounds();

  const getLocalStorageKey = useCallback(() => {
    if (!user || !quiz) return null;
    return `quizState-${user.id}-${quiz.id}`;
  }, [user, quiz]);

  const pointsCalculator = useMemo(() => new PointsCalculator(), []);
  
  const shuffleAndInitializeQuiz = useCallback((originalQuestions: Question[]) => {
    const shuffledQuestionOrder = shuffleArray(originalQuestions);

    const questionsWithOptionsShuffled = shuffledQuestionOrder.map(q => {
      if (!q.options || !q.correctAnswer) return q;
      const originalCorrectValue = q.options[q.correctAnswer];
      const optionEntries = Object.entries(q.options);
      const shuffledOptionEntries = shuffleArray(optionEntries);
      
      const newOptions: { [key: string]: string } = {};
      let newCorrectAnswer = '';
      const optionKeys = ['A', 'B', 'C', 'D'];

      shuffledOptionEntries.forEach(([, value], index) => {
        const newKey = optionKeys[index];
        newOptions[newKey] = value;
        if (value === originalCorrectValue) {
          newCorrectAnswer = newKey;
        }
      });

      return {
        ...q,
        options: newOptions,
        correctAnswer: newCorrectAnswer,
      };
    });
    
    return questionsWithOptionsShuffled as Question[];
  }, []);

  const handleLifelineReset = useCallback(() => {
    if (!user) return;

    const now = new Date();
    const resetsOn = user.lifelines?.fiftyFifty?.resetsOn ? new Date(user.lifelines.fiftyFifty.resetsOn) : now;

    if (!user.lifelines || isAfter(now, resetsOn)) {
      const userIndex = allUsers.findIndex(u => u.id === user.id);
      if (userIndex > -1) {
        allUsers[userIndex].lifelines = {
          fiftyFifty: {
            count: 5,
            resetsOn: endOfWeek(now, { weekStartsOn: 1 }).toISOString(),
          }
        };
        setUser(allUsers[userIndex]);
        saveData();
      }
    }
  }, [user]);

  useEffect(() => {
    loadData();
    setIsClient(true);
    
    const userId = localStorage.getItem('loggedInUserId');
    const quizId = params?.id as string;
    
    if (userId) {
        const currentUser = allUsers.find(u => u.id === userId) || null;
        setUser(currentUser);
        handleLifelineReset();
    }
    if (quizId) {
      const currentQuiz = allQuizzes.find((q) => q.id === quizId);
      if (currentQuiz) {
          setQuiz(currentQuiz);
          const entriesForQuiz = leaderboardEntries
            .filter(entry => entry.quizId === quizId)
            .sort((a, b) => b.score - a.score);
          setLeaderboard(entriesForQuiz);
      }
    }
  }, [params, handleLifelineReset]);

  useEffect(() => {
    const key = getLocalStorageKey();
    if (!key || !quiz || shuffledQuestions.length > 0) return;

    const savedStateJSON = localStorage.getItem(key);
    if (savedStateJSON) {
        const savedState: QuizState = JSON.parse(savedStateJSON);
        setShuffledQuestions(savedState.shuffledQuestions);
        setCurrentQuestionIndex(savedState.currentQuestionIndex);
        setScore(savedState.score);
        setStreak(savedState.streak);
        setQuizComplete(savedState.quizComplete);
        setQuestionStartTime(savedState.questionStartTime);
        setLifelineUsed(savedState.lifelineUsed);

        if (savedState.questionStartTime && !savedState.quizComplete) {
            const elapsed = differenceInSeconds(new Date(), new Date(savedState.questionStartTime));
            const remaining = quiz.timePerQuestion - elapsed;
            setTimeLeft(remaining > 0 ? remaining : 0);
        } else if (!savedState.quizComplete) {
            setTimeLeft(quiz.timePerQuestion);
        }
    } else {
        const originalQuestions = quizQuestions.filter(q => q.quizId === quiz.id);
        if (originalQuestions.length > 0) {
            const freshShuffledQuestions = shuffleAndInitializeQuiz(originalQuestions);
            setShuffledQuestions(freshShuffledQuestions);
            setTimeLeft(quiz.timePerQuestion);
            if (!questionStartTime) {
               setQuestionStartTime(new Date().toISOString());
            }
        }
    }
  }, [user, quiz, getLocalStorageKey, shuffleAndInitializeQuiz, questionStartTime, shuffledQuestions.length]);

  const saveQuizState = useCallback(() => {
    const key = getLocalStorageKey();
    if (!key || !shuffledQuestions || shuffledQuestions.length === 0) return;
    const stateToSave: QuizState = {
        shuffledQuestions,
        currentQuestionIndex,
        score,
        streak,
        quizComplete,
        questionStartTime,
        lifelineUsed,
    };
    localStorage.setItem(key, JSON.stringify(stateToSave));
  }, [getLocalStorageKey, shuffledQuestions, currentQuestionIndex, score, streak, quizComplete, questionStartTime, lifelineUsed]);

  useEffect(() => {
    if (quizStarted && !quizComplete) {
      saveQuizState();
    }
  }, [shuffledQuestions, currentQuestionIndex, score, streak, quizComplete, questionStartTime, lifelineUsed, saveQuizState, quizStarted]);


  const completeQuiz = useCallback((finalScore: number) => {
    if (!user || !quiz) return;

    const existingEntryIndex = leaderboardEntries.findIndex(e => e.userId === user.id && e.quizId === quiz.id);

    if (existingEntryIndex > -1) {
        if (finalScore > leaderboardEntries[existingEntryIndex].score) {
            const scoreDifference = finalScore - leaderboardEntries[existingEntryIndex].score;
            const userIndex = allUsers.findIndex(u => u.id === user.id);
            if (userIndex > -1) {
                allUsers[userIndex].totalScore = (allUsers[userIndex].totalScore || 0) + scoreDifference;
            }
            leaderboardEntries[existingEntryIndex].score = finalScore;
        }
        leaderboardEntries[existingEntryIndex].completedAt = new Date().toISOString();
    } else {
        leaderboardEntries.push({
            quizId: quiz.id,
            userId: user.id,
            username: user.username,
            score: finalScore,
            completedAt: new Date().toISOString()
        });
        const userIndex = allUsers.findIndex(u => u.id === user.id);
        if (userIndex > -1) {
            allUsers[userIndex].totalScore = (allUsers[userIndex].totalScore || 0) + finalScore;
        }
    }

    saveData();
    
    const entriesForQuiz = leaderboardEntries
      .filter(entry => entry.quizId === quiz.id)
      .sort((a, b) => b.score - a.score);
    setLeaderboard(entriesForQuiz);
    
    setQuizComplete(true);
    setQuestionStartTime(null);

    const key = getLocalStorageKey();
    if (key) {
        localStorage.removeItem(key);
    }

    toast({
        title: 'Quiz Completed!',
        description: `You finished with a score of ${finalScore.toFixed(2)} points`,
    });
  }, [user, quiz, toast, getLocalStorageKey]);

  const goToNextQuestion = useCallback(() => {
    setIsAnswered(false);
    setSelectedAnswer(null);
    setFiftyFiftyOptions([]);
    
    if (quiz && currentQuestionIndex < quiz.questionCount - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
      setTimeLeft(quiz.timePerQuestion);
      setQuestionStartTime(new Date().toISOString());
    } else {
      completeQuiz(score);
    }
  }, [currentQuestionIndex, quiz, score, completeQuiz]);


  const handleNextQuestion = useCallback(() => {
    if (isAnswered) return;
    playSound('incorrect');
    setStreak(0);
    goToNextQuestion();
    
  }, [isAnswered, goToNextQuestion, playSound]);


  useEffect(() => {
    if (!quiz || !isClient) return;
    const now = new Date();
    const quizStartTime = new Date(quiz.quizStart);

    if (isAfter(now, quizStartTime)) {
      if (!quizStarted) {
        setQuizStarted(true);
        if (!questionStartTime && !quizComplete) {
            setQuestionStartTime(new Date().toISOString());
        }
      }
    } else {
      const secondsToStart = differenceInSeconds(quizStartTime, now);
      if (secondsToStart > 0) {
        setTimeUntilStart(secondsToStart);
        const interval = setInterval(() => {
          const secondsLeft = differenceInSeconds(quizStartTime, new Date());
          if (secondsLeft <= 0) {
            setQuizStarted(true);
            if (!questionStartTime && !quizComplete) {
                setQuestionStartTime(new Date().toISOString());
            }
            clearInterval(interval);
          } else {
            setTimeUntilStart(secondsLeft);
          }
        }, 1000);
        return () => clearInterval(interval);
      } else {
        setQuizStarted(true);
        if (!questionStartTime && !quizComplete) {
            setQuestionStartTime(new Date().toISOString());
        }
      }
    }
  }, [quiz, isClient, quizStarted, questionStartTime, quizComplete]);


  useEffect(() => {
    if (!quizStarted || isAnswered || isDisqualified || quizComplete) {
        stopTickTock();
        return;
    };
    if (timeLeft <= 5 && timeLeft > 0) {
        startTickTock();
    }
    if (timeLeft <= 0) {
      handleNextQuestion();
      return;
    }
    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);
    return () => {
        clearInterval(timer);
        stopTickTock();
    };
  }, [timeLeft, isAnswered, quizStarted, handleNextQuestion, isDisqualified, quizComplete, startTickTock, stopTickTock]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && quizStarted && quiz && currentQuestionIndex < quiz.questionCount && !isDisqualified) {
        setIsDisqualified(true);
        toast({
          variant: 'destructive',
          title: 'Quiz Disqualification',
          description: 'You have been disqualified for switching tabs during the quiz.',
        });
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [quizStarted, currentQuestionIndex, quiz, toast, isDisqualified]);

  const resetQuiz = () => {
    if(!quiz) throw new Error("Quiz not found, cannot reset.");
    const originalQuestions = quizQuestions.filter(q => q.quizId === quiz.id);
    if(originalQuestions.length < quiz.questionCount) {
        throw new Error("Not enough questions to start the quiz.");
    }
    
    const newShuffled = shuffleAndInitializeQuiz(originalQuestions);
    const newTimestamp = new Date().toISOString();

    const key = getLocalStorageKey();
    if (key) {
        const stateToSave: QuizState = {
            shuffledQuestions: newShuffled,
            currentQuestionIndex: 0,
            score: 0,
            streak: 0,
            quizComplete: false,
            questionStartTime: newTimestamp,
            lifelineUsed: false,
        };
        localStorage.setItem(key, JSON.stringify(stateToSave));
    }
    setShuffledQuestions(newShuffled);
    setCurrentQuestionIndex(0);
    setScore(0);
    setStreak(0);
    setSelectedAnswer(null);
    setIsAnswered(false);
    setQuizComplete(false);
    setTimeLeft(quiz.timePerQuestion);
    setQuestionStartTime(newTimestamp);
    setLifelineUsed(false);
    setFiftyFiftyOptions([]);
  }

  const handleRetakeQuiz = () => {
    if (!user || !quiz || isRetaking) return;
    const retakeFee = quiz.retakeFee || (quiz.entryFee * 2);

    if (user.balance < retakeFee) {
      toast({
        variant: 'destructive',
        title: 'Insufficient Balance',
        description: `You need ₦${retakeFee.toLocaleString()} to retake this quiz. Your balance is ₦${user.balance.toLocaleString()}.`,
      });
      return;
    }

    setIsRetaking(true);
    
    setTimeout(() => {
        const userIndex = allUsers.findIndex(u => u.id === user.id);
        if (userIndex === -1) {
            toast({ variant: 'destructive', title: 'Error', description: 'Could not find your user account.' });
            setIsRetaking(false);
            return;
        }

        allUsers[userIndex].balance -= retakeFee;
        setUser({...allUsers[userIndex]});

        userTransactions.unshift({
            id: `tx-retake-${Date.now()}`,
            userId: user.id,
            quizId: quiz.id,
            amount: -retakeFee,
            type: 'Retake Fee',
            status: 'COMPLETED',
            createdAt: new Date().toISOString(),
            username: user.username,
        });

        saveData();
        
        toast({ title: 'Retake Started!', description: `₦${retakeFee.toLocaleString()} has been deducted. Good luck!` });
        
        try {
            resetQuiz();
        } catch (error: any) {
            console.error("Failed to reset quiz, refunding user.", error);
            
            allUsers[userIndex].balance += retakeFee;
            setUser({...allUsers[userIndex]});
            
             userTransactions.unshift({
                id: `tx-refund-retake-${Date.now()}`,
                userId: user.id,
                quizId: quiz.id,
                amount: retakeFee,
                type: 'Deposit',
                status: 'COMPLETED',
                createdAt: new Date().toISOString(),
                username: user.username,
                description: `Refund for failed retake of "${quiz.title}"`
            });
            
            saveData();
            
            toast({
                variant: 'destructive',
                title: 'Retake Failed',
                description: `Could not start the quiz. Your fee of ₦${retakeFee.toLocaleString()} has been refunded.`,
                duration: 10000,
            });
            setQuizComplete(true);
        } finally {
            setIsRetaking(false);
        }
    }, 1000);
  }
  
  const handleUseFiftyFifty = () => {
    if (!user || lifelineUsed || (user.lifelines?.fiftyFifty?.count ?? 0) <= 0) return;

    const userIndex = allUsers.findIndex(u => u.id === user.id);
    if(userIndex > -1) {
      allUsers[userIndex].lifelines!.fiftyFifty.count--;
      setUser(allUsers[userIndex]);
      setLifelineUsed(true);
      saveData();

      const currentQ = shuffledQuestions[currentQuestionIndex];
      const incorrectOptions = Object.keys(currentQ.options).filter(o => o !== currentQ.correctAnswer);
      const shuffledIncorrect = shuffleArray(incorrectOptions);
      setFiftyFiftyOptions(shuffledIncorrect.slice(0, 2));

      toast({title: '50/50 Lifeline Used!', description: 'Two incorrect answers have been removed.'});
    }
  };

  if (!isClient || !quiz) {
     return <div className="flex justify-center items-center h-full"><LoadingSpinner /></div>;
  }
  
  if (shuffledQuestions.length === 0 && quiz.questionCount > 0 && !quizComplete) {
    return (
        <div className="flex items-center justify-center min-h-[60vh]">
            <Card className="w-full max-w-lg text-center">
                <CardHeader>
                    <CardTitle>Loading Quiz...</CardTitle>
                </CardHeader>
                <CardContent>
                    <LoadingSpinner />
                    <p className="text-muted-foreground mt-4">Preparing your questions...</p>
                </CardContent>
            </Card>
        </div>
    );
  }
  
  if (shuffledQuestions.length < quiz.questionCount && !quizComplete) {
    return (
        <div className="flex items-center justify-center min-h-[60vh]">
            <Alert variant="destructive" className="max-w-lg">
                <AlertTitle>Error: Insufficient Questions</AlertTitle>
                <AlertDescription>This quiz needs more questions before it can be played. Please contact an administrator.</AlertDescription>
                 <Button onClick={() => router.push('/dashboard')} className="mt-4">Back to Dashboard</Button>
            </Alert>
        </div>
    )
  }
  
  if (!quizStarted) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Card className="w-full max-w-lg text-center p-8">
          <CardHeader>
            <CardTitle className='flex justify-center'>
                 <Hourglass className='w-12 h-12 text-primary animate-spin' />
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="text-2xl font-bold">Quiz starting soon!</p>
            <p className="text-muted-foreground">The quiz will begin in</p>
             <p className="text-4xl font-bold text-primary">
              {Math.floor(timeUntilStart / 60)}m {timeUntilStart % 60}s
            </p>
            <p className="text-sm text-muted-foreground pt-4">Get ready to test your knowledge.</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const currentQuestion = shuffledQuestions[currentQuestionIndex];
  const progress = ((currentQuestionIndex) / quiz.questionCount) * 100;

  const handleAnswer = (option: string) => {
    if (isAnswered) return;
    setIsAnswered(true);
    setSelectedAnswer(option);
    
    const isCorrect = option === currentQuestion.correctAnswer;
    const timeTaken = (quiz.timePerQuestion - timeLeft) * 1000;
    
    const scoreResult = pointsCalculator.calculateQuestionScore({
        isCorrect,
        timeTaken,
        totalTime: quiz.timePerQuestion * 1000,
        difficulty: 'MEDIUM',
        streakCount: streak
    });
    
    let updatedScore = score;
    if (isCorrect) {
        playSound('correct');
        updatedScore = score + scoreResult.points;
        setScore(updatedScore);
        setStreak((prev) => prev + 1);
    } else {
        playSound('incorrect');
        setStreak(0);
    }

    setTimeout(() => {
        goToNextQuestion();
    }, 1500);
  };

  
  const getButtonClass = (option: string) => {
    if (!isAnswered) return 'bg-background hover:bg-accent';
    const isCorrect = option === currentQuestion.correctAnswer;
    const isSelected = option === selectedAnswer;

    if (isCorrect) return 'bg-green-500 text-white animate-pulse';
    if (isSelected && !isCorrect) return 'bg-red-500 text-white animate-shake';
    
    return 'bg-muted';
  }

  if (isDisqualified) {
     return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Card className="w-full max-w-lg text-center">
          <CardHeader>
            <CardTitle className="flex justify-center items-center gap-2 text-destructive">
              <Ban className="w-12 h-12" />
              Disqualified
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-lg">You switched tabs during the quiz and have been disqualified.</p>
            <p className="text-muted-foreground">Please maintain focus on the quiz window to ensure fair play.</p>
            <Button onClick={() => router.push('/dashboard')}>Back to Dashboard</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (quizComplete) {
    const userRank = leaderboard.findIndex(e => e.userId === user?.id) + 1;
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Card className="w-full max-w-lg text-center">
          <CardHeader>
            <CardTitle>Quiz Completed!</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-lg">Your final score is:</p>
            <p className="text-4xl font-bold text-primary">
              {score.toFixed(2)} / {pointsCalculator.calculateMaxScore(quiz.questionCount).toFixed(2)}
            </p>
            <div className="flex flex-wrap gap-2 justify-center">
                <Button onClick={() => router.push('/dashboard')}>Back to Dashboard</Button>
                <Link href={`/dashboard/quizzes/${quiz.id}/leaderboard`}>
                    <Button variant='outline'><BarChart className="mr-2 h-4 w-4" /> View Leaderboard</Button>
                </Link>
                <ShareScoreDialog 
                    user={user!} 
                    quiz={quiz} 
                    score={score} 
                    maxScore={pointsCalculator.calculateMaxScore(quiz.questionCount)}
                    rank={userRank > 0 ? userRank : undefined}
                />
                <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <Button variant="secondary" disabled={isRetaking}>
                            {isRetaking ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-2 h-4 w-4" />}
                            Retake Quiz (₦{(quiz.retakeFee || quiz.entryFee * 2).toLocaleString()})
                        </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Confirm Quiz Retake</AlertDialogTitle>
                            <AlertDialogDescription>
                                Are you sure you want to retake this quiz? A fee of ₦{(quiz.retakeFee || quiz.entryFee * 2).toLocaleString()} will be deducted from your wallet. This action cannot be undone.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={handleRetakeQuiz}>
                                Confirm Retake
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>

            </div>
          </CardContent>
        </Card>
      </div>
    );
  }
  
  if (!currentQuestion) {
      return (
         <div className="flex items-center justify-center min-h-[60vh]">
            <Card className="w-full max-w-lg text-center">
              <CardHeader>
                <CardTitle>Loading Question...</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                 <LoadingSpinner />
              </CardContent>
            </Card>
        </div>
      )
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
       <div className="flex justify-between items-center text-sm text-muted-foreground">
          <span>Question {currentQuestionIndex + 1} of {quiz.questionCount}</span>
          <div className='flex items-center gap-4'>
             <span>Streak: {streak}x</span>
             <span>Score: {score.toFixed(2)}</span>
          </div>
        </div>
        <Progress value={progress} />
        <Card className='shadow-xl'>
            <CardHeader className="flex flex-row items-center justify-between">
                <Button variant="outline" size="icon" className='invisible'>
                    <Zap className="h-5 w-5" />
                </Button>
                <div className='flex items-center justify-center gap-2 text-primary font-bold text-lg'>
                    <Clock className='w-6 h-6'/>
                    <span>{timeLeft}s</span>
                </div>
                <Button variant="outline" size="icon" 
                    onClick={handleUseFiftyFifty} 
                    disabled={isAnswered || lifelineUsed || (user?.lifelines?.fiftyFifty?.count ?? 0) <= 0}
                    className="relative"
                >
                    <Zap className="h-5 w-5" />
                    <span className="absolute -top-1 -right-2 bg-primary text-primary-foreground text-xs rounded-full h-5 w-5 flex items-center justify-center">
                        {user?.lifelines?.fiftyFifty?.count ?? 0}
                    </span>
                </Button>
            </CardHeader>
            <CardContent>
                <p className="text-2xl font-semibold text-center min-h-[8rem] flex items-center justify-center p-4">
                    {currentQuestion.questionText}
                </p>
            </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {currentQuestion.options && Object.entries(currentQuestion.options).map(([key, value]) => (
                <Button
                    key={key}
                    variant="outline"
                    className={cn(
                        `h-auto min-h-[4rem] whitespace-normal justify-start text-left py-4 text-base transition-all duration-300 transform hover:scale-105`,
                         getButtonClass(key)
                    )}
                    onClick={() => handleAnswer(key)}
                    disabled={isAnswered || fiftyFiftyOptions.includes(key)}
                >
                    <div className='flex items-center w-full'>
                        <div className="mr-4 font-bold text-lg">{key}</div>
                        <div className='flex-1'>{value}</div>
                        {isAnswered && key === selectedAnswer && key !== currentQuestion.correctAnswer && <X className="ml-4 h-6 w-6" />}
                        {isAnswered && key === currentQuestion.correctAnswer && <Check className="ml-4 h-6 w-6" />}
                    </div>
                </Button>
            ))}
        </div>
    </div>
  );
}

type ShareScoreDialogProps = {
    user: User;
    quiz: Quiz;
    score: number;
    maxScore: number;
    rank?: number;
}

function ShareScoreDialog({ user, quiz, score, maxScore, rank }: ShareScoreDialogProps) {
    const { toast } = useToast();
    const cardRef = React.useRef<HTMLDivElement>(null);
    const [isDownloading, setIsDownloading] = useState(false);

    const handleDownloadImage = React.useCallback(() => {
        if (!cardRef.current) {
            return;
        }
        setIsDownloading(true);
        htmlToImage.toPng(cardRef.current, { cacheBust: true, pixelRatio: 2 })
            .then((dataUrl) => {
                const link = document.createElement('a');
                link.download = `quizwhiz-result-${user.username}.png`;
                link.href = dataUrl;
                link.click();
                toast({ title: "Image downloaded!", description: "Your shareable score card has been saved." });
            })
            .catch((err) => {
                console.error('oops, something went wrong!', err);
                toast({ variant: 'destructive', title: 'Download Failed', description: 'Could not generate the image. Please try again.' });
            })
            .finally(() => {
                setIsDownloading(false);
            });
    }, [cardRef, user.username, toast]);

    const enticingPhrases = [
        "Think you can beat my score?",
        "I crushed it! Your turn?",
        "Top of the leaderboard looks good on me.",
        "Easy money! Come get some.",
        "Just won big. You're next!"
    ];
    const phrase = enticingPhrases[Math.floor(Math.random() * enticingPhrases.length)];
    
    const getRankSuffix = (rank: number) => {
        if (rank > 3 && rank < 21) return 'th';
        switch (rank % 10) {
            case 1: return 'st';
            case 2: return 'nd';
            case 3: return 'rd';
            default: return 'th';
        }
    }
    const rankText = rank ? `${rank}${getRankSuffix(rank)}` : 'N/A';

    return (
        <>
        <div className="fixed -left-[9999px] top-0">
            <ShareCard 
                ref={cardRef}
                username={user.username}
                quizTitle={quiz.title}
                score={score}
                maxScore={maxScore}
                prizePool={quiz.prizePool}
                phrase={phrase}
                rank={rankText}
            />
        </div>

        <Dialog>
            <DialogTrigger asChild>
                <Button variant="outline"><Share2 className="mr-2 h-4 w-4" /> Share Score</Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>Share Your Achievement</DialogTitle>
                    <DialogDescription>
                        Download a custom image to share your awesome score with your friends!
                    </DialogDescription>
                </DialogHeader>
                <div className="py-4">
                    <div className="p-4 border rounded-lg bg-card text-card-foreground">
                        <h3 className="font-bold text-lg">{user.username}</h3>
                        <p>Scored {score.toFixed(0)}/{maxScore.toFixed(0)} in "{quiz.title}"</p>
                    </div>
                </div>
                 <Button className="w-full" onClick={handleDownloadImage} disabled={isDownloading}>
                    {isDownloading ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Download className="mr-2 h-4 w-4" />}
                    Download Image
                </Button>
            </DialogContent>
        </Dialog>
        </>
    )
}

interface ShareCardProps {
    username: string;
    quizTitle: string;
    score: number;
    maxScore: number;
    prizePool: number;
    phrase: string;
    rank: string;
}

const ShareCard = React.forwardRef<HTMLDivElement, ShareCardProps>(
  ({ username, quizTitle, score, maxScore, prizePool, phrase, rank }, ref) => {
    return (
      <div 
        ref={ref} 
        className="w-[450px] h-[450px] bg-gradient-to-br from-primary to-green-700 text-white p-6 flex flex-col font-sans relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-full" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`}}></div>


        <div className="flex items-center gap-3 z-10">
            <Icons.logo className="h-8 w-8" />
            <h1 className="text-xl font-bold tracking-wider">QuizWhiz Naija</h1>
        </div>
        
        <div className="flex-grow flex flex-col items-center justify-center text-center space-y-2 z-10 -mt-4">
            <p className="text-base text-white/80">I just conquered the</p>
            <h2 className="text-4xl font-extrabold leading-tight text-yellow-300 drop-shadow-md" style={{fontFamily: 'var(--font-headline)'}}>{quizTitle}</h2>
             <div className="my-4 p-4 rounded-lg bg-black/20 backdrop-blur-sm shadow-lg w-full max-w-xs">
                <p className="text-sm text-white/70 uppercase tracking-widest">My Score</p>
                <p className="text-6xl font-black text-yellow-300 drop-shadow-lg">
                    {score.toFixed(0)}<span className="text-2xl font-bold text-white/80">/{maxScore.toFixed(0)}</span>
                </p>
            </div>
            <p className="text-base font-semibold italic text-white/90">"{phrase}"</p>
        </div>

        <div className="flex justify-between items-end z-10">
            <div className="text-center bg-black/20 p-2 rounded-md min-w-[100px]">
                <p className="text-xs uppercase tracking-widest text-white/70">Player</p>
                <p className="text-lg font-bold text-yellow-300 truncate">{username}</p>
            </div>
             <div className="text-center bg-black/20 p-2 rounded-md min-w-[100px]">
                <p className="text-xs uppercase tracking-widest text-white/70">Prize Pool</p>
                <p className="text-lg font-bold text-yellow-300 flex items-center justify-center gap-1"><Trophy className="h-4 w-4" />₦{prizePool.toLocaleString()}</p>
            </div>
             <div className="text-center bg-black/20 p-2 rounded-md min-w-[100px]">
                <p className="text-xs uppercase tracking-widest text-white/70">Rank</p>
                <p className="text-lg font-bold text-yellow-300">{rank}</p>
            </div>
        </div>
      </div>
    );
  }
);
ShareCard.displayName = 'ShareCard';
    
