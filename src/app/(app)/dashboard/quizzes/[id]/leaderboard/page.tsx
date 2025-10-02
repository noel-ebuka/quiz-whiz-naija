

'use client';

import { useState, useEffect } from 'react';
import { notFound } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { allQuizzes, leaderboardEntries, loadData } from '@/lib/data-manager';
import type { Quiz, LeaderboardEntry } from '@/lib/types';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { Trophy } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export default function LeaderboardPage({ params }: { params: { id: string } }) {
  const [quiz, setQuiz] = useState<Quiz | undefined>(undefined);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
    if (params && params.id) {
      const foundQuiz = allQuizzes.find((q) => q.id === params.id);
      if (foundQuiz) {
        setQuiz(foundQuiz);
        const entriesForQuiz = leaderboardEntries
          .filter(entry => entry.quizId === params.id)
          .sort((a, b) => b.score - a.score);
        setLeaderboard(entriesForQuiz);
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
      case 3: return 'text-yellow-700';
      default: return 'text-muted-foreground';
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Leaderboard: {quiz.title}</CardTitle>
        <CardDescription>See who's at the top of their game.</CardDescription>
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
