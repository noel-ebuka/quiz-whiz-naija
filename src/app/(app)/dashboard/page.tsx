
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { allQuizzes, allUsers, loadData } from '@/lib/data-manager';
import { ArrowRight, Trophy, BarChart2 } from 'lucide-react';
import Link from 'next/link';
import { Countdown } from '@/components/countdown';
import { DepositDialog } from './wallet/deposit-dialog';
import { useEffect, useState } from 'react';
import { User } from '@/lib/types';
import { LoadingSpinner } from '@/components/ui/loading-spinner';

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null);
  const [activeQuizzes, setActiveQuizzes] = useState(allQuizzes.filter((q) => q.status === 'REGISTRATION_OPEN' || q.status === 'LIVE'));
  
  useEffect(() => {
    loadData();
    const userId = localStorage.getItem('loggedInUserId');
    if (userId) {
      setUser(allUsers.find(u => u.id === userId) || null);
    }
    setActiveQuizzes(allQuizzes.filter((q) => q.status === 'REGISTRATION_OPEN' || q.status === 'LIVE'));
  }, []);

  const handleBalanceUpdate = () => {
    const userId = localStorage.getItem('loggedInUserId');
    if (userId) {
      setUser(allUsers.find(u => u.id === userId) || null);
    }
  }

  if (!user) {
    return <div className="flex justify-center items-center h-full"><LoadingSpinner /></div>
  }

  return (
    <div className="grid gap-6">
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Wallet Balance</CardTitle>
            <div className="text-primary">₦</div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₦{user.balance.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Your current available balance</p>
             <div className="mt-4">
              <DepositDialog user={user} onDepositSuccess={handleBalanceUpdate} />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Winnings</CardTitle>
            <Trophy className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₦{user.totalWinnings.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Lifetime earnings from quizzes</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Win Rate</CardTitle>
            <BarChart2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">75%</div>
            <p className="text-xs text-muted-foreground">Based on your last 10 quizzes</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Active & Upcoming Quizzes</CardTitle>
          <CardDescription>Join a quiz now and start winning!</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {activeQuizzes.slice(0, 4).map((quiz) => (
              <div key={quiz.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50">
                <div>
                  <h3 className="font-semibold">{quiz.title}</h3>
                  <p className="text-sm text-muted-foreground">
                    Prize: ₦{quiz.prizePool.toLocaleString()} | Entry: ₦{quiz.entryFee.toLocaleString()}
                  </p>
                   {quiz.status === 'LIVE' ? (
                     <p className="text-sm font-semibold text-green-600">Live Now!</p>
                   ) : (
                    <div className="text-sm text-muted-foreground">
                        Starts in: <Countdown to={quiz.quizStart} />
                    </div>
                   )}
                </div>
                <Link href={`/dashboard/quizzes/${quiz.id}`}>
                  <Button variant="ghost" size="sm">
                    View <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
