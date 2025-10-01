import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { allQuizzes } from '@/lib/placeholder-data';
import { PlusCircle } from 'lucide-react';
import Link from 'next/link';

export default function AdminQuizzesPage() {
    const statusVariant: { [key: string]: "default" | "secondary" | "destructive" | "outline" } = {
        DRAFT: 'secondary',
        REGISTRATION_OPEN: 'default',
        REGISTRATION_CLOSED: 'outline',
        LIVE: 'default',
        COMPLETED: 'secondary',
    };
    const statusColor: { [key: string]: string } = {
        REGISTRATION_OPEN: 'bg-blue-100 text-blue-800',
        LIVE: 'bg-green-100 text-green-800',
    }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Quiz Management</CardTitle>
          <CardDescription>Create, view, and manage all quizzes on the platform.</CardDescription>
        </div>
        <Link href="/admin/quizzes/create">
          <Button>
            <PlusCircle className="mr-2 h-4 w-4" />
            Create Quiz
          </Button>
        </Link>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Entry Fee (₦)</TableHead>
              <TableHead>Prize Pool (₦)</TableHead>
              <TableHead>Participants</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {allQuizzes.map((quiz) => (
              <TableRow key={quiz.id}>
                <TableCell className="font-medium">{quiz.title}</TableCell>
                <TableCell>
                  <Badge variant={statusVariant[quiz.status]} className={statusColor[quiz.status]}>
                    {quiz.status.replace('_', ' ')}
                  </Badge>
                </TableCell>
                <TableCell>{quiz.entryFee.toLocaleString()}</TableCell>
                <TableCell>{quiz.prizePool.toLocaleString()}</TableCell>
                <TableCell>
                  {quiz.participants} / {quiz.participantLimit}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
