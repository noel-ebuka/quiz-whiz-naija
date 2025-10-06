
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
import { Loader2, ShieldCheck, CheckCircle, MinusCircle, Search, Edit2 } from 'lucide-react';
import { SecurityGenerators } from '@/lib/security';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import type { User, Transaction } from '@/lib/types';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

const comprehensiveBanks = [
    // Traditional Commercial Banks
    { code: "044", name: "Access Bank", type: "COMMERCIAL" },
    { code: "063", name: "Access Bank (Diamond)", type: "COMMERCIAL" },
    { code: "035A", name: "ALAT by WEMA", type: "DIGITAL" },
    { code: "401", name: "ASO Savings and Loans", type: "MICROFINANCE" },
    { code: "023", name: "Citibank Nigeria", type: "COMMERCIAL" },
    { code: "050", name: "Ecobank Nigeria", type: "COMMERCIAL" },
    { code: "070", name: "Fidelity Bank", type: "COMMERCIAL" },
    { code: "011", name: "First Bank of Nigeria", type: "COMMERCIAL" },
    { code: "214", name: "First City Monument Bank", type: "COMMERCIAL" },
    { code: "058", name: "Guaranty Trust Bank", type: "COMMERCIAL" },
    { code: "030", name: "Heritage Bank", type: "COMMERCIAL" },
    { code: "301", name: "Jaiz Bank", type: "COMMERCIAL" },
    { code: "082", name: "Keystone Bank", type: "COMMERCIAL" },
    { code: "076", name: "Polaris Bank", type: "COMMERCIAL" },
    { code: "101", name: "Providus Bank", type: "COMMERCIAL" },
    { code: "221", name: "Stanbic IBTC Bank", type: "COMMERCIAL" },
    { code: "068", name: "Standard Chartered Bank", type: "COMMERCIAL" },
    { code: "232", name: "Sterling Bank", type: "COMMERCIAL" },
    { code: "100", name: "Suntrust Bank", type: "COMMERCIAL" },
    { code: "032", name: "Union Bank of Nigeria", type: "COMMERCIAL" },
    { code: "033", name: "United Bank For Africa", type: "COMMERCIAL" },
    { code: "215", name: "Unity Bank", type: "COMMERCIAL" },
    { code: "035", name: "Wema Bank", type: "COMMERCIAL" },
    { code: "057", name: "Zenith Bank", type: "COMMERCIAL" },

    // Major Fintechs & Digital Banks
    { code: "000015", name: "Kuda Bank", type: "FINTECH" },
    { code: "000016", name: "Moniepoint", type: "FINTECH" },
    { code: "000017", name: "OPay", type: "FINTECH" },
    { code: "000018", name: "Palmpay", type: "FINTECH" },
    { code: "000019", name: "Carbon", type: "FINTECH" },
    { code: "000020", name: "FairMoney", type: "FINTECH" },
    { code: "000021", name: "Branch", type: "FINTECH" },
    { code: "000022", name: "Paga", type: "FINTECH" },
    { code: "000023", name: "Chipper Cash", type: "FINTECH" },
    { code: "000024", name: "Piggyvest", type: "FINTECH" },
    { code: "50931", name: "Sparkle", type: "FINTECH" },
    { code: "090175", name: "VFD Microfinance Bank (VBank)", type: "MICROFINANCE" },


    // Microfinance Banks
    { code: "50013", name: "Accion Microfinance Bank", type: "MICROFINANCE" },
    { code: "50022", name: "Baobab Microfinance Bank", type: "MICROFINANCE" },
    { code: "50026", name: "Lapo Microfinance Bank", type: "MICROFINANCE" },
    { code: "50036", name: "Renmoney Microfinance Bank", type: "MICROFINANCE" },

    // Payment Service Banks (PSB)
    { code: "120001", name: "9PSB", type: "PSB" },
    { code: "120002", name: "MoneyMaster PSB", type: "PSB" },
    { code: "120003", name: "Hope PSB", type: "PSB" },
];

