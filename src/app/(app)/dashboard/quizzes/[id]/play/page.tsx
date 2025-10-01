
'use client';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { allQuizzes, quizQuestions } from '@/lib/placeholder-data';
import { notFound, useRouter } from 'next/navigation';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Check, X, Clock, Hourglass } from 'lucide-react';
import { isAfter, differenceInSeconds } from 'date-fns';
import { useToast } from '@/hooks/use-toast';

export default function QuizPlayPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const quiz = allQuizzes.find((q) => q.id === params.id);
  const { toast } = useToast();
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(15);
  const [quizStarted, setQuizStarted] = useState(false);
  const [timeUntilStart, setTimeUntilStart] = useState(0);


  useEffect(() => {
    if (!quiz) return;
    const now = new Date();
    const quizStartTime = new Date(quiz.quizStart);

    if (isAfter(now, quizStartTime)) {
      setQuizStarted(true);
    } else {
      setTimeUntilStart(differenceInSeconds(quizStartTime, now));
      const interval = setInterval(() => {
        const secondsLeft = differenceInSeconds(quizStartTime, new Date());
        if (secondsLeft <= 0) {
          setQuizStarted(true);
          clearInterval(interval);
        } else {
          setTimeUntilStart(secondsLeft);
        }
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [quiz]);


  useEffect(() => {
    if (!quizStarted || isAnswered) return;
    if (timeLeft === 0) {
      handleNextQuestion();
      return;
    }
    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft, isAnswered, quizStarted]);

  if (!quiz) {
    notFound();
  }

  // Check for sufficient questions
  if (quizQuestions.length < quiz.questionCount) {
    return (
        <div className="flex items-center justify-center min-h-[60vh]">
            <Alert variant="destructive" className="max-w-lg">
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>This quiz needs more questions. Please contact admin.</AlertDescription>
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

  const currentQuestion = quizQuestions[currentQuestionIndex];
  const progress = ((currentQuestionIndex) / quiz.questionCount) * 100;

  const handleAnswer = (option: string) => {
    if (isAnswered) return;
    setSelectedAnswer(option);
    setIsAnswered(true);
    if (option === currentQuestion.correctAnswer) {
      setScore((prev) => prev + 1);
    }
    // Automatically move to the next question after a short delay
    setTimeout(() => {
        handleNextQuestion();
    }, 1500);
  };

  const handleNextQuestion = () => {
    setIsAnswered(false);
    setSelectedAnswer(null);
    setTimeLeft(15);
    if (currentQuestionIndex < quiz.questionCount - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    } else {
      // End of quiz
      toast({
        title: 'Quiz Completed!',
        description: `You finished with ${score} points`,
      });
      setCurrentQuestionIndex((prev) => prev + 1); // To show completion screen
    }
  };
  
  const getButtonClass = (option: string) => {
    if (!isAnswered) return 'bg-background hover:bg-accent';
    if (option === currentQuestion.correctAnswer) return 'bg-green-500 text-white';
    if (option === selectedAnswer && option !== currentQuestion.correctAnswer) return 'bg-red-500 text-white';
    return 'bg-muted';
  }

  if (currentQuestionIndex >= quiz.questionCount) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Card className="w-full max-w-lg text-center">
          <CardHeader>
            <CardTitle>Quiz Completed!</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-lg">Your final score is:</p>
            <p className="text-4xl font-bold text-primary">
              {score} / {quiz.questionCount}
            </p>
            <Button onClick={() => router.push('/dashboard')}>Back to Dashboard</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
       <div className="flex justify-between items-center text-sm text-muted-foreground">
          <span>Question {currentQuestionIndex + 1} of {quiz.questionCount}</span>
          <span>Score: {score}</span>
        </div>
        <Progress value={progress} />
        <Card className='shadow-xl'>
            <CardHeader className="text-center">
                <div className='flex items-center justify-center gap-2 text-primary font-bold text-lg'>
                    <Clock className='w-6 h-6'/>
                    <span>{timeLeft}s</span>
                </div>
            </CardHeader>
            <CardContent>
                <p className="text-2xl font-semibold text-center min-h-[8rem] flex items-center justify-center p-4">
                    {currentQuestion.questionText}
                </p>
            </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.entries(currentQuestion.options).map(([key, value]) => (
                <Button
                    key={key}
                    variant="outline"
                    className={`h-auto min-h-[4rem] whitespace-normal justify-start text-left py-4 text-base transition-all duration-300 transform hover:scale-105 ${getButtonClass(key)}`}
                    onClick={() => handleAnswer(key)}
                    disabled={isAnswered}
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
