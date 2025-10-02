

'use client';

import { useState, useEffect } from 'react';
import { notFound, useParams } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { allQuizzes, leaderboardEntries, userTransactions, loadData } from '@/lib/data-manager';
import type { Quiz, LeaderboardEntry } from '@/lib/types';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { Trophy, Lock } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function LeaderboardPage() {
  const params = useParams();
  const [quiz, setQuiz] = useState<Quiz | undefined>(undefined);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasJoined, setHasJoined] = useState(false);
  const [canView, setCanView] = useState(false);

  useEffect(() => {
    loadData();
    const userId = localStorage.getItem('loggedInUserId');
    const quizId = params.id as string;

    if (quizId) {
      const foundQuiz = allQuizzes.find((q) => q.id === quizId);
      if (foundQuiz) {
        setQuiz(foundQuiz);
        const entriesForQuiz = leaderboardEntries
          .filter(entry => entry.quizId === quizId)
          .sort((a, b) => b.score - a.score);
        setLeaderboard(entriesForQuiz);

        const alreadyJoined = userTransactions.some(t => t.userId === userId && t.quizId === quizId && t.type === 'Entry Fee');
        setHasJoined(alreadyJoined);
        
        if (foundQuiz.status === 'COMPLETED' || alreadyJoined) {
            setCanView(true);
        }
      }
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
  
  const getTrophyColor = (rank: number) => {
    switch (rank) {
      case 1: return 'text-yellow-500';
      case 2: return 'text-gray-400';
      case 3: return 'text-amber-700';
      default: return 'text-muted-foreground';
    }
  }
  
  if (!canView) {
    return (
       <Card>
            <CardHeader>
                <CardTitle>Leaderboard: {quiz.title}</CardTitle>
                <CardDescription>See who's at the top of their game.</CardDescription>
            </CardHeader>
            <CardContent>
                <Alert>
                    <Lock className="h-4 w-4" />
                    <AlertTitle>Competition In Progress</AlertTitle>
                    <AlertDescription>
                        The results for this leaderboard are not yet public. You can view them after the quiz is completed, or if you are a participant.
                    </AlertDescription>
                    <Link href={`/dashboard/quizzes/${quiz.id}`} className="mt-4 inline-block">
                        <Button variant="outline">View Quiz</Button>
                    </Link>
                </Alert>
            </CardContent>
        </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Leaderboard: {quiz.title}</CardTitle>
        <CardDescription>
            {hasJoined ? "You are a participant. You can see results in real-time." : "The quiz has concluded. See the final results below."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[80px]">Rank</TableHead>
              <TableHead>Player</TableHead>
              <TableHead>Finished</TableHead>
              <TableHead className="text-right">Score</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {leaderboard.length > 0 ? (
              leaderboard.map((entry, index) => (
                <TableRow key={entry.userId} className={index < 3 ? 'font-bold' : ''}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Trophy className={`h-5 w-5 ${getTrophyColor(index + 1)}`} />
                      <span>{index + 1}</span>
                    </div>
                  </TableCell>
                  <TableCell>{entry.username}</TableCell>
                  <TableCell className="text-muted-foreground text-xs">{formatDistanceToNow(new Date(entry.completedAt), { addSuffix: true })}</TableCell>
                  <TableCell className="text-right font-mono">{entry.score.toFixed(2)}</TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={4} className="text-center h-24">
                  No one has completed this quiz yet. Be the first!
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
