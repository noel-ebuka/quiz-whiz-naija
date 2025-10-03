

'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { allQuizzes, allUsers, loadData } from '@/lib/data-manager';
import { ArrowRight, Trophy } from 'lucide-react';
import Link from 'next/link';
import { Countdown } from '@/components/countdown';
import { useEffect, useState } from 'react';
import type { User } from '@/lib/types';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';


export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null);
  const [leaderboard, setLeaderboard] = useState<User[]>([]);
  const [activeQuizzes, setActiveQuizzes] = useState(allQuizzes.filter((q) => q.status === 'REGISTRATION_OPEN' || q.status === 'LIVE'));
  
  useEffect(() => {
    loadData();
    const userId = localStorage.getItem('loggedInUserId');
    if (userId) {
      setUser(allUsers.find(u => u.id === userId) || null);
    }
    setLeaderboard([...allUsers].filter(u => !u.isAdmin).sort((a,b) => b.totalWinnings - a.totalWinnings).slice(0, 5));
    setActiveQuizzes(allQuizzes.filter((q) => q.status === 'REGISTRATION_OPEN' || q.status === 'LIVE'));
  }, []);


  if (!user) {
    return <div className="flex justify-center items-center h-full"><LoadingSpinner /></div>
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr,350px] gap-6 items-start">
        {/* Main Content */}
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Welcome back, {user.username}!</CardTitle>
                    <CardDescription>Here's a quick overview of what's happening on QuizWhiz.</CardDescription>
                </CardHeader>
                <CardContent className='grid md:grid-cols-2 gap-4'>
                    <Card className='bg-primary/5'>
                        <CardHeader>
                            <CardTitle className='text-3xl'>₦{user.balance.toLocaleString()}</CardTitle>
                            <CardDescription>Available Balance</CardDescription>
                        </CardHeader>
                        <CardFooter>
                            <Link href='/dashboard/wallet'>
                                <Button variant='outline'>Manage Wallet</Button>
                            </Link>
                        </CardFooter>
                    </Card>
                     <Card className='bg-accent/10'>
                        <CardHeader>
                            <CardTitle className='text-3xl'>₦{user.totalWinnings.toLocaleString()}</CardTitle>
                            <CardDescription>Total Winnings</CardDescription>
                        </CardHeader>
                        <CardFooter>
                             <Link href='/dashboard/leaderboard'>
                                <Button variant='outline'>View Leaderboard</Button>
                            </Link>
                        </CardFooter>
                    </Card>
                </CardContent>
            </Card>
             <Card>
                <CardHeader>
                    <CardTitle className="text-lg">Active Quizzes</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {activeQuizzes.map((quiz) => (
                        <div key={quiz.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-muted">
                            <div>
                                <h3 className="font-semibold text-sm">{quiz.title}</h3>
                                {quiz.status === 'LIVE' ? (
                                    <p className="text-xs font-semibold text-green-600">Live Now!</p>
                                ) : (
                                    <div className="text-xs text-muted-foreground">
                                        Starts in: <Countdown to={quiz.quizStart} />
                                    </div>
                                )}
                            </div>
                            <Link href={`/dashboard/quizzes/${quiz.id}`}>
                            <Button variant="ghost" size="sm">
                                View <ArrowRight className="ml-2 h-3 w-3" />
                            </Button>
                            </Link>
                        </div>
                        ))}
                         {activeQuizzes.length === 0 && (
                            <p className="text-sm text-muted-foreground text-center py-4">No active quizzes right now. Check back soon!</p>
                         )}
                    </div>
                </CardContent>
            </Card>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-6 lg:sticky lg:top-20">
             <Card>
                <CardHeader>
                    <CardTitle className="text-lg">Quick Links</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-2">
                    <Link href="/dashboard/quizzes"><Button variant="outline" className="w-full justify-start">Find a Quiz</Button></Link>
                    <Link href="/dashboard/quizzes/my-quizzes"><Button variant="outline" className="w-full justify-start">My Quizzes</Button></Link>
                    <Link href="/dashboard/social"><Button variant="outline" className="w-full justify-start">Social Feed</Button></Link>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="text-lg">Top Earners</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {leaderboard.map((player, index) => (
                             <div key={player.id} className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <span className="font-bold text-sm w-5">{index + 1}</span>
                                    <Avatar className="h-8 w-8">
                                        <AvatarImage src={`https://avatar.vercel.sh/${player.username}.png`} />
                                        <AvatarFallback>{player.username.charAt(0).toUpperCase()}</AvatarFallback>
                                    </Avatar>
                                    <span className="text-sm font-medium">{player.username}</span>
                                </div>
                                <span className="font-mono text-sm text-primary font-semibold">₦{player.totalWinnings.toLocaleString()}</span>
                            </div>
                        ))}
                    </div>
                </CardContent>
                <CardFooter>
                    <Link href="/dashboard/leaderboard" className="w-full">
                        <Button variant="outline" size="sm" className="w-full">
                            <Trophy className="mr-2 h-4 w-4" />
                            View Full Leaderboard
                        </Button>
                    </Link>
                </CardFooter>
            </Card>
        </div>
    </div>
  );
}
