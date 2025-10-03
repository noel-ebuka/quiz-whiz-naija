

'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { notFound, useParams } from 'next/navigation';
import { allQuizzes, loadData } from '@/lib/data-manager';
import { QuizForm } from '../../create/quiz-form';
import type { Quiz } from '@/lib/types';
import { LoadingSpinner } from '@/components/ui/loading-spinner';

export default function EditQuizPage() {
  const params = useParams();
  const [quiz, setQuiz] = useState<Quiz | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
    const quizId = params.id as string;
    if (quizId) {
      const foundQuiz = allQuizzes.find((q) => q.id === quizId);
      setQuiz(foundQuiz);
    }
    setIsLoading(false);
  }, [params]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-full">
        <LoadingSpinner />
      </div>
    );
  }

  if (!quiz) {
    notFound();
  }

  // Prepare defaultValues only when quiz data is available
  const quizDataForForm = quiz ? {
      ...quiz,
      entryFee: quiz.entryFee,
      prizePool: quiz.prizePool,
      participantLimitType: quiz.participantLimit === 'Unlimited' ? 'unlimited' : 'limited',
      participantLimit: quiz.participantLimit === 'Unlimited' ? 0 : quiz.participantLimit,
      questionCount: quiz.questionCount,
      entryStart: new Date(quiz.entryStart),
      entryEnd: new Date(quiz.entryEnd),
      quizStart: new Date(quiz.quizStart),
  } : undefined;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Edit Quiz: {quiz.title}</CardTitle>
        <CardDescription>
          Modify the details of the quiz below. Changes will not be applied to live or completed quizzes.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {quizDataForForm ? (
            <QuizForm defaultValues={quizDataForForm as any} isEditing={true} />
        ) : (
             <div className="flex justify-center items-center h-full">
                <LoadingSpinner />
            </div>
        )}
      </CardContent>
    </Card>
  );
}
