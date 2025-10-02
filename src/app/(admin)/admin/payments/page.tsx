
'use client';
import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { allUsers, userTransactions, pendingTransactions, saveData, loadData } from '@/lib/data-manager';
import { CheckCircle, XCircle } from 'lucide-react';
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
import { Countdown } from '@/components/countdown';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { isAfter } from 'date-fns';
import { Badge } from '@/components/ui/badge';


export default function AdminPaymentsPage() {
  const [transactions, setTransactions] = useState(pendingTransactions);
  const { toast } = useToast();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    loadData();
    setTransactions([...pendingTransactions]);
    setIsClient(true);
  }, []);

  const handleAction = (txId: string, action: 'approve' | 'reject') => {
    const txIndex = transactions.findIndex(t => t.id === txId);
    if (txIndex === -1) return;
    
    const tx = transactions[txIndex];

    if (action === 'approve') {
      const userIndex = allUsers.findIndex(u => u.id === tx.userId);
      if (userIndex > -1) {
        allUsers[userIndex].balance += tx.amount;
      }
      
      const newCompletedTx = { ...tx, status: 'COMPLETED' as const, processedAt: new Date().toISOString() };
      userTransactions.unshift(newCompletedTx);
    }
    
    pendingTransactions.splice(txIndex, 1);
    setTransactions([...pendingTransactions]);
    saveData();
    
    toast({
      title: `Payment ${action === 'approve' ? 'Approved' : 'Rejected'}`,
      description: action === 'approve'
        ? `User ${tx.username}'s deposit of ₦${tx.amount.toLocaleString()} has been confirmed and their balance updated.`
        : `The transaction for ₦${tx.amount.toLocaleString()} has been rejected.`,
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
            {isClient && transactions.map((tx) => {
              const isExpired = tx.expiresAt && isAfter(new Date(), new Date(tx.expiresAt));
              return (
              <TableRow key={tx.id} className={isExpired ? 'bg-muted/50' : ''}>
                <TableCell className="font-medium">{tx.username}</TableCell>
                <TableCell>{tx.amount.toLocaleString()}</TableCell>
                <TableCell className="font-mono text-xs">{tx.transactionHash}</TableCell>
                <TableCell>
                  {isExpired ? (
                      <Badge variant="destructive">Expired</Badge>
                  ) : tx.expiresAt ? (
                      <Countdown to={tx.expiresAt} />
                  ) : null}
                </TableCell>
                <TableCell className="text-right">
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                       <Button variant="ghost" size="icon" className="text-green-600 hover:text-green-700" disabled={isExpired}>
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
                      <Button variant="ghost" size="icon" className="text-red-600 hover:text-red-700" disabled={isExpired}>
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
            )})}
             {isClient && transactions.length === 0 && (
                <TableRow>
                    <TableCell colSpan={5} className="text-center py-10">
                        No pending transactions.
                    </TableCell>
                </TableRow>
            )}
             {!isClient && (
                <TableRow>
                    <TableCell colSpan={5} className="text-center py-10">
                        <LoadingSpinner />
                    </TableCell>
                </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
