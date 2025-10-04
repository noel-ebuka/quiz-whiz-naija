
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
import { allUsers, userTransactions, saveData, type User, type Transaction, type P2PTransaction, userNotifications } from '@/lib/data-manager';
import { ArrowUpRight, Loader2, Search } from 'lucide-react';
import { SecurityGenerators } from '@/lib/security';
import { PinSetupDialog } from './pin-setup-dialog';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

type SendMoneyDialogProps = {
  user: User;
  onTransferSuccess: () => void;
};

type Recipient = {
    id: string;
    name: string;
    accountId: string;
}

export function SendMoneyDialog({ user, onTransferSuccess }: SendMoneyDialogProps) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [recipient, setRecipient] = useState<Recipient | null>(null);
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [pin, setPin] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const [showPinSetup, setShowPinSetup] = useState(false);
  const [riskIndicator, setRiskIndicator] = useState<{level: string, message: string} | null>(null);


  const resetState = () => {
    setStep(1);
    setRecipient(null);
    setAmount('');
    setDescription('');
    setPin('');
    setSearchQuery('');
    setIsLoading(false);
    setRiskIndicator(null);
  };

  const handleSearchRecipient = () => {
    const upperCaseQuery = searchQuery.toUpperCase();
    if (!SecurityGenerators.validateAccountId(upperCaseQuery)) {
        toast({ variant: 'destructive', title: 'Invalid Account ID', description: 'Please enter a valid 10-digit account ID.' });
        return;
    }

    setIsLoading(true);
    setTimeout(() => { // Simulate API call
        const foundUser = allUsers.find(u => u.accountId === upperCaseQuery && u.id !== user.id);
        if (foundUser) {
            setRecipient({ id: foundUser.id, name: foundUser.name || foundUser.username, accountId: foundUser.accountId! });
            setStep(2);
        } else {
            toast({ variant: 'destructive', title: 'User Not Found', description: 'No user found with that account ID.' });
        }
        setIsLoading(false);
    }, 500);
  };
  
  const handleAmountChange = (newAmount: string) => {
    setAmount(newAmount);
    assessRisk(parseFloat(newAmount));
  }
  
  const assessRisk = (numAmount: number) => {
    if (isNaN(numAmount) || numAmount <= 0) {
        setRiskIndicator(null);
        return;
    }

    let riskLevel = 'low';
    let message = 'Standard transfer amount';

    if (numAmount > 40000) {
        riskLevel = 'high';
        message = 'Large transfer may require verification';
    } else if (user.balance > 0 && numAmount > user.balance * 0.7) {
        riskLevel = 'medium';
        message = 'Transferring a significant portion of your balance';
    }
    
    setRiskIndicator({ level: riskLevel, message });
  };


  const handleProceedToPin = () => {
    const numericAmount = parseFloat(amount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
        toast({ variant: 'destructive', title: 'Invalid Amount', description: 'Please enter a valid amount.' });
        return;
    }
    if (numericAmount > user.balance) {
        toast({ variant: 'destructive', title: 'Insufficient Funds', description: 'You do not have enough balance for this transfer.' });
        return;
    }
    if (!user.transferPin) {
        setShowPinSetup(true);
        return;
    }
    setStep(3);
  };

  const handleConfirmTransfer = async () => {
    if (pin.length !== 4) {
      toast({ variant: 'destructive', title: 'Invalid PIN', description: 'Please enter your 4-digit PIN.' });
      return;
    }
    setIsLoading(true);

    const isPinValid = await SecurityGenerators.verifyPin(pin, user.transferPin!);
    if (!isPinValid) {
        toast({ variant: 'destructive', title: 'Incorrect PIN', description: 'The PIN you entered is incorrect.' });
        setIsLoading(false);
        return;
    }

    // Simulate transfer
    setTimeout(() => {
        const senderIndex = allUsers.findIndex(u => u.id === user.id);
        const receiverIndex = allUsers.findIndex(u => u.id === recipient!.id);
        const numericAmount = parseFloat(amount);

        if (senderIndex !== -1 && receiverIndex !== -1) {
            const sender = allUsers[senderIndex];
            const receiver = allUsers[receiverIndex];

            sender.balance -= numericAmount;
            receiver.balance += numericAmount;

            const p2pTransaction: P2PTransaction = {
                id: SecurityGenerators.generateTransactionId(),
                senderId: user.id,
                receiverId: recipient!.id,
                senderAccountId: user.accountId!,
                receiverAccountId: recipient!.accountId,
                amount: numericAmount,
                status: 'COMPLETED',
                description,
                createdAt: new Date().toISOString(),
                completedAt: new Date().toISOString()
            };
            
            const senderTx: Transaction = {
                 id: `tx-${p2pTransaction.id}-s`,
                 userId: user.id,
                 amount: -numericAmount,
                 type: 'P2P Transfer',
                 status: 'COMPLETED',
                 createdAt: new Date().toISOString(),
                 username: user.username,
                 description: `To: ${recipient!.name}`
            }
            const receiverTx: Transaction = {
                 id: `tx-${p2pTransaction.id}-r`,
                 userId: recipient!.id,
                 amount: numericAmount,
                 type: 'P2P Transfer',
                 status: 'COMPLETED',
                 createdAt: new Date().toISOString(),
                 username: receiver.username,
                 description: `From: ${user.name || user.username}`
            }
            userTransactions.unshift(senderTx, receiverTx);

            // Create notifications
            const senderNotification = {
                id: `notif-send-${p2pTransaction.id}`,
                userId: user.id,
                title: 'Transfer Successful',
                message: `You have successfully sent ₦${numericAmount.toLocaleString()} to ${recipient!.name}.`,
                read: false,
                createdAt: new Date().toISOString()
            };
            const receiverNotification = {
                id: `notif-receive-${p2pTransaction.id}`,
                userId: recipient!.id,
                title: "You've Received Money!",
                message: `You have received ₦${numericAmount.toLocaleString()} from ${user.name || user.username}.`,
                read: false,
                createdAt: new Date().toISOString()
            };
            userNotifications.unshift(senderNotification, receiverNotification);


            saveData();
            toast({ title: 'Transfer Successful!', description: `You have sent ₦${numericAmount.toLocaleString()} to ${recipient!.name}.` });
            onTransferSuccess();
            setOpen(false);
        } else {
             toast({ variant: 'destructive', title: 'Transfer Failed', description: 'An error occurred. Please try again.' });
        }
        setIsLoading(false);
    }, 1000);
  };
  
  const RiskIndicator = () => {
    if (!riskIndicator) return null;
    
    const styles: {[key: string]: string} = {
        low: 'bg-green-100 border-green-300 text-green-800',
        medium: 'bg-yellow-100 border-yellow-300 text-yellow-800',
        high: 'bg-red-100 border-red-300 text-red-800'
    };

    return (
        <div className={`p-3 rounded-lg border text-sm ${styles[riskIndicator.level]}`}>
            <p>{riskIndicator.message}</p>
        </div>
    );
  };

  return (
    <>
      <Dialog open={open} onOpenChange={(o) => {setOpen(o); if(!o) resetState()}}>
        <DialogTrigger asChild>
           <Button variant="ghost" className="flex flex-col h-auto gap-2">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <ArrowUpRight className="text-primary"/>
                </div>
                <span className="text-xs text-muted-foreground">Send to User</span>
            </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Send Money</DialogTitle>
            <DialogDescription>
              {step === 1 && "Enter the recipient's 10-digit Account ID."}
              {step === 2 && `Enter the amount to send to ${recipient?.name}.`}
              {step === 3 && 'Confirm the transfer with your PIN.'}
            </DialogDescription>
          </DialogHeader>

          {step === 1 && (
            <div className="grid gap-4 py-4">
              <Label htmlFor="account-id">Recipient Account ID</Label>
              <div className="flex gap-2">
                <Input
                  id="account-id"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="e.g. AB123CD456"
                  maxLength={10}
                  disabled={isLoading}
                />
                <Button onClick={handleSearchRecipient} disabled={isLoading || searchQuery.length !== 10}>
                  {isLoading ? <Loader2 className="animate-spin" /> : <Search />}
                </Button>
              </div>
            </div>
          )}
          
          {step === 2 && recipient && (
            <div className="space-y-4 py-4">
                 <Alert>
                    <AlertTitle>Recipient: {recipient.name}</AlertTitle>
                    <AlertDescription>Account ID: {recipient.accountId}</AlertDescription>
                </Alert>
                <div className="space-y-2">
                    <Label htmlFor="amount">Amount (₦)</Label>
                    <Input id="amount" type="number" value={amount} onChange={(e) => handleAmountChange(e.target.value)} />
                </div>
                <RiskIndicator />
                <div className="space-y-2">
                    <Label htmlFor="description">Description (Optional)</Label>
                    <Input id="description" value={description} onChange={(e) => setDescription(e.target.value)} />
                </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4 py-4">
                <div className="p-4 rounded-lg border">
                    <div className="flex justify-between text-sm"><span>To:</span><span className="font-medium">{recipient?.name}</span></div>
                    <div className="flex justify-between text-sm"><span>Amount:</span><span className="font-medium">₦{parseFloat(amount).toLocaleString()}</span></div>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="pin">Enter Your 4-Digit PIN</Label>
                    <Input id="pin" type="password" maxLength={4} value={pin} onChange={(e) => setPin(e.target.value)} placeholder="••••" />
                </div>
            </div>
          )}

          <DialogFooter>
            {step === 2 && <Button variant="outline" onClick={() => setStep(1)}>Back</Button>}
            {step === 2 && <Button onClick={handleProceedToPin}>Continue</Button>}
            {step === 3 && <Button variant="outline" onClick={() => setStep(2)}>Back</Button>}
            {step === 3 && <Button onClick={handleConfirmTransfer} disabled={isLoading}>{isLoading ? <Loader2 className="animate-spin mr-2" /> : null} Confirm Transfer</Button>}
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <PinSetupDialog
        user={user}
        isOpen={showPinSetup}
        onOpenChange={setShowPinSetup}
        onSuccess={() => {
            const updatedUser = allUsers.find(u => u.id === user.id);
            if(updatedUser) {
                user.transferPin = updatedUser.transferPin;
                handleProceedToPin();
            }
        }}
      />
    </>
  );
}
