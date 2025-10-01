'use client';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { allQuizzes, quizQuestions } from '@/lib/placeholder-data';
import { notFound, useRouter } from 'next/navigation';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Check, X } from 'lucide-react';

export default function QuizPlayPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const quiz = allQuizzes.find((q) => q.id === params.id);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(15);

  useEffect(() => {
    if (isAnswered) return;
    if (timeLeft === 0) {
      handleNextQuestion();
      return;
    }
    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft, isAnswered]);

  if (!quiz) {
    notFound();
  }

  const currentQuestion = quizQuestions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / quiz.questionCount) * 100;

  const handleAnswer = (option: string) => {
    if (isAnswered) return;
    setSelectedAnswer(option);
    setIsAnswered(true);
    if (option === currentQuestion.correctAnswer) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNextQuestion = () => {
    setIsAnswered(false);
    setSelectedAnswer(null);
    setTimeLeft(15);
    if (currentQuestionIndex < quiz.questionCount - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    } else {
      // End of quiz
      setCurrentQuestionIndex((prev) => prev + 1); // To show completion screen
    }
  };
  
  const getButtonVariant = (option: string) => {
    if (!isAnswered) return 'outline';
    if(option === currentQuestion.correctAnswer) return 'default';
    if(option === selectedAnswer && option !== currentQuestion.correctAnswer) return 'destructive';
    return 'outline';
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
    <div className="mx-auto max-w-3xl">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center mb-4">
            <CardTitle>Question {currentQuestionIndex + 1}/{quiz.questionCount}</CardTitle>
            <div className="text-lg font-bold text-primary">{timeLeft}s</div>
          </div>
          <Progress value={progress} />
        </CardHeader>
        <CardContent className="space-y-6">
          <p className="text-xl font-semibold text-center min-h-[6rem] flex items-center justify-center">
            {currentQuestion.questionText}
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.entries(currentQuestion.options).map(([key, value]) => (
              <Button
                key={key}
                variant={getButtonVariant(key)}
                className="h-auto min-h-[4rem] whitespace-normal justify-start text-left py-3"
                onClick={() => handleAnswer(key)}
                disabled={isAnswered}
              >
                <div className='flex items-center w-full'>
                    <div className="mr-4 font-bold">{key}</div>
                    <div className='flex-1'>{value}</div>
                    {isAnswered && key === selectedAnswer && key !== currentQuestion.correctAnswer && <X className="ml-4 h-5 w-5" />}
                    {isAnswered && key === currentQuestion.correctAnswer && <Check className="ml-4 h-5 w-5" />}
                </div>
              </Button>
            ))}
          </div>
          {isAnswered && (
            <div className="flex justify-end">
              <Button onClick={handleNextQuestion}>Next Question</Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
