import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { QuizForm } from './quiz-form';

export default function CreateQuizPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Create New Quiz</CardTitle>
        <CardDescription>
          Fill out the form below to create a new quiz. You can also upload questions in bulk.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <QuizForm />
      </CardContent>
    </Card>
  );
}
