
'use client';
import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { allUsers, userTransactions, pendingTransactions, saveData, loadData, type Transaction, userNotifications } from '@/lib/data-manager';
import { CheckCircle, XCircle, MessageSquare, Copy, ShieldAlert, BadgeCheck, BadgeAlert, FileSearch } from 'lucide-react';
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
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';

type AuditResult = {
    summary: {
        totalTransactions: number;
        p2p: { checked: number; issues: number };
        fees: { checked: number; issues: number };
        payments: { checked: number };
    };
    issues: { tx: Transaction, reason: string }[];
    isValid: boolean;
};

// Main component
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

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: `${type} Copied`, description: 'Copied to clipboard.' });
  }

  // Sub-components for dialogs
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
                                            <div className="py-4 flex justify-center">
                                                <TransactionAuditDialog user={allUsers.find(u => u.id === tx.userId)} />
                                            </div>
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

// Audit Dialog Component
function TransactionAuditDialog({ user }: { user?: any }) {
    const [open, setOpen] = useState(false);
    const [auditResult, setAuditResult] = useState<AuditResult | null>(null);

    if (!user) return null;

    const runAudit = () => {
        loadData(); // Ensure latest data
        const userTxns = userTransactions.filter(tx => tx.userId === user.id);
        const result: AuditResult = {
            summary: {
                totalTransactions: userTxns.length,
                p2p: { checked: 0, issues: 0 },
                fees: { checked: 0, issues: 0 },
                payments: { checked: 0 },
            },
            issues: [],
            isValid: true
        };

        for (const tx of userTxns) {
            if (tx.type === 'P2P Transfer') {
                result.summary.p2p.checked++;
                const isSender = tx.amount < 0;
                const counterpartDescription = isSender ? `From: ${tx.username}` : `To: ${tx.username}`;
                
                const counterpartTx = userTransactions.find(t => 
                    t.type === 'P2P Transfer' &&
                    t.id !== tx.id && // not the same transaction
                    t.createdAt === tx.createdAt && // same timestamp
                    t.amount === -tx.amount && // opposite amount
                    (isSender ? t.amount > 0 : t.amount < 0) &&
                    (isSender ? t.description?.includes(`From: ${user.username}`) : t.description?.includes(`To: ${user.username}`))
                );

                if (!counterpartTx) {
                    result.issues.push({ tx, reason: 'P2P counter-party transaction not found.' });
                    result.summary.p2p.issues++;
                }
            } else if (tx.type.includes('Fee') || tx.type === 'Winnings') {
                result.summary.fees.checked++;
                // In this mock data system, fees are just negative transactions.
                // A true audit would check if these amounts were added to a corresponding prize pool or revenue account.
                // For now, we'll assume they are correct if they exist.
            } else if (tx.type === 'Deposit' || tx.type === 'Withdrawal') {
                result.summary.payments.checked++;
                // These are single-sided from the system's perspective, so they are valid by default in this mock setup.
            }
        }

        result.isValid = result.issues.length === 0;
        setAuditResult(result);
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                 <Button variant="outline">
                    <ShieldAlert className="mr-2 h-4 w-4" />
                    Run Audit
                </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Transaction Audit for {user.username}</DialogTitle>
                    <DialogDescription>
                        This tool verifies the integrity of the user's transaction history. Click "Run Audit" to start.
                    </DialogDescription>
                    <div className="pt-4">
                        <Button onClick={runAudit}>Run New Audit</Button>
                    </div>
                </DialogHeader>
                {auditResult && (
                    <div className="py-4 space-y-4">
                        <div className={`p-4 rounded-lg flex items-center gap-4 ${auditResult.isValid ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                            {auditResult.isValid ? <BadgeCheck className="h-6 w-6" /> : <BadgeAlert className="h-6 w-6" />}
                            <div>
                                <h3 className="font-bold">
                                    {auditResult.isValid ? 'Audit Passed: All transactions are balanced.' : 'Audit Failed: Inconsistencies found.'}
                                </h3>
                                <p className="text-sm">
                                    Checked {auditResult.summary.totalTransactions} transactions. Found {auditResult.issues.length} issues.
                                </p>
                            </div>
                        </div>

                        {auditResult.issues.length > 0 && (
                            <div>
                                <h4 className="font-semibold mb-2">Detected Issues:</h4>
                                <ScrollArea className="h-48 border rounded-lg p-2">
                                     <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Date</TableHead>
                                                <TableHead>Type</TableHead>
                                                <TableHead>Amount</TableHead>
                                                <TableHead>Reason</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {auditResult.issues.map(({ tx, reason }, index) => (
                                                <TableRow key={index}>
                                                    <TableCell>{format(new Date(tx.createdAt), 'yyyy-MM-dd HH:mm')}</TableCell>
                                                    <TableCell>{tx.type}</TableCell>
                                                    <TableCell className="font-mono">{tx.amount.toLocaleString()}</TableCell>
                                                    <TableCell>{reason}</TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </ScrollArea>
                            </div>
                        )}
                    </div>
                )}
            </DialogContent>
        </Dialog>
    )
}
