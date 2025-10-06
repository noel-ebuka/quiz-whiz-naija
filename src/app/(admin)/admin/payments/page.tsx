
'use client';
import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { allUsers, userTransactions, pendingTransactions, saveData, loadData, type Transaction, userNotifications } from '@/lib/data-manager';
import { CheckCircle, XCircle, MessageSquare, Copy } from 'lucide-react';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { format } from 'date-fns';
import { Textarea } from '@/components/ui/textarea';


export default function AdminPaymentsPage() {
  const [depositRequests, setDepositRequests] = useState<Transaction[]>([]);
  const [withdrawalRequests, setWithdrawalRequests] = useState<Transaction[]>([]);
  const { toast } = useToast();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    loadData();
    const deposits = pendingTransactions.filter(t => t.type === 'Deposit' && t.status === 'PROCESSING');
    const withdrawals = pendingTransactions.filter(t => t.type === 'Withdrawal' && t.status === 'PENDING');
    setDepositRequests(deposits);
    setWithdrawalRequests(withdrawals);
    setIsClient(true);
  }, []);
  
  const handleDepositAction = (txId: string, action: 'approve' | 'reject', approvedAmount?: number) => {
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
    setDepositRequests(pendingTransactions.filter(t => t.type === 'Deposit' && t.status === 'PROCESSING'));
    saveData();
    
    toast({
      title: `Deposit ${action === 'approve' ? 'Approved' : 'Rejected'}`,
      description: action === 'approve'
        ? `User ${tx.username}'s deposit of ₦${finalAmount.toLocaleString()} has been confirmed and their balance updated.`
        : `The deposit for ₦${tx.amount.toLocaleString()} has been rejected.`,
    });
  };
  
  const handleWithdrawalAction = (txId: string, action: 'approve' | 'reject', reason?: string) => {
    const txAdminIndex = pendingTransactions.findIndex(t => t.id === txId);
    if (txAdminIndex === -1) return;
    
    const tx = pendingTransactions[txAdminIndex];
    const txUserIndex = userTransactions.findIndex(t => t.id === txId);

    if (action === 'approve') {
        const userIndex = allUsers.findIndex(u => u.id === tx.userId);
        if (userIndex > -1) {
            allUsers[userIndex].balance += tx.amount; // amount is negative, so this subtracts
        }
        
        if (txUserIndex > -1) {
            userTransactions[txUserIndex].status = 'COMPLETED';
            userTransactions[txUserIndex].processedAt = new Date().toISOString();
        }
        userNotifications.unshift({
            id: `notif-withdraw-approve-${tx.id}`,
            userId: tx.userId,
            title: 'Withdrawal Approved',
            message: `Your withdrawal request for ₦${Math.abs(tx.amount).toLocaleString()} has been approved and processed.`,
            read: false,
            createdAt: new Date().toISOString(),
        });

    } else { // Reject
        if (txUserIndex > -1) {
            userTransactions[txUserIndex].status = 'REJECTED';
            userTransactions[txUserIndex].processedAt = new Date().toISOString();
            userTransactions[txUserIndex].adminNotes = reason || 'No reason provided.';
        }
        userNotifications.unshift({
            id: `notif-withdraw-reject-${tx.id}`,
            userId: tx.userId,
            title: 'Withdrawal Rejected',
            message: `Your withdrawal for ₦${Math.abs(tx.amount).toLocaleString()} was rejected. Reason: ${reason || 'No reason provided.'}`,
            read: false,
            createdAt: new Date().toISOString(),
        });
    }

    pendingTransactions.splice(txAdminIndex, 1);
    setWithdrawalRequests(pendingTransactions.filter(t => t.type === 'Withdrawal' && t.status === 'PENDING'));
    saveData();

    toast({
      title: `Withdrawal ${action === 'approve' ? 'Approved' : 'Rejected'}`,
      description: `The withdrawal request from ${tx.username} for ₦${Math.abs(tx.amount).toLocaleString()} has been ${action === 'approve' ? 'processed' : 'rejected'}.`,
    });
  };


  const ApprovePaymentDialog = ({ tx }: { tx: Transaction, onApprove: (txId: string, action: 'approve', amount: number) => void }) => {
    const [amount, setAmount] = useState(tx.amount);
    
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
                    <Input id="amount" type="number" value={amount} onChange={(e) => setAmount(Number(e.target.value))} />
                </div>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => handleDepositAction(tx.id, 'approve', amount)} className='bg-primary hover:bg-primary/90'>Approve ₦{amount.toLocaleString()}</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
  }
  
  const RejectWithdrawalDialog = ({ tx, onReject }: { tx: Transaction, onReject: (txId: string, action: 'reject', reason?: string) => void }) => {
      const [reason, setReason] = useState('');
      
      return (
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
                    This will reject the withdrawal request for ₦{Math.abs(tx.amount).toLocaleString()} for {tx.username}.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <div className="py-4 space-y-2">
                    <Label htmlFor="reject-reason">Reason for Rejection (Optional)</Label>
                    <Textarea
                        id="reject-reason"
                        placeholder="e.g., Bank details do not match user name."
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                    />
                </div>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => onReject(tx.id, 'reject', reason)} className='bg-destructive hover:bg-destructive/90'>Reject</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
      );
  }

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: `${type} Copied`, description: 'Copied to clipboard.' });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Payment Administration</CardTitle>
        <CardDescription>Review and process pending user transactions.</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="deposits">
          <TabsList>
            <TabsTrigger value="deposits">Deposit Requests</TabsTrigger>
            <TabsTrigger value="withdrawals">Withdrawal Requests</TabsTrigger>
          </TabsList>
          <TabsContent value="deposits">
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
                    {isClient && depositRequests.map((tx) => (
                    <TableRow key={tx.id}>
                        <TableCell className="font-medium">{tx.username}</TableCell>
                        <TableCell>{tx.amount.toLocaleString()}</TableCell>
                        <TableCell className="font-mono text-xs">{tx.transactionHash}</TableCell>
                        <TableCell className="text-right">
                        <ApprovePaymentDialog tx={tx} onApprove={handleDepositAction} />
                        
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
                                <AlertDialogAction onClick={() => handleDepositAction(tx.id, 'reject')} className='bg-destructive hover:bg-destructive/90'>Reject</AlertDialogAction>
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
                    ))}
                    {isClient && depositRequests.length === 0 && (
                        <TableRow>
                            <TableCell colSpan={4} className="text-center py-10">
                                No pending deposit requests.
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
          </TabsContent>
          <TabsContent value="withdrawals">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>User</TableHead>
                            <TableHead>Bank</TableHead>
                            <TableHead>Account Details</TableHead>
                            <TableHead>Amount (₦)</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                         {isClient && withdrawalRequests.map((tx) => (
                            <TableRow key={tx.id}>
                                <TableCell className="font-medium">{tx.username}</TableCell>
                                <TableCell>{tx.withdrawalDetails?.bankName}</TableCell>
                                <TableCell>
                                    <div className='flex items-center gap-1'>
                                        <span className='font-mono text-xs'>{tx.withdrawalDetails?.accountNumber} ({tx.withdrawalDetails?.accountName})</span>
                                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => copyToClipboard(tx.withdrawalDetails?.accountNumber || '', 'Account Number')}>
                                            <Copy className="h-3 w-3"/>
                                        </Button>
                                    </div>
                                </TableCell>
                                <TableCell>
                                     <div className='flex items-center gap-1'>
                                        <span>{Math.abs(tx.amount).toLocaleString()}</span>
                                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => copyToClipboard(Math.abs(tx.amount).toString(), 'Amount')}>
                                            <Copy className="h-3 w-3"/>
                                        </Button>
                                    </div>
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
                                                <AlertDialogTitle>Confirm Withdrawal?</AlertDialogTitle>
                                                <AlertDialogDescription>
                                                    Approving this will mark the request as complete. Ensure you have made the bank transfer before confirming. This cannot be undone.
                                                </AlertDialogDescription>
                                            </AlertDialogHeader>
                                            <AlertDialogFooter>
                                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                <AlertDialogAction onClick={() => handleWithdrawalAction(tx.id, 'approve')} className='bg-primary hover:bg-primary/90'>Approve</AlertDialogAction>
                                            </AlertDialogFooter>
                                        </AlertDialogContent>
                                    </AlertDialog>

                                    <RejectWithdrawalDialog tx={tx} onReject={handleWithdrawalAction} />

                                    <Link href={`/admin/messages/new?userId=${tx.userId}&subject=Regarding your withdrawal`}>
                                        <Button variant="ghost" size="icon">
                                            <MessageSquare className="h-5 w-5" />
                                            <span className="sr-only">Message User</span>
                                        </Button>
                                    </Link>
                                </TableCell>
                            </TableRow>
                         ))}
                         {isClient && withdrawalRequests.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center py-10">
                                    No pending withdrawal requests.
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
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
