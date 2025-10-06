
'use client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { allUsers, userTransactions, loadData, saveData, type Transaction } from '@/lib/data-manager';
import { format } from 'date-fns';
import { DepositDialog } from '../wallet/deposit-dialog';
import { useEffect, useState, useMemo } from 'react';
import type { User } from '@/lib/types';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { ArrowDown, ArrowUp, PlusCircle, MinusCircle, Receipt } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { WithdrawalDialog } from '../wallet/withdrawal-dialog';
import { ReceiptDialog } from '@/components/receipt-dialog';


export default function PaymentsPage() {
  const [user, setUser] = useState<User | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  const updateData = () => {
    loadData();
    const userId = localStorage.getItem('loggedInUserId');
    if (userId) {
      const currentUser = allUsers.find(u => u.id === userId) || null;
      setUser(currentUser);
      if (currentUser) {
        setTransactions(userTransactions.filter(tx => tx.userId === currentUser.id).sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
      }
    }
  };

  useEffect(() => {
    updateData();
  }, []);

  const { totalDeposits, totalWithdrawals } = useMemo(() => {
    return transactions.reduce((acc, tx) => {
      if (tx.type === 'Deposit' && tx.status === 'COMPLETED') {
        acc.totalDeposits += tx.amount;
      } else if (tx.type === 'Withdrawal' && tx.status === 'COMPLETED') {
        acc.totalWithdrawals += Math.abs(tx.amount);
      }
      return acc;
    }, { totalDeposits: 0, totalWithdrawals: 0 });
  }, [transactions]);

  if (!user) {
    return <div className="flex justify-center items-center h-full"><LoadingSpinner /></div>;
  }

  const statusVariant: { [key: string]: 'default' | 'secondary' | 'destructive' | 'outline' } = {
    COMPLETED: 'default',
    PENDING: 'secondary',
    PROCESSING: 'outline',
    REJECTED: 'destructive',
  };
  const statusClass: { [key: string]: string } = {
    COMPLETED: 'bg-green-100 text-green-800',
    PROCESSING: 'border-blue-500 text-blue-600',
  };

  const getTransactionDescription = (tx: Transaction) => {
    if (tx.description) return tx.description;
    if (tx.type === 'Entry Fee' || tx.type === 'Late Entry Fee' || tx.type === 'Retake Fee') {
        return `For quiz ID: ${tx.quizId}`;
    }
    if (tx.transactionHash) {
        return `Ref: ${tx.transactionHash.substring(0, 15)}...`;
    }
    return 'N/A';
  }
  
  const allTxns = transactions;
  const p2pTxns = transactions.filter(tx => tx.type === 'P2P Transfer');

  const TransactionTable = ({ txns }: { txns: Transaction[] }) => (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Date</TableHead>
          <TableHead>Type</TableHead>
          <TableHead>Description</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Amount (₦)</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {txns.map((tx) => (
          <TableRow key={tx.id}>
            <TableCell>{format(new Date(tx.createdAt), 'MMM d, yyyy, h:mm a')}</TableCell>
            <TableCell>
              <div className="flex items-center gap-2">
                {tx.type === 'P2P Transfer' ? (
                  tx.amount > 0 ? <ArrowDown className="h-4 w-4 text-green-600" /> : <ArrowUp className="h-4 w-4 text-red-600" />
                ) : (
                  tx.amount > 0 ? <ArrowDown className="h-4 w-4 text-green-600" /> : <ArrowUp className="h-4 w-4 text-red-600" />
                )}
                {tx.type}
              </div>
            </TableCell>
            <TableCell className="text-xs text-muted-foreground max-w-[150px] truncate">{getTransactionDescription(tx)}</TableCell>
            <TableCell>
              <Badge variant={statusVariant[tx.status]} className={statusClass[tx.status]}>
                {tx.status}
              </Badge>
            </TableCell>
            <TableCell
              className={`text-right font-medium ${
                tx.amount > 0 ? 'text-green-600' : 'text-red-600'
              }`}
            >
              {tx.amount > 0 ? `+${tx.amount.toLocaleString()}` : tx.amount.toLocaleString()}
            </TableCell>
            <TableCell className="text-right">
                {(tx.status === 'COMPLETED') && (tx.type === 'Deposit' || tx.type === 'Withdrawal' || tx.type === 'P2P Transfer') && (
                    <ReceiptDialog transaction={tx} user={user} allUsers={allUsers}>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Receipt className="h-4 w-4" />
                        </Button>
                    </ReceiptDialog>
                )}
            </TableCell>
          </TableRow>
        ))}
        {txns.length === 0 && (
          <TableRow>
            <TableCell colSpan={6} className="text-center py-10">You have no transactions of this type yet.</TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );


  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Payments</CardTitle>
          <CardDescription>An overview of your financial activities.</CardDescription>
        </CardHeader>
        <CardContent className="grid md:grid-cols-2 gap-4">
          <div className="p-4 rounded-lg bg-green-50 border border-green-200">
            <h3 className="text-sm font-medium text-green-800">Total Deposits</h3>
            <p className="text-2xl font-bold text-green-900">₦{totalDeposits.toLocaleString()}</p>
          </div>
          <div className="p-4 rounded-lg bg-red-50 border border-red-200">
            <h3 className="text-sm font-medium text-red-800">Total Withdrawals</h3>
            <p className="text-2xl font-bold text-red-900">₦{totalWithdrawals.toLocaleString()}</p>
          </div>
        </CardContent>
         <CardFooter className="gap-4">
             <DepositDialog user={user} onDepositSuccess={updateData}>
                <Button>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    New Deposit
                </Button>
             </DepositDialog>
              <WithdrawalDialog user={user} onWithdrawalRequest={updateData}>
                <Button variant="outline">
                    <MinusCircle className="mr-2 h-4 w-4" />
                    Request Withdrawal
                </Button>
             </WithdrawalDialog>
        </CardFooter>
      </Card>
      
      <Card>
        <CardHeader>
        <CardTitle>Detailed History</CardTitle>
        <CardDescription>A complete log of all your transactions.</CardDescription>
        </CardHeader>
        <CardContent>
             <Tabs defaultValue="all">
                <TabsList>
                    <TabsTrigger value="all">All Transactions</TabsTrigger>
                    <TabsTrigger value="p2p">P2P Transfers</TabsTrigger>
                </TabsList>
                <TabsContent value="all">
                    <TransactionTable txns={allTxns} />
                </TabsContent>
                <TabsContent value="p2p">
                    <TransactionTable txns={p2pTxns} />
                </TabsContent>
             </Tabs>
        </CardContent>
    </Card>
    </div>
  );
}
