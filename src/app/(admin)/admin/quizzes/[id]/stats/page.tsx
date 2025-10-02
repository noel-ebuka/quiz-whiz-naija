

'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { allQuizzes, allUsers, loadData } from '@/lib/data-manager';
import { notFound } from 'next/navigation';
import { Trophy, CheckCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Quiz } from '@/lib/types';
import { LoadingSpinner } from '@/components/ui/loading-spinner';

export default function QuizStatsPage({ params }: { params: { id: string } }) {
  const [quiz, setQuiz] = useState<Quiz | undefined>(undefined);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
    if (params && params.id) {
      const foundQuiz = allQuizzes.find((q) => q.id === params.id);
      if (foundQuiz) {
        setQuiz(foundQuiz);
        
        const mockLeaderboard = allUsers
          .slice(0, Math.min(allUsers.length, 10)) // Take up to 10 users
          .map((user, index) => ({
            rank: index + 1,
            username: user.username,
            score: Math.floor(Math.random() * (foundQuiz.questionCount + 1)),
            completedAt: new Date(new Date(foundQuiz.quizStart).getTime() + (index + 1) * 60000).toISOString(),
          }))
          .sort((a, b) => b.score - a.score || new Date(a.completedAt).getTime() - new Date(b.completedAt).getTime())
          .map((user, index) => ({...user, rank: index + 1})); // Re-assign rank after sorting

        setLeaderboard(mockLeaderboard);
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
            {leaderboard.map((entry) => (
              <TableRow key={entry.username}>
                <TableCell className="font-medium flex items-center">
                    {entry.rank <= 3 && <Trophy className={`mr-2 h-4 w-4 ${
                        entry.rank === 1 ? 'text-yellow-500' :
                        entry.rank === 2 ? 'text-gray-400' :
                        'text-yellow-700'
                    }`} />}
                    {entry.rank}
                </TableCell>
                <TableCell>{entry.username}</TableCell>
                <TableCell className="text-right">{entry.score} / {quiz.questionCount}</TableCell>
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
