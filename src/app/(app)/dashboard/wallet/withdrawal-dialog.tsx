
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
import { Loader2, Banknote, ShieldCheck, CheckCircle, MinusCircle } from 'lucide-react';
import { SecurityGenerators } from '@/lib/security';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import type { User, Transaction } from '@/lib/types';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const nigerianBanks = [
  { name: "Access Bank", code: "044" },
  { name: "Citibank", code: "023" },
  { name: "Ecobank Nigeria", code: "050" },
  { name: "Fidelity Bank", code: "070" },
  { name: "First Bank of Nigeria", code: "011" },
  { name: "First City Monument Bank (FCMB)", code: "214" },
  { name: "Guaranty Trust Bank (GTB)", code: "058" },
  { name: "Keystone Bank", code: "082" },
  { name: "Polaris Bank", code: "076" },
  { name: "Stanbic IBTC Bank", code: "221" },
  { name: "Standard Chartered Bank", code: "068" },
  { name: "Sterling Bank", code: "232" },
  { name: "Suntrust Bank", code: "100" },
  { name: "Union Bank of Nigeria", code: "032" },
  { name: "United Bank for Africa (UBA)", code: "033" },
  { name: "Unity Bank", code: "215" },
  { name: "Wema Bank", code: "035" },
  { name: "Zenith Bank", code: "057" },
];

async function verifyBankAccount(accountNumber: string, bankCode: string): Promise<{ accountName: string }> {
    console.log(`Verifying account ${accountNumber} with bank code ${bankCode}...`);
    
    // IMPORTANT: Replace 'YOUR_BEARER_TOKEN' with your actual secret key,
    // preferably by calling a secure backend endpoint instead of exposing it here.
    const bearerToken = 'YOUR_BEARER_TOKEN'; 

    const headers = new Headers({
        'Authorization': `Bearer ${bearerToken}`,
        'Content-Type': 'application/json'
    });
    
    // This API call will likely fail without a valid token.
    // This is for demonstration of the structure.
    const response = await fetch(`https://nubapi.com/api/verify?account_number=${accountNumber}&bank_code=${bankCode}`, {
        method: 'GET',
        headers: headers
    });

    if (!response.ok) {
        // If the API returns a 401, it's an authentication error.
        if (response.status === 401) {
             console.error("API Authentication Failed: The provided Bearer Token is invalid or missing.");
             throw new Error("Account verification service is currently unavailable. Please contact support.");
        }
        const errorData = await response.json().catch(() => ({ message: "An unknown verification error occurred." }));
        throw new Error(errorData.message || `Bank verification failed with status: ${response.status}`);
    }

    const data = await response.json();
    
    if (data && data.account_name) {
        return { accountName: data.account_name };
    } else {
        throw new Error("Could not retrieve account name from the verification service.");
    }
}


export function WithdrawalDialog({ user, onWithdrawalRequest, children }: WithdrawalDialogProps) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  // Step 1 state
  const [bankCode, setBankCode] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [verifiedAccountName, setVerifiedAccountName] = useState('');
  
  // Step 2 state
  const [amount, setAmount] = useState('1000');
  const [pin, setPin] = useState('');
  
  const resetState = () => {
    setStep(1);
    setIsLoading(false);
    setBankCode('');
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
    if (!bankCode) {
         toast({ variant: 'destructive', title: 'Bank Not Selected', description: 'Please select a bank.' });
        return;
    }

    setIsLoading(true);
    try {
        const { accountName } = await verifyBankAccount(accountNumber, bankCode);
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
        const bank = nigerianBanks.find(b => b.code === bankCode);
        const newWithdrawalRequest: Transaction = {
            id: SecurityGenerators.generateTransactionId(),
            userId: user.id,
            username: user.username,
            amount: numAmount,
            type: 'Withdrawal',
            status: 'PENDING',
            createdAt: new Date().toISOString(),
            withdrawalDetails: {
                bankName: bank ? bank.name : 'Unknown Bank',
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
                        <Select onValueChange={setBankCode} value={bankCode}>
                          <SelectTrigger id="bankName">
                            <SelectValue placeholder="Select a bank" />
                          </SelectTrigger>
                          <SelectContent>
                            {nigerianBanks.map(bank => (
                              <SelectItem key={bank.code} value={bank.code}>{bank.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="accountNumber">Account Number (10 digits)</Label>
                        <Input id="accountNumber" value={accountNumber} onChange={(e) => setAccountNumber(e.target.value)} maxLength={10} placeholder="0123456789" />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                    <Button onClick={handleVerifyAccount} disabled={isLoading || accountNumber.length !== 10 || !bankCode}>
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
                           <p>Bank: {nigerianBanks.find(b => b.code === bankCode)?.name}</p>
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
