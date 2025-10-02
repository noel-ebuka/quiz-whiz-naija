

'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { allQuizzes, leaderboardEntries, loadData } from '@/lib/data-manager';
import { notFound, useParams } from 'next/navigation';
import { Trophy, CheckCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Quiz, LeaderboardEntry } from '@/lib/types';
import { LoadingSpinner } from '@/components/ui/loading-spinner';

export default function QuizStatsPage() {
  const params = useParams();
  const [quiz, setQuiz] = useState<Quiz | undefined>(undefined);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
    const quizId = params.id as string;
    if (quizId) {
      const foundQuiz = allQuizzes.find((q) => q.id === quizId);
      if (foundQuiz) {
        setQuiz(foundQuiz);
        
        const entriesForQuiz = leaderboardEntries
          .filter(entry => entry.quizId === quizId)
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
      case 3: return 'text-amber-700'; // Darker gold/bronze for 3rd
      default: return 'text-muted-foreground';
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Quiz Statistics: {quiz.title}</CardTitle>
        <CardDescription>
          Leaderboard and performance data for this quiz.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Rank</TableHead>
              <TableHead>Username</TableHead>
              <TableHead className="text-right">Score</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {leaderboard.map((entry, index) => (
              <TableRow key={entry.username}>
                <TableCell className="font-medium flex items-center">
                    <Trophy className={`mr-2 h-4 w-4 ${getTrophyColor(index + 1)}`} />
                    {index + 1}
                </TableCell>
                <TableCell>{entry.username}</TableCell>
                <TableCell className="text-right">{entry.score.toFixed(2)} / {quiz.questionCount * 100}</TableCell>
                <TableCell>
                    <div className='flex items-center gap-2'>
                        <CheckCircle className="h-4 w-4 text-green-600" /> Completed
                    </div>
                </TableCell>
              </TableRow>
            ))}
             {leaderboard.length === 0 && (
                <TableRow>
                    <TableCell colSpan={4} className="text-center py-10">
                        No participants have completed this quiz yet.
                    </TableCell>
                </TableRow>
             )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
