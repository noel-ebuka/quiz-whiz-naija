
'use client'

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { allQuizzes, mockUser } from '@/lib/placeholder-data';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Clock, Users, Trophy, Hash, HelpCircle, Calendar, ShieldCheck, Wallet } from 'lucide-react';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { format } from 'date-fns';
import { Countdown } from '@/components/countdown';
import { useToast } from '@/hooks/use-toast';

export default function QuizLobbyPage({ params }: { params: { id: string } }) {
  const quiz = allQuizzes.find((q) => q.id === params.id);
  const { toast } = useToast();

  if (!quiz) {
    notFound();
  }

  const isFull = quiz.participantLimit !== 'Unlimited' && quiz.participants >= quiz.participantLimit;
  const canJoin = quiz.status === 'REGISTRATION_OPEN' && !isFull;
  const hasSufficientBalance = mockUser.balance >= quiz.entryFee;

  const handleJoinQuiz = (e: React.MouseEvent) => {
    if (!hasSufficientBalance) {
        e.preventDefault();
        toast({
            variant: 'destructive',
            title: 'Insufficient Balance',
            description: `Insufficient balance. Please deposit ₦${(quiz.entryFee - mockUser.balance).toLocaleString()} to join this quiz.`,
        });
    } else {
        toast({
            title: 'Successfully Joined!',
            description: `Quiz starts on ${format(new Date(quiz.quizStart), 'MMM d, yyyy h:mm a')}`,
        });
    }
  }

  return (
    <div className="container mx-auto max-w-4xl">
      <Card>
        <CardHeader>
          <CardTitle className="text-3xl font-headline">{quiz.title}</CardTitle>
          <CardDescription>{quiz.description}</CardDescription>
        </CardHeader>
        <CardContent className="grid md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Quiz Details</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-2">
                    <Trophy className="h-5 w-5 text-primary" />
                    <div><span className="font-semibold">Prize Pool</span><p>₦{quiz.prizePool.toLocaleString()}</p></div>
                </div>
                <div className="flex items-center gap-2">
                    <ShieldCheck className="h-5 w-5 text-primary" />
                    <div><span className="font-semibold">Entry Fee</span><p>₦{quiz.entryFee.toLocaleString()}</p></div>
                </div>
                 <div className="flex items-center gap-2">
                    <Users className="h-5 w-5 text-primary" />
                    <div><span className="font-semibold">Participants</span><p>{quiz.participants} / {quiz.participantLimit === 'Unlimited' ? 'Unlimited' : `${quiz.participantLimit} slots filled`}</p></div>
                </div>
                 <div className="flex items-center gap-2">
                    <HelpCircle className="h-5 w-5 text-primary" />
                    <div><span className="font-semibold">Questions</span><p>{quiz.questionCount}</p></div>
                </div>
                 <div className="flex items-center gap-2">
                    <Hash className="h-5 w-5 text-primary" />
                    <div><span className="font-semibold">Category</span><p>{quiz.category}</p></div>
                </div>
                <div className="flex items-center gap-2">
                    <Wallet className="h-5 w-5 text-primary" />
                    <div><span className="font-semibold">Your Balance</span><p>₦{mockUser.balance.toLocaleString()}</p></div>
                </div>
            </div>
             <h3 className="font-semibold text-lg pt-4">Schedule</h3>
             <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-2">
                    <Calendar className="h-5 w-5 text-primary" />
                    <div>
                        <span className="font-semibold">Registration Ends</span>
                        <p>{format(new Date(quiz.entryEnd), 'MMM d, yyyy h:mm a')}</p>
                         <div className="text-xs text-muted-foreground">(in <Countdown to={quiz.entryEnd} />)</div>
                    </div>
                </div>
                 <div className="flex items-center gap-2">
                    <Clock className="h-5 w-5 text-primary" />
                     <div>
                        <span className="font-semibold">Quiz Starts</span>
                        <p>{format(new Date(quiz.quizStart), 'MMM d, yyyy h:mm a')}</p>
                         <div className="text-xs text-muted-foreground">(in <Countdown to={quiz.quizStart} />)</div>
                    </div>
                </div>
            </div>
          </div>
          <div className="flex flex-col justify-center items-center p-6 bg-muted rounded-lg space-y-4">
            {isFull && (
                <Alert variant="destructive">
                    <AlertTitle>Contest Full</AlertTitle>
                    <AlertDescription>This quiz has reached the maximum number of participants.</AlertDescription>
                </Alert>
            )}
            {quiz.status !== 'REGISTRATION_OPEN' && (
                <Alert>
                    <AlertTitle>Registration Closed</AlertTitle>
                    <AlertDescription>Registration for this quiz has ended. Check back for future quizzes!</AlertDescription>
                </Alert>
            )}

            {canJoin && (
              <>
                <h3 className="text-xl font-bold">Ready to Play?</h3>
                <Link href={`/dashboard/quizzes/${quiz.id}/play`} className="w-full" onClick={handleJoinQuiz}>
                  <Button size="lg" className="w-full" disabled={!hasSufficientBalance}>
                    Join Quiz for ₦{quiz.entryFee.toLocaleString()}
                  </Button>
                </Link>
                 {!hasSufficientBalance ? (
                    <p className="text-xs text-destructive text-center">
                        Insufficient balance. <Link href="/dashboard/wallet" className='underline'>Deposit funds</Link> to join.
                    </p>
                 ) : (
                    <p className="text-xs text-muted-foreground text-center">Your wallet balance will be checked and the fee will be deducted.</p>
                 )}
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
