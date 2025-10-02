

'use client'

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { allQuizzes, allUsers, userTransactions, userNotifications, saveData, loadData } from '@/lib/data-manager';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Clock, Users, Trophy, Hash, HelpCircle, Calendar, ShieldCheck, Wallet, Loader2, BarChart } from 'lucide-react';
import { notFound, useParams } from 'next/navigation';
import Link from 'next/link';
import { format, subMinutes, isAfter } from 'date-fns';
import { Countdown } from '@/components/countdown';
import { useToast } from '@/hooks/use-toast';
import type { User } from '@/lib/types';
import { LoadingSpinner } from '@/components/ui/loading-spinner';

export default function QuizLobbyPage() {
  const params = useParams();
  const [quiz, setQuiz] = useState<typeof allQuizzes[0] | undefined>(undefined);
  const { toast } = useToast();
  const [isJoining, setIsJoining] = useState(false);
  const [hasJoined, setHasJoined] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isClient, setIsClient] = useState(false);
  const [isQuizTime, setIsQuizTime] = useState(false);

  useEffect(() => {
    setIsClient(true);
    loadData();
    const userId = localStorage.getItem('loggedInUserId');
    const quizId = params.id as string;

    if (userId && quizId) {
      const currentUser = allUsers.find(u => u.id === userId);
      setUser(currentUser || null);
      const alreadyJoined = userTransactions.some(t => t.userId === userId && t.quizId === quizId && t.type === 'Entry Fee');
      setHasJoined(alreadyJoined);
      
      const currentQuiz = allQuizzes.find((q) => q.id === quizId)
      setQuiz(currentQuiz);

      if (currentQuiz) {
          setIsQuizTime(isAfter(new Date(), new Date(currentQuiz.quizStart)));
      }
    }
  }, [params]);

  useEffect(() => {
    if(!quiz) return;

    const timer = setInterval(() => {
        const now = new Date();
        const quizStartTime = new Date(quiz.quizStart);
        if (isAfter(now, quizStartTime)) {
            setIsQuizTime(true);
            clearInterval(timer);
        }
    }, 1000);

    return () => clearInterval(timer);
  }, [quiz]);

  if (!isClient || !quiz) {
    return <div className="flex justify-center items-center h-full"><LoadingSpinner /></div>;
  }
  
  if (!user) {
    return <div className="flex justify-center items-center h-full"><LoadingSpinner /></div>
  }

  const isFull = quiz.participantLimit !== 'Unlimited' && quiz.participants >= quiz.participantLimit;
  const canJoin = quiz.status === 'REGISTRATION_OPEN' && !isFull && !hasJoined;
  const hasSufficientBalance = user.balance >= quiz.entryFee;

  const handleJoinQuiz = (e: React.MouseEvent) => {
    e.preventDefault();
    if (isJoining || hasJoined) return;

    if (!hasSufficientBalance) {
        toast({
            variant: 'destructive',
            title: 'Insufficient Balance',
            description: `Insufficient balance. Please deposit ₦${(quiz.entryFee - user.balance).toLocaleString()} to join this quiz.`,
        });
        return;
    }
    
    setIsJoining(true);
    
    setTimeout(() => {
      // Deduct balance
      const userIndex = allUsers.findIndex(u => u.id === user.id);
      if (userIndex > -1) {
        allUsers[userIndex].balance -= quiz.entryFee;
        setUser({...allUsers[userIndex]});
      }
      
      // Create transaction record
      userTransactions.unshift({
        id: `tx-join-${Date.now()}`,
        userId: user.id,
        quizId: quiz.id,
        amount: -quiz.entryFee,
        type: 'Entry Fee',
        status: 'COMPLETED',
        createdAt: new Date().toISOString(),
        username: user.username,
      });

      // Increment participant count
      const quizIndex = allQuizzes.findIndex(q => q.id === quiz.id);
      if(quizIndex > -1) {
          allQuizzes[quizIndex].participants++;
          setQuiz({...allQuizzes[quizIndex]});
      }
      
      // Add notifications
      const now = new Date();
      const quizStartTime = new Date(quiz.quizStart);
      
      userNotifications.unshift({
          id: `notif-joined-${quiz.id}-${user.id}`,
          userId: user.id,
          title: `Successfully joined "${quiz.title}"!`,
          message: `You're all set. The quiz starts on ${format(quizStartTime, 'MMM d, h:mm a')}.`,
          read: false,
          createdAt: now.toISOString(),
      });
      userNotifications.unshift({
          id: `notif-reminder-${quiz.id}-${user.id}`,
          userId: user.id,
          title: `"${quiz.title}" starts in 10 minutes!`,
          message: `Get ready! The quiz is about to begin.`,
          read: false,
          createdAt: subMinutes(quizStartTime, 10).toISOString(),
      });
       userNotifications.unshift({
          id: `notif-started-${quiz.id}-${user.id}`,
          userId: user.id,
          title: `"${quiz.title}" is starting now!`,
          message: `The quiz is live. Head to the play area to compete. Good luck!`,
          read: false,
          createdAt: quizStartTime.toISOString(),
      });

      saveData();
      setHasJoined(true);
      setIsJoining(false);

      toast({
          title: 'Successfully Joined!',
          description: `Quiz starts on ${format(new Date(quiz.quizStart), 'MMM d, yyyy h:mm a')}`,
      });
    }, 1000);
  }

  return (
    <div className="container mx-auto max-w-4xl space-y-6">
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
                    <div><span className="font-semibold">Participants</span><p>{quiz.participants} / {quiz.participantLimit === 'Unlimited' ? 'Unlimited' : `${quiz.participantLimit} slots`}</p></div>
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
                    <div><span className="font-semibold">Your Balance</span><p>₦{user.balance.toLocaleString()}</p></div>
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
                        <p>{format(new Date(quiz.quizStart), 'MMM d, yyyy h-mm a')}</p>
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
            {quiz.status !== 'REGISTRATION_OPEN' && !hasJoined && !isQuizTime &&(
                <Alert>
                    <AlertTitle>Registration Closed</AlertTitle>
                    <AlertDescription>Registration for this quiz has ended. Check back for future quizzes!</AlertDescription>
                </Alert>
            )}
            
            {hasJoined && !isQuizTime && (
                <Alert variant="default" className="border-green-500 bg-green-50 text-green-800 text-center">
                    <AlertTitle>✓ Successfully Joined!</AlertTitle>
                    <AlertDescription>
                       You are registered for this quiz.
                    </AlertDescription>
                </Alert>
            )}

            {canJoin && (
              <>
                <h3 className="text-xl font-bold">Ready to Play?</h3>
                <Button size="lg" className="w-full" disabled={!hasSufficientBalance || isJoining} onClick={handleJoinQuiz}>
                    {isJoining && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {isJoining ? 'Joining...' : `Join Quiz for ₦${quiz.entryFee.toLocaleString()}`}
                </Button>
                {!hasSufficientBalance && (
                    <p className="text-xs text-destructive text-center">
                        Insufficient balance. <Link href="/dashboard/wallet" className='underline'>Deposit funds</Link> to join.
                    </p>
                )}
              </>
            )}

            {hasJoined && isQuizTime && (
                <Link href={`/dashboard/quizzes/${quiz.id}/play`} className="w-full">
                    <Button size="lg" className="w-full animate-pulse">Start Quiz!</Button>
                </Link>
            )}

             {hasJoined && !isQuizTime && (
                <Button size="lg" className="w-full" disabled>
                    <Clock className="mr-2 h-4 w-4" />
                    Quiz starts in <Countdown to={quiz.quizStart} />
                </Button>
            )}

          </div>
        </CardContent>
      </Card>
      <div className="text-center">
        <Link href={`/dashboard/quizzes/${quiz.id}/leaderboard`}>
            <Button variant="outline">
                <BarChart className="mr-2 h-4 w-4" />
                View Leaderboard
            </Button>
        </Link>
      </div>
    </div>
  );
}

    