
'use client';
import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { allUsers, userTransactions, pendingTransactions, saveData, loadData, type Transaction } from '@/lib/data-manager';
import { CheckCircle, XCircle, MessageSquare } from 'lucide-react';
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
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Link from 'next/link';


export default function AdminPaymentsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const { toast } = useToast();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    loadData();
    setTransactions([...pendingTransactions]);
    setIsClient(true);
  }, []);
  
  const handleAction = (txId: string, action: 'approve' | 'reject', approvedAmount?: number) => {
    const txAdminIndex = pendingTransactions.findIndex(t => t.id === txId);
    if (txAdminIndex === -1) return;
    
    const tx = pendingTransactions[txAdminIndex];
    const finalAmount = approvedAmount ?? tx.amount;

    const txUserIndex = userTransactions.findIndex(t => t.id === txId);

    if (action === 'approve') {
      const userIndex = allUsers.findIndex(u => u.id === tx.userId);
      if (userIndex > -1) {
        allUsers[userIndex].balance += finalAmount;
      }
      
      if(txUserIndex > -1) {
        userTransactions[txUserIndex].status = 'COMPLETED';
        userTransactions[txUserIndex].amount = finalAmount;
        userTransactions[txUserIndex].processedAt = new Date().toISOString();
      }
    } else { // Reject
        if (txUserIndex > -1) {
            userTransactions[txUserIndex].status = 'REJECTED';
            userTransactions[txUserIndex].processedAt = new Date().toISOString();
        }
    }
    
    pendingTransactions.splice(txAdminIndex, 1);
    setTransactions([...pendingTransactions]);
    saveData();
    
    toast({
      title: `Payment ${action === 'approve' ? 'Approved' : 'Rejected'}`,
      description: action === 'approve'
        ? `User ${tx.username}'s deposit of ₦${finalAmount.toLocaleString()} has been confirmed and their balance updated.`
        : `The transaction for ₦${tx.amount.toLocaleString()} has been rejected.`,
    });
  };

  const ApprovePaymentDialog = ({ tx, onApprove }: { tx: typeof transactions[0], onApprove: (txId: string, action: 'approve', amount: number) => void }) => {
    const [amount, setAmount] = useState(tx.amount);
    
    const handleApproveClick = () => {
        onApprove(tx.id, 'approve', amount);
    }
    
    return (
        <AlertDialog>
            <AlertDialogTrigger asChild>
                <Button variant="ghost" size="icon" className="text-green-600 hover:text-green-700">
                    <CheckCircle className="h-5 w-5" />
                    <span className="sr-only">Approve</span>
                </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Approve Payment</AlertDialogTitle>
                    <AlertDialogDescription>
                        Confirm or edit the deposit amount for {tx.username}. This action cannot be undone.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <div className="py-4">
                    <Label htmlFor="amount">Amount (₦)</Label>
                    <Input 
                        id="amount"
                        type="number"
                        value={amount}
                        onChange={(e) => setAmount(Number(e.target.value))}
                    />
                </div>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleApproveClick} className='bg-primary hover:bg-primary/90'>Approve ₦{amount.toLocaleString()}</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
  }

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
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isClient && transactions.map((tx) => {
              return (
              <TableRow key={tx.id}>
                <TableCell className="font-medium">{tx.username}</TableCell>
                <TableCell>{tx.amount.toLocaleString()}</TableCell>
                <TableCell className="font-mono text-xs">{tx.transactionHash}</TableCell>
                <TableCell className="text-right">
                  <ApprovePaymentDialog tx={tx} onApprove={handleAction} />
                  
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

                  <Link href={`/admin/messages/new?userId=${tx.userId}&subject=Regarding your payment`}>
                      <Button variant="ghost" size="icon">
                        <MessageSquare className="h-5 w-5" />
                        <span className="sr-only">Message User</span>
                      </Button>
                  </Link>

                </TableCell>
              </TableRow>
            )})}
             {isClient && transactions.length === 0 && (
                <TableRow>
                    <TableCell colSpan={4} className="text-center py-10">
                        No pending transactions.
                    </TableCell>
                </TableRow>
            )}
             {!isClient && (
                <TableRow>
                    <TableCell colSpan={4} className="text-center py-10">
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
