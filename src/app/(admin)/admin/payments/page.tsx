'use client';
import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { pendingTransactions } from '@/lib/placeholder-data';
import { CheckCircle, XCircle } from 'lucide-react';
import { differenceInSeconds } from 'date-fns';

function Countdown({ expiresAt }: { expiresAt: string }) {
    const [secondsLeft, setSecondsLeft] = useState<number | null>(null);

    useEffect(() => {
        setSecondsLeft(differenceInSeconds(new Date(expiresAt), new Date()));

        const interval = setInterval(() => {
            setSecondsLeft(prev => (prev ? prev - 1 : 0));
        }, 1000);

        return () => clearInterval(interval);
    }, [expiresAt]);

    if (secondsLeft === null) return null;
    if (secondsLeft <= 0) return <span className="text-destructive">Expired</span>;

    const minutes = Math.floor(secondsLeft / 60);
    const seconds = secondsLeft % 60;

    return <span>{`${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`}</span>;
}


export default function AdminPaymentsPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Payment Administration</CardTitle>
        <CardDescription>Review and process pending manual deposits.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>Amount (₦)</TableHead>
              <TableHead>Hash</TableHead>
              <TableHead>Time Remaining</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pendingTransactions.map((tx) => (
              <TableRow key={tx.id}>
                <TableCell className="font-medium">{tx.username}</TableCell>
                <TableCell>{tx.amount.toLocaleString()}</TableCell>
                <TableCell className="font-mono text-xs">{tx.transactionHash}</TableCell>
                <TableCell>
                  {tx.expiresAt && <Countdown expiresAt={tx.expiresAt} />}
                </TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="icon" className="text-green-600 hover:text-green-700">
                    <CheckCircle className="h-5 w-5" />
                    <span className="sr-only">Approve</span>
                  </Button>
                  <Button variant="ghost" size="icon" className="text-red-600 hover:text-red-700">
                    <XCircle className="h-5 w-5" />
                    <span className="sr-only">Reject</span>
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
