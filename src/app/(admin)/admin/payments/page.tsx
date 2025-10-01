'use client';
import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { pendingTransactions, type Transaction } from '@/lib/placeholder-data';
import { CheckCircle, XCircle } from 'lucide-react';
import { differenceInSeconds } from 'date-fns';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';

function Countdown({ expiresAt }: { expiresAt: string }) {
    const [secondsLeft, setSecondsLeft] = useState<number | null>(null);

    useEffect(() => {
        const calculateSecondsLeft = () => {
            const expiryDate = new Date(expiresAt);
            const now = new Date();
            return differenceInSeconds(expiryDate, now);
        };

        setSecondsLeft(calculateSecondsLeft());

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
  const [transactions, setTransactions] = useState(pendingTransactions);
  const { toast } = useToast();

  const handleAction = (txId: string, action: 'approve' | 'reject') => {
    // In a real app, you'd call an API here.
    // For now, we'll just filter the item out of the local state.
    setTransactions(transactions.filter(tx => tx.id !== txId));
    
    toast({
      title: `Payment ${action === 'approve' ? 'Approved' : 'Rejected'}`,
      description: `The transaction has been successfully ${action === 'approve' ? 'approved' : 'rejected'}.`,
    });
  };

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
            {transactions.map((tx) => (
              <TableRow key={tx.id}>
                <TableCell className="font-medium">{tx.username}</TableCell>
                <TableCell>{tx.amount.toLocaleString()}</TableCell>
                <TableCell className="font-mono text-xs">{tx.transactionHash}</TableCell>
                <TableCell>
                  {tx.expiresAt && <Countdown expiresAt={tx.expiresAt} />}
                </TableCell>
                <TableCell className="text-right">
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                       <Button variant="ghost" size="icon" className="text-green-600 hover:text-green-700">
                        <CheckCircle className="h-5 w-5" />
                        <span className="sr-only">Approve</span>
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure you want to approve?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This will approve the deposit of ₦{tx.amount.toLocaleString()} for {tx.username}. This action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => handleAction(tx.id, 'approve')} className='bg-primary hover:bg-primary/90'>Approve</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                  
                   <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="icon" className="text-red-600 hover:text-red-700">
                        <XCircle className="h-5 w-5" />
                        <span className="sr-only">Reject</span>
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure you want to reject?</AlertDialogTitle>
                        <AlertDialogDescription>
                           This will reject the deposit of ₦{tx.amount.toLocaleString()} for {tx.username} and notify the user. This action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => handleAction(tx.id, 'reject')} className='bg-destructive hover:bg-destructive/90'>Reject</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>

                </TableCell>
              </TableRow>
            ))}
             {transactions.length === 0 && (
                <TableRow>
                    <TableCell colSpan={5} className="text-center py-10">
                        No pending transactions.
                    </TableCell>
                </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