const popularBankCodes = [
    "044", "058", "033", "035", "057", "011", // Commercial
    "000015", "000016", "000017", "000018" // Kuda, Moniepoint, Opay, Palmpay
];


interface WithdrawalDialogProps {
  user: User;
  onWithdrawalRequest: () => void;
  children?: React.ReactNode;
}

const bankCategories = [
    { value: 'POPULAR', label: 'Popular', icon: '⭐' },
    { value: 'ALL', label: 'All Banks', icon: '🏦' },
    { value: 'COMMERCIAL', label: 'Commercial', icon: '💼' },
    { value: 'FINTECH', label: 'Fintech', icon: '📱' },
    { value: 'MICROFINANCE', label: 'Microfinance', icon: '💰' },
];

export function WithdrawalDialog({ user, onWithdrawalRequest, children }: WithdrawalDialogProps) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const [bankCode, setBankCode] = useState('');
  const [bankName, setBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [accountName, setAccountName] = useState('');
  
  const [amount, setAmount] = useState('1000');
  const [pin, setPin] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('POPULAR');
  
  const resetState = () => {
    setStep(1);
    setIsLoading(false);
    setBankCode('');
    setBankName('');
    setAccountNumber('');
    setAccountName('');
    setAmount('1000');
    setPin('');
    setSearchTerm('');
    setSelectedCategory('POPULAR');
  };

  const handleBankSelect = (bank: { code: string, name: string }) => {
    setBankCode(bank.code);
    setBankName(bank.name);
  };

  const handleDetailsSubmit = () => {
    if (accountNumber.length !== 10) {
        toast({ variant: 'destructive', title: 'Invalid Account Number', description: 'Account number must be 10 digits.' });
        return;
    }
    if (!bankCode) {
         toast({ variant: 'destructive', title: 'Bank Not Selected', description: 'Please select a bank.' });
        return;
    }
    if (!accountName.trim()) {
        toast({ variant: 'destructive', title: 'Account Name Required', description: 'Please enter the account holder name.' });
        return;
    }
     const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount < 1000) {
        toast({ variant: 'destructive', title: 'Invalid Amount', description: 'Minimum withdrawal is ₦1,000.' });
        return;
    }
    if (numAmount > user.balance) {
        toast({ variant: 'destructive', title: 'Insufficient Funds', description: 'Your balance is not enough for this withdrawal.' });
        return;
    }

    setStep(2);
  };
  
  const handleRequestWithdrawal = async () => {
    if (!user.transferPin) {
        toast({ variant: 'destructive', title: 'PIN Not Set', description: 'Please set up a transfer PIN in your settings first.' });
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
        const numAmount = parseFloat(amount);
        const newWithdrawalRequest: Transaction = {
            id: SecurityGenerators.generateTransactionId(),
            userId: user.id,
            username: user.username,
            amount: -numAmount, 
            type: 'Withdrawal',
            status: 'PENDING',
            createdAt: new Date().toISOString(),
            withdrawalDetails: {
                bankName: bankName,
                accountNumber,
                accountName: accountName.trim(),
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

  const filteredBanks = comprehensiveBanks
    .filter(bank => {
        let categoryMatch = true;
        if (selectedCategory === 'POPULAR') {
            categoryMatch = popularBankCodes.includes(bank.code);
        } else if (selectedCategory !== 'ALL') {
            categoryMatch = bank.type === selectedCategory;
        }

        const searchMatch = searchTerm.length > 0 
            ? bank.name.toLowerCase().includes(searchTerm.toLowerCase())
            : true;

        return categoryMatch && searchMatch;
    })
    .sort((a,b) => a.name.localeCompare(b.name));

  const trigger = children ? <div onClick={() => setOpen(true)} className="inline-block">{children}</div> : <Button><MinusCircle className="mr-2 h-4 w-4" />Request Withdrawal</Button>;

  return (
    <Dialog open={open} onOpenChange={(o) => {setOpen(o); if(!o) resetState()}}>
      <DialogTrigger asChild>
        {trigger}
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        {step === 1 && (
            <>
                <DialogHeader>
                    <DialogTitle>Request Withdrawal</DialogTitle>
                    <DialogDescription>Enter your withdrawal details. Minimum is ₦1,000.</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    <div className="flex overflow-x-auto space-x-2 pb-2 -mx-6 px-6">
                        {bankCategories.map(category => (
                            <Button
                                key={category.value}
                                onClick={() => setSelectedCategory(category.value)}
                                variant={selectedCategory === category.value ? 'default' : 'outline'}
                                size="sm"
                                className="h-auto py-1 px-3 whitespace-nowrap"
                            >
                                <span className="mr-2">{category.icon}</span>
                                <span>{category.label}</span>
                            </Button>
                        ))}
                    </div>
                    <div className="relative">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input 
                            placeholder="Search for your bank..." 
                            className="pl-8"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <ScrollArea className="h-40 rounded-md border p-2">
                        {filteredBanks.length > 0 ? (
                             filteredBanks.map(bank => (
                                <button
                                    key={bank.code}
                                    onClick={() => handleBankSelect(bank)}
                                    className={cn("w-full text-left p-2 rounded-md text-sm hover:bg-accent", bankCode === bank.code && "bg-accent font-semibold")}
                                >
                                    {bank.name}
                                </button>
                            ))
                        ) : (
                            <div className="text-center text-sm text-muted-foreground p-4">No banks found.</div>
                        )}
                    </ScrollArea>
                    
                    {bankName && (
                        <Alert variant="default" className="border-green-300 bg-green-50 text-green-800">
                           <AlertDescription>Selected Bank: <span className="font-semibold">{bankName}</span></AlertDescription>
                        </Alert>
                    )}

                    <div className="space-y-2">
                        <Label htmlFor="accountNumber">Account Number</Label>
                        <Input id="accountNumber" value={accountNumber} onChange={(e) => setAccountNumber(e.target.value)} maxLength={10} placeholder="0123456789" />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="accountName">Account Name</Label>
                        <Input id="accountName" value={accountName} onChange={(e) => setAccountName(e.target.value)} placeholder="e.g. John Doe" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="amount">Amount (₦)</Label>
                        <Input id="amount" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} min="1000" />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                    <Button onClick={handleDetailsSubmit} disabled={isLoading}>
                        Continue
                    </Button>
                </DialogFooter>
            </>
        )}
        {step === 2 && (
             <>
                <DialogHeader>
                    <DialogTitle>Confirm Details & Enter PIN</DialogTitle>
                    <DialogDescription>Please double-check the details below before confirming.</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    <Alert variant="default">
                        <ShieldCheck className="h-4 w-4" />
                        <AlertTitle>Confirm Withdrawal Details</AlertTitle>
                        <AlertDescription>
                           <p><strong>Bank:</strong> {bankName}</p>
                           <p><strong>Account Number:</strong> {accountNumber}</p>
                           <p><strong>Account Name:</strong> {accountName}</p>
                           <p className="font-bold text-lg mt-2">Amount: ₦{parseFloat(amount).toLocaleString()}</p>
                        </AlertDescription>
                    </Alert>
                    <Button variant="link" size="sm" className="p-0 h-auto" onClick={() => setStep(1)}>
                        <Edit2 className="mr-2 h-3 w-3" />
                        Edit Details
                    </Button>
                     <div className="space-y-2 pt-4">
                        <Label htmlFor="pin">Your 4-Digit PIN</Label>
                        <Input id="pin" type="password" maxLength={4} value={pin} onChange={(e) => setPin(e.target.value)} placeholder="••••" />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => setStep(1)}>Back</Button>
                    <Button onClick={handleRequestWithdrawal} disabled={isLoading}>
                         {isLoading && <Loader2 className="animate-spin mr-2" />}
                        Confirm Withdrawal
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
