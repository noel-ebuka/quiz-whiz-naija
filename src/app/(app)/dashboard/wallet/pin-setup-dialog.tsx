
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
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { SecurityGenerators } from '@/lib/security';
import { allUsers, saveData } from '@/lib/data-manager';
import { Loader2 } from 'lucide-react';
import type { User } from '@/lib/types';

interface PinSetupDialogProps {
  user: User;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function PinSetupDialog({ user, isOpen, onOpenChange, onSuccess }: PinSetupDialogProps) {
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSetupPin = async () => {
    if (pin.length !== 4 || !/^\d+$/.test(pin)) {
      toast({ variant: 'destructive', title: 'Invalid PIN', description: 'Your PIN must be 4 digits.' });
      return;
    }
    if (pin !== confirmPin) {
      toast({ variant: 'destructive', title: 'PINs Do Not Match', description: 'Please enter the same PIN in both fields.' });
      return;
    }
    if (SecurityGenerators.isWeakPin(pin)) {
      toast({
        variant: 'destructive',
        title: 'Weak PIN',
        description: 'Please choose a stronger PIN. Avoid sequences or repeated numbers.',
      });
      return;
    }

    setIsLoading(true);

    // Simulate hashing the PIN
    const hashedPin = await SecurityGenerators.hashPin(pin);

    // Update user data
    const userIndex = allUsers.findIndex(u => u.id === user.id);
    if (userIndex !== -1) {
      allUsers[userIndex].transferPin = hashedPin;
      allUsers[userIndex].pinAttempts = 0;
      allUsers[userIndex].pinLockedUntil = null;
      saveData();
    }
    
    setIsLoading(false);
    toast({ title: 'PIN Setup Successful!', description: 'You can now send money to other users.' });
    onSuccess();
    onOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Set Up Your Transfer PIN</DialogTitle>
          <DialogDescription>
            You need a 4-digit PIN to secure your transfers. This is different from your password.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="pin">New 4-Digit PIN</Label>
            <Input
              id="pin"
              type="password"
              maxLength={4}
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="••••"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirm-pin">Confirm PIN</Label>
            <Input
              id="confirm-pin"
              type="password"
              maxLength={4}
              value={confirmPin}
              onChange={(e) => setConfirmPin(e.target.value)}
              placeholder="••••"
            />
          </div>
        </div>
        <DialogFooter>
            <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSetupPin} disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Set PIN
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
