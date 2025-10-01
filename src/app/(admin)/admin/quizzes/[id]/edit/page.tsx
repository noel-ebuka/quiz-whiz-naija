
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { notFound } from 'next/navigation';
import { allQuizzes } from '@/lib/placeholder-data';
import { QuizForm } from '../../create/quiz-form';

export default function EditQuizPage({ params }: { params: { id: string } }) {
  const quiz = allQuizzes.find((q) => q.id === params.id);

  if (!quiz) {
    notFound();
  }

  // A real app would fetch the full quiz data and pass it to the form
  const quizDataForForm = {
      ...quiz,
      entryFee: quiz.entryFee,
      prizePool: quiz.prizePool,
      participantLimitType: quiz.participantLimit === 'Unlimited' ? 'unlimited' : 'limited',
      participantLimit: quiz.participantLimit === 'Unlimited' ? undefined : quiz.participantLimit,
      questionCount: quiz.questionCount,
      entryStart: new Date(quiz.entryStart),
      entryEnd: new Date(quiz.entryEnd),
      quizStart: new Date(quiz.quizStart),
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Edit Quiz: {quiz.title}</CardTitle>
        <CardDescription>
          Modify the details of the quiz below. Changes will not be applied to live or completed quizzes.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <QuizForm defaultValues={quizDataForForm} isEditing={true} />
      </CardContent>
    </Card>
  );
}
