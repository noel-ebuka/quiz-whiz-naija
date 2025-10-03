
'use client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { allUsers, userTransactions, loadData, saveData, Transaction } from '@/lib/data-manager';
import { format } from 'date-fns';
import { DepositDialog } from './deposit-dialog';
import { useEffect, useState } from 'react';
import type { User } from '@/lib/types';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { isAfter } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { Trash2, RefreshCw } from 'lucide-react';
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


export default function WalletPage() {
  const [user, setUser] = useState<User | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const { toast } = useToast();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    loadData();
    const userId = localStorage.getItem('loggedInUserId');
    if (userId) {
      const currentUser = allUsers.find(u => u.id === userId) || null;
      setUser(currentUser);
      if(currentUser) {
        setTransactions(userTransactions.filter(tx => tx.userId === currentUser.id));
      }
    }
  }, []);

  const updateData = () => {
    loadData();
    const userId = localStorage.getItem('loggedInUserId');
    if (userId) {
      const currentUser = allUsers.find(u => u.id === userId) || null;
      setUser(currentUser);
      if(currentUser) {
        setTransactions(userTransactions.filter(tx => tx.userId === currentUser.id));
      }
    }
  }

  const handleAction = (txId: string, action: 'reopen' | 'delete' | 'cancel') => {
    const txIndex = userTransactions.findIndex(t => t.id === txId);
    if (txIndex === -1) return;

    if (action === 'reopen') {
        userTransactions[txIndex].expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString();
        userTransactions[txIndex].status = 'PENDING';
        toast({ title: "Transaction Reopened", description: "The payment timer has been reset."});
    } else { // delete or cancel
        userTransactions.splice(txIndex, 1);
        toast({ variant: 'destructive', title: `Transaction ${action === 'delete' ? 'Deleted' : 'Cancelled'}` });
    }
    
    saveData();
    updateData();
  }


  if (!isClient || !user) {
    return <div className="flex justify-center items-center h-full"><LoadingSpinner /></div>;
  }

  const getStatus = (tx: Transaction) => {
    if (tx.status === 'PENDING' && tx.expiresAt && isAfter(new Date(), new Date(tx.expiresAt))) {
        return 'EXPIRED';
    }
    return tx.status;
  }

  const statusVariant: { [key: string]: 'default' | 'secondary' | 'destructive' | 'outline' } = {
    COMPLETED: 'default',
    PENDING: 'secondary',
    USER_CONFIRMED: 'outline',
    EXPIRED: 'destructive',
    REJECTED: 'destructive',
  }
  const statusClass: { [key: string]: string } = {
    COMPLETED: 'bg-green-100 text-green-800',
    USER_CONFIRMED: 'border-blue-500 text-blue-600',
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>My Wallet</CardTitle>
            <CardDescription>Manage your funds and view your transaction history.</CardDescription>
          </div>
          <DepositDialog user={user} onDepositSuccess={updateData} />
        </CardHeader>
        <CardContent>
          <div className="text-4xl font-bold text-primary">₦{user.balance.toLocaleString('en-NG')}</div>
          <p className="text-sm text-muted-foreground">Available Balance</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Transaction History</CardTitle>
          <CardDescription>A record of your recent deposits, quiz entries, and winnings.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Amount (₦)</TableHead>
                <TableHead className="text-center">Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.map((tx) => {
                const currentStatus = getStatus(tx);
                return (
                <TableRow key={tx.id}>
                  <TableCell>{format(new Date(tx.createdAt), 'MMM d, yyyy')}</TableCell>
                  <TableCell>{tx.type}</TableCell>
                  <TableCell
                    className={`text-right font-medium ${
                      tx.amount > 0 ? 'text-green-600' : 'text-red-600'
                    }`}
                  >
                    {tx.amount.toLocaleString('en-NG')}
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge variant={statusVariant[currentStatus]} className={statusClass[currentStatus]}>
                      {currentStatus.replace('_', ' ')}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right space-x-2">
                    {currentStatus === 'PENDING' && (
                        <>
                           <DepositDialog user={user} onDepositSuccess={updateData} existingTransaction={tx}>
                                <Button size="sm">Complete Payment</Button>
                           </DepositDialog>
                           <Button variant="outline" size="sm" onClick={() => handleAction(tx.id, 'cancel')}>Cancel</Button>
                        </>
                    )}
                    {currentStatus === 'EXPIRED' && (
                         <>
                           <Button variant="secondary" size="sm" onClick={() => handleAction(tx.id, 'reopen')}>
                                <RefreshCw className="mr-2 h-4 w-4"/> Reopen
                            </Button>
                            <AlertDialog>
                                <AlertDialogTrigger asChild>
                                    <Button variant="destructive" size="sm"><Trash2 className="mr-2 h-4 w-4"/> Delete</Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                    <AlertDialogHeader>
                                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                        <AlertDialogDescription>This will permanently delete this expired transaction. This action cannot be undone.</AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                        <AlertDialogAction onClick={() => handleAction(tx.id, 'delete')}>Delete</AlertDialogAction>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                        </>
                    )}
                  </TableCell>
                </TableRow>
              )})}
              {transactions.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-10">No transactions yet.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
