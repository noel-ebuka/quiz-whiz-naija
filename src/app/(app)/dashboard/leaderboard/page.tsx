
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { allUsers, allQuizzes, loadData } from '@/lib/data-manager';
import type { User, Quiz } from '@/lib/types';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { Trophy, ArrowRight, Users as UsersIcon, CheckCircle, Clock, XCircle, BarChart2 } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import Link from 'next/link';
import { Progress } from '@/components/ui/progress';

export default function GlobalLeaderboardPage() {
  const [leaderboard, setLeaderboard] = useState<User[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
    const sortedUsers = allUsers
      .filter(u => !u.isAdmin)
      .sort((a, b) => (b.totalScore || 0) - (a.totalScore || 0));
    setLeaderboard(sortedUsers);
    setQuizzes(allQuizzes.filter(q => q.status !== 'DRAFT'));
    setIsLoading(false);
  }, []);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-full">
        <LoadingSpinner />
      </div>
    );
  }
  
  const getTrophyColor = (rank: number) => {
    switch (rank) {
      case 1: return 'text-yellow-500';
      case 2: return 'text-gray-400';
      case 3: return 'text-amber-700';
      default: return 'text-muted-foreground';
    }
  }

  const statusInfo: { [key: string]: { icon: React.ReactNode; text: string; className: string; } } = {
    REGISTRATION_OPEN: {
        icon: <CheckCircle className="h-4 w-4" />,
        text: 'Join Now',
        className: 'bg-green-100 text-green-700',
    },
    REGISTRATION_CLOSED: {
        icon: <XCircle className="h-4 w-4" />,
        text: 'Registration Closed',
        className: 'bg-yellow-100 text-yellow-700',
    },
    LIVE: {
        icon: <Clock className="h-4 w-4" />,
        text: 'Live Now',
        className: 'bg-blue-100 text-blue-700 animate-pulse',
    },
    COMPLETED: {
        icon: <BarChart2 className="h-4 w-4" />,
        text: 'Completed',
        className: 'bg-gray-100 text-gray-700',
    },
      DRAFT: {
        icon: <BarChart2 className="h-4 w-4" />,
        text: 'Draft',
        className: 'bg-gray-100 text-gray-500',
    },
  };

  const QuizCard = ({ quiz }: { quiz: Quiz }) => {
      const participantProgress = quiz.participantLimit !== 'Unlimited' ? (quiz.participants / quiz.participantLimit) * 100 : 0;
      
      return (
          <div className="bg-card rounded-xl border border-border/50 hover:border-primary/50 transition-all duration-300 hover:shadow-lg group p-1 bg-gradient-to-br from-card via-card to-accent/5">
                <div className="bg-card rounded-lg h-full flex flex-col">
                    <CardHeader>
                        <span className="px-3 py-1 bg-primary/10 text-primary self-start rounded-full text-xs font-medium">
                            {quiz.category}
                        </span>
                        <CardTitle className="font-headline text-xl pt-2">{quiz.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="flex-grow space-y-4">
                        <div className="space-y-3">
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Prize Pool</span>
                                <span className="font-semibold text-primary">
                                    ₦{quiz.prizePool.toLocaleString()}
                                </span>
                            </div>
                        </div>
                      {quiz.participantLimit !== 'Unlimited' && (
                        <div>
                          <div className="flex justify-between text-sm mb-1 text-muted-foreground">
                              <span className='flex items-center gap-1'><UsersIcon size={14} /> Participants</span>
                              <span>{quiz.participants}/{quiz.participantLimit}</span>
                          </div>
                          <Progress value={participantProgress} className="h-2" />
                      </div>
                    )}
                    </CardContent>
                    <CardFooter>
                       <Link href={`/dashboard/quizzes/${quiz.id}/leaderboard`} className="w-full">
                         <div className="w-full text-sm font-medium text-primary hover:underline flex items-center justify-center">
                            View Leaderboard <ArrowRight className="ml-2 h-4 w-4" />
                         </div>
                        </Link>
                    </CardFooter>
                </div>
          </div>
      );
  }

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>Global Leaderboard</CardTitle>
          <CardDescription>Top players based on total points accumulated across all quizzes.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[80px]">Rank</TableHead>
                <TableHead>Player</TableHead>
                <TableHead className="text-right">Total Score</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {leaderboard.length > 0 ? (
                leaderboard.slice(0, 10).map((user, index) => (
                  <TableRow key={user.id} className={index < 3 ? 'font-bold' : ''}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Trophy className={`h-5 w-5 ${getTrophyColor(index + 1)}`} />
                        <span>{index + 1}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                          <Avatar className='h-8 w-8'>
                              <AvatarImage src={`https://avatar.vercel.sh/${user.username}.png`} alt={`@${user.username}`} />
                              <AvatarFallback>{user.username.charAt(0).toUpperCase()}</AvatarFallback>
                          </Avatar>
                          <span className='font-medium'>{user.username}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-mono text-lg">
                      {(user.totalScore || 0).toLocaleString()}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={3} className="text-center h-24">
                    The leaderboard is currently empty.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      
      <div>
        <h2 className="text-2xl font-bold tracking-tight font-headline mb-4">Quiz Leaderboards</h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {quizzes.map((quiz) => (
              <QuizCard key={quiz.id} quiz={quiz} />
          ))}
        </div>
      </div>
    </div>
  );
}
