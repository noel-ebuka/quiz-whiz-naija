
'use client';
import { useState } from 'react';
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
import { useToast } from '@/hooks/use-toast';
import { allUsers, pendingTransactions, userTransactions, saveData } from '@/lib/data-manager';
import { Loader2, Banknote, ShieldCheck, CheckCircle } from 'lucide-react';
import { SecurityGenerators } from '@/lib/security';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import type { User, Transaction } from '@/lib/types';

interface WithdrawalDialogProps {
  user: User;
  onWithdrawalRequest: () => void;
  children?: React.ReactNode;
}

// Mock API function
async function verifyBankAccount(accountNumber: string, bankName: string): Promise<{ accountName: string }> {
    console.log(`Verifying account ${accountNumber} at ${bankName}...`);
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // In a real app, this would be a list of valid test accounts.
    // For this prototype, any 10-digit number is "valid".
    if (/^\d{10}$/.test(accountNumber)) {
        // Return a plausible-sounding name based on a simple hash of the account number
        const names = ["Adekunle Ciroma", "Fatima Bello", "Tunde Okoro", "Aisha Lawal"];
        const index = parseInt(accountNumber.slice(-1), 10) % names.length;
        return { accountName: names[index] };
    } else {
        throw new Error("Invalid account details provided.");
    }
}


export function WithdrawalDialog({ user, onWithdrawalRequest, children }: WithdrawalDialogProps) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  // Step 1 state
  const [bankName, setBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [verifiedAccountName, setVerifiedAccountName] = useState('');
  
  // Step 2 state
  const [amount, setAmount] = useState('1000');
  const [pin, setPin] = useState('');
  
  const resetState = () => {
    setStep(1);
    setIsLoading(false);
    setBankName('');
    setAccountNumber('');
    setVerifiedAccountName('');
    setAmount('1000');
    setPin('');
  };

  const handleVerifyAccount = async () => {
    if (accountNumber.length !== 10) {
        toast({ variant: 'destructive', title: 'Invalid Account Number', description: 'Account number must be 10 digits.' });
        return;
    }
    if (!bankName) {
         toast({ variant: 'destructive', title: 'Bank Name Required', description: 'Please select or enter a bank name.' });
        return;
    }

    setIsLoading(true);
    try {
        const { accountName } = await verifyBankAccount(accountNumber, bankName);
        setVerifiedAccountName(accountName);
        setStep(2);
    } catch (error: any) {
        toast({ variant: 'destructive', title: 'Verification Failed', description: error.message || 'Could not verify account details.' });
    }
    setIsLoading(false);
  };
  
  const handleRequestWithdrawal = async () => {
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount < 1000) {
        toast({ variant: 'destructive', title: 'Invalid Amount', description: 'Minimum withdrawal is ₦1,000.' });
        return;
    }
    if (numAmount > user.balance) {
        toast({ variant: 'destructive', title: 'Insufficient Funds', description: 'Your balance is not enough for this withdrawal.' });
        return;
    }
    if (pin.length !== 4) {
        toast({ variant: 'destructive', title: 'Invalid PIN', description: 'Please enter your 4-digit transfer PIN.' });
        return;
    }

    setIsLoading(true);

    const isPinValid = await SecurityGenerators.verifyPin(pin, user.transferPin!);
    if (!isPinValid) {
        toast({ variant: 'destructive', title: 'Incorrect PIN' });
        setIsLoading(false);
        return;
    }

    setTimeout(() => {
        const newWithdrawalRequest: Transaction = {
            id: SecurityGenerators.generateTransactionId(),
            userId: user.id,
            username: user.username,
            amount: numAmount,
            type: 'Withdrawal',
            status: 'PENDING',
            createdAt: new Date().toISOString(),
            withdrawalDetails: {
                bankName,
                accountNumber,
                accountName: verifiedAccountName,
            }
        };

        pendingTransactions.unshift(newWithdrawalRequest);
        userTransactions.unshift(newWithdrawalRequest);
        saveData();

        setStep(3);
        onWithdrawalRequest();
        setIsLoading(false);
    }, 1000);
  };

  const trigger = children ? <div onClick={() => setOpen(true)} className="inline-block">{children}</div> : <Button><MinusCircle className="mr-2 h-4 w-4" />Request Withdrawal</Button>;


  return (
    <Dialog open={open} onOpenChange={(o) => {setOpen(o); if(!o) resetState()}}>
      <DialogTrigger asChild>
        {trigger}
      </DialogTrigger>
      <DialogContent>
        {step === 1 && (
            <>
                <DialogHeader>
                    <DialogTitle>Request Withdrawal</DialogTitle>
                    <DialogDescription>Enter your bank details to start the withdrawal process.</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    <div className="space-y-2">
                        <Label htmlFor="bankName">Bank Name</Label>
                        <Input id="bankName" value={bankName} onChange={(e) => setBankName(e.target.value)} placeholder="e.g., WEMA Bank" />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="accountNumber">Account Number (10 digits)</Label>
                        <Input id="accountNumber" value={accountNumber} onChange={(e) => setAccountNumber(e.target.value)} maxLength={10} placeholder="0123456789" />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                    <Button onClick={handleVerifyAccount} disabled={isLoading || accountNumber.length !== 10 || !bankName}>
                        {isLoading && <Loader2 className="animate-spin mr-2" />}
                        Verify Account
                    </Button>
                </DialogFooter>
            </>
        )}
        {step === 2 && (
             <>
                <DialogHeader>
                    <DialogTitle>Confirm Details & Amount</DialogTitle>
                    <DialogDescription>Verify the account name and enter the amount you wish to withdraw.</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    <Alert variant="default" className="border-green-300 bg-green-50">
                        <ShieldCheck className="h-4 w-4 text-green-700" />
                        <AlertTitle className="text-green-800">Account Verified</AlertTitle>
                        <AlertDescription className="text-green-700">
                           <p>Bank: {bankName}</p>
                           <p>Account Number: {accountNumber}</p>
                           <p className="font-bold">Account Name: {verifiedAccountName}</p>
                        </AlertDescription>
                    </Alert>
                    <div className="space-y-2">
                        <Label htmlFor="amount">Amount (₦)</Label>
                        <Input id="amount" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} min="1000" />
                        <p className='text-xs text-muted-foreground'>Minimum withdrawal: ₦1,000</p>
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="pin">Your 4-Digit PIN</Label>
                        <Input id="pin" type="password" maxLength={4} value={pin} onChange={(e) => setPin(e.target.value)} placeholder="••••" />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => setStep(1)}>Back</Button>
                    <Button onClick={handleRequestWithdrawal} disabled={isLoading}>
                         {isLoading && <Loader2 className="animate-spin mr-2" />}
                        Request Withdrawal
                    </Button>
                </DialogFooter>
            </>
        )}
        {step === 3 && (
            <>
                 <DialogHeader className="text-center">
                    <div className="flex justify-center">
                        <CheckCircle className="h-12 w-12 text-green-500" />
                    </div>
                    <DialogTitle>Request Sent</DialogTitle>
                    <DialogDescription>Your withdrawal request for ₦{parseFloat(amount).toLocaleString()} has been sent for processing.</DialogDescription>
                </DialogHeader>
                <div className="py-4 text-center text-sm text-muted-foreground">
                    <p>You will be notified once an administrator approves it. This usually takes 1-2 business days.</p>
                </div>
                <DialogFooter>
                     <Button className="w-full" onClick={() => setOpen(false)}>Done</Button>
                </DialogFooter>
            </>
        )}
      </DialogContent>
    </Dialog>
  );
}
