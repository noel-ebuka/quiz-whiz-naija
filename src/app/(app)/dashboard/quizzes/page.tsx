import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { allQuizzes } from '@/lib/placeholder-data';
import { ArrowRight, Users } from 'lucide-react';
import Link from 'next/link';

export default function QuizzesPage() {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {allQuizzes.map((quiz) => (
        <Card key={quiz.id} className="flex flex-col">
          <CardHeader>
            <CardTitle>{quiz.title}</CardTitle>
            <CardDescription className="line-clamp-2">{quiz.description}</CardDescription>
          </CardHeader>
          <CardContent className="flex-grow">
            <div className="text-sm text-muted-foreground space-y-2">
              <p>
                <strong>Category:</strong> {quiz.category}
              </p>
              <p>
                <strong>Prize Pool:</strong>{' '}
                <span className="font-semibold text-primary">₦{quiz.prizePool.toLocaleString()}</span>
              </p>
              <p>
                <strong>Entry Fee:</strong> ₦{quiz.entryFee.toLocaleString()}
              </p>
              <div className="flex items-center">
                <Users className="h-4 w-4 mr-2" />
                <span>
                  {quiz.participants} / {quiz.participantLimit}
                </span>
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <Link href={`/dashboard/quizzes/${quiz.id}`} className="w-full">
              <Button
                className="w-full"
                disabled={quiz.status !== 'REGISTRATION_OPEN'}
              >
                {quiz.status === 'REGISTRATION_OPEN' ? 'View Details' : quiz.status.replace('_', ' ')}
                {quiz.status === 'REGISTRATION_OPEN' && <ArrowRight className="ml-2 h-4 w-4" />}
              </Button>
            </Link>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}
