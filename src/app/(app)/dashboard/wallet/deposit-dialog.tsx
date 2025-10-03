
'use client';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Terminal, AlertCircle, Copy, Check } from 'lucide-react';
import { Countdown } from '@/components/countdown';
import { isAfter } from 'date-fns';
import type { User, Transaction } from '@/lib/types';
import { pendingTransactions, saveData, userTransactions } from '@/lib/data-manager';
import { useToast } from '@/hooks/use-toast';


type DepositDialogProps = {
  user: User;
  onDepositSuccess: () => void;
  existingTransaction?: Transaction;
  children?: React.ReactNode;
};

export function DepositDialog({ user, onDepositSuccess, existingTransaction, children }: DepositDialogProps) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [amount, setAmount] = useState(existingTransaction?.amount || 500);
  const [hash, setHash] = useState(existingTransaction?.transactionHash || '');
  const [error, setError] = useState('');
  const [expiresAt, setExpiresAt] = useState<string | null>(existingTransaction?.expiresAt || null);
  const [sessionExpired, setSessionExpired] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    setIsClient(true);
    if(open && existingTransaction) {
        // If opening the dialog with an existing transaction, jump to step 2
        setStep(2);
        setAmount(existingTransaction.amount);
        setHash(existingTransaction.transactionHash || '');
        setExpiresAt(existingTransaction.expiresAt || null);
        setSessionExpired(existingTransaction.expiresAt ? isAfter(new Date(), new Date(existingTransaction.expiresAt)) : false);
    }
  }, [open, existingTransaction]);

  useEffect(() => {
    if (!expiresAt || !isClient) return;
    const interval = setInterval(() => {
        if(isAfter(new Date(), new Date(expiresAt))) {
            setSessionExpired(true);
            clearInterval(interval);
        }
    }, 1000);
    return () => clearInterval(interval);
  }, [expiresAt, isClient]);


  const handleInitiateDeposit = () => {
    if (amount < 500) {
      setError('Minimum deposit amount is ₦500.');
      return;
    }
    setError('');
    
    const newHash = `${user.username}_${Date.now()}_${amount}_${Array.from(crypto.getRandomValues(new Uint8Array(4))).map(b => b.toString(16).padStart(2, '0')).join('')}`;
    const newExpiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString();

    const newPendingTx: Transaction = {
        id: `tx-dep-${Date.now()}`,
        userId: user.id,
        username: user.username,
        amount: amount,
        type: 'Deposit',
        status: 'PENDING',
        createdAt: new Date().toISOString(),
        transactionHash: newHash,
        expiresAt: newExpiresAt,
    };
    userTransactions.unshift(newPendingTx);
    saveData();
    onDepositSuccess();
    
    setOpen(false);
    toast({
        title: 'Deposit Initiated',
        description: 'Please complete the payment from your transaction history.',
    });
  };
  
  const handleConfirmTransfer = () => {
     const txId = existingTransaction?.id;
     if(!txId) return;
     
     const txIndex = userTransactions.findIndex(t => t.id === txId);
     if (txIndex > -1) {
         userTransactions[txIndex].status = 'USER_CONFIRMED';
     }

     const newPendingAdminTx = {
        ...userTransactions[txIndex]
     };

    pendingTransactions.push(newPendingAdminTx);
    saveData();
    onDepositSuccess();
    setStep(3);
  };

  const handleCopy = () => {
    if(!hash) return;
    navigator.clipboard.writeText(hash);
    setIsCopied(true);
    toast({ title: 'Copied!', description: 'Transaction hash copied to clipboard.'});
    setTimeout(() => {
      setIsCopied(false);
    }, 2000);
  }
  
  const resetFlow = () => {
    if(!existingTransaction) {
        setStep(1);
        setAmount(500);
        setHash('');
        setError('');
        setExpiresAt(null);
        setSessionExpired(false);
    }
  }

  const trigger = children ? <div onClick={() => setOpen(true)} className="inline-block">{children}</div> : <Button>Deposit Funds</Button>;

  if (!isClient) {
    return children ? <div className="inline-block">{children}</div> : <Button>Deposit Funds</Button>;
  }

  return (
    <Dialog open={open} onOpenChange={(o) => {setOpen(o); if(!o) resetFlow()}}>
      <DialogTrigger asChild>
        {trigger}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        {step === 1 && (
          <>
            <DialogHeader>
              <DialogTitle>Initiate Deposit</DialogTitle>
              <DialogDescription>Enter the amount you wish to deposit. Minimum is ₦500.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="amount" className="text-right">
                  Amount (₦)
                </Label>
                <Input
                  id="amount"
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="col-span-3"
                  min="500"
                />
              </div>
              {error && <p className="text-sm text-destructive px-1">{error}</p>}
            </div>
            <DialogFooter>
              <Button type="button" onClick={handleInitiateDeposit}>
                Generate Payment Details
              </Button>
            </DialogFooter>
          </>
        )}
        {step === 2 && !sessionExpired &&(
          <>
            <DialogHeader>
              <DialogTitle>Complete Your Transfer</DialogTitle>
              <DialogDescription>
                Transfer ₦{amount.toLocaleString()} to the account below. Your session expires in{' '}
                {expiresAt && <Countdown to={expiresAt} />}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
                <div className='p-4 rounded-lg border bg-card'>
                    <p className="font-semibold">Bank Name: <span className='font-normal'>WEMA Bank</span></p>
                    <p className="font-semibold">Account Number: <span className='font-normal'>1234567890</span></p>
                    <p className="font-semibold">Account Name: <span className='font-normal'>QuizWhiz Naija Ltd.</span></p>
                </div>
              <Alert>
                <Terminal className="h-4 w-4" />
                <AlertTitle>Crucial Step!</AlertTitle>
                <AlertDescription>
                  You MUST include the following unique code in your bank transfer narration/description:
                  <div className="mt-2 p-2 rounded-md bg-muted font-mono text-sm break-all relative pr-10">
                    {hash}
                    <Button
                        size="icon"
                        variant="ghost"
                        className="absolute top-1/2 right-1 -translate-y-1/2 h-8 w-8"
                        onClick={handleCopy}
                    >
                        {isCopied ? <Check className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4" />}
                    </Button>
                  </div>
                </AlertDescription>
              </Alert>
            </div>
            <DialogFooter>
               <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="button" onClick={handleConfirmTransfer}>
                I Have Made The Transfer
              </Button>
            </DialogFooter>
          </>
        )}
         {step === 2 && sessionExpired &&(
          <>
            <DialogHeader>
                <DialogTitle className="flex items-center gap-2"><AlertCircle className="text-destructive" /> Session Expired</DialogTitle>
                <DialogDescription>Your payment session has expired. Please reopen the transaction from your wallet history.</DialogDescription>
            </DialogHeader>
            <DialogFooter>
                <Button type="button" onClick={() => setOpen(false)}>Close</Button>
            </DialogFooter>
          </>
        )}
        {step === 3 && (
            <>
            <DialogHeader>
              <DialogTitle>Awaiting Confirmation</DialogTitle>
              <DialogDescription>
                We have received your confirmation. An admin will verify your payment shortly.
              </DialogDescription>
            </DialogHeader>
            <div className="py-4 text-center">
                <p>Your wallet will be credited automatically upon approval.</p>
                <p className="text-muted-foreground text-sm">You can now close this window.</p>
            </div>
             <DialogFooter>
                <Button type="button" onClick={() => setOpen(false)}>Close</Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
