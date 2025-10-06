
'use client';

import React, { useState, useRef, useCallback } from 'react';
import * as htmlToImage from 'html-to-image';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Download, CheckCircle, XCircle } from 'lucide-react';
import type { Transaction, User } from '@/lib/types';
import { format } from 'date-fns';
import { Icons } from './icons';
import { Badge } from './ui/badge';

interface ReceiptDialogProps {
  transaction: Transaction;
  user: User;
  allUsers: User[];
  children: React.ReactNode;
}

export function ReceiptDialog({ transaction, user, allUsers, children }: ReceiptDialogProps) {
  const { toast } = useToast();
  const cardRef = useRef<HTMLDivElement>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownloadImage = useCallback(() => {
    if (!cardRef.current) {
      return;
    }
    setIsDownloading(true);
    htmlToImage.toPng(cardRef.current, { cacheBust: true, pixelRatio: 2 })
      .then((dataUrl) => {
        const link = document.createElement('a');
        link.download = `quizwhiz-receipt-${transaction.id}.png`;
        link.href = dataUrl;
        link.click();
        toast({ title: 'Receipt Downloaded', description: 'Your transaction receipt has been saved.' });
      })
      .catch((err) => {
        console.error('Oops, something went wrong!', err);
        toast({ variant: 'destructive', title: 'Download Failed', description: 'Could not generate the image. Please try again.' });
      })
      .finally(() => {
        setIsDownloading(false);
      });
  }, [cardRef, transaction.id, toast]);

  const isSender = transaction.type === 'P2P Transfer' && user.id === transaction.senderId;
  const isReceiver = transaction.type === 'P2P Transfer' && user.id === transaction.receiverId;

  let counterparty: User | undefined;
  if (transaction.type === 'P2P Transfer') {
    const counterpartyId = isSender ? transaction.receiverId : transaction.senderId;
    counterparty = allUsers.find(u => u.id === counterpartyId);
  }

  const receiptDetails = {
    title: `Transaction Receipt`,
    status: transaction.status,
    statusColor: transaction.status === 'COMPLETED' ? 'bg-green-500' : transaction.status === 'REJECTED' ? 'bg-red-500' : 'bg-yellow-500',
    statusIcon: transaction.status === 'COMPLETED' ? <CheckCircle className="h-4 w-4" /> : <XCircle className="h-4 w-4" />,
    date: format(new Date(transaction.createdAt), 'MMM d, yyyy, h:mm a'),
    amount: `₦${Math.abs(transaction.amount).toLocaleString()}`,
    type: transaction.type,
    reference: transaction.id,
    fromName: isSender ? user.username : (counterparty ? counterparty.username : 'QuizWhiz Platform'),
    fromId: isSender ? user.accountId : (transaction.type === 'Deposit' ? 'EXTERNAL' : 'PLATFORM'),
    toName: isReceiver ? user.username : (counterparty ? counterparty.username : (transaction.type === 'Withdrawal' ? 'EXTERNAL' : user.username)),
    toId: isReceiver ? user.accountId : (counterparty ? counterparty.accountId : (transaction.type === 'Withdrawal' ? transaction.withdrawalDetails?.accountNumber : user.accountId)),
    description: transaction.description || 'N/A'
  };

  return (
    <>
      <div className="fixed -left-[9999px] top-0">
        <ReceiptCard ref={cardRef} details={receiptDetails} />
      </div>
      <Dialog>
        <DialogTrigger asChild>{children}</DialogTrigger>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Transaction Receipt</DialogTitle>
            <DialogDescription>
              Here are the details for your transaction. You can download this receipt as an image.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <div className="border rounded-lg overflow-hidden">
                <ReceiptCard details={receiptDetails} />
            </div>
          </div>
          <DialogFooter>
            <Button className="w-full" onClick={handleDownloadImage} disabled={isDownloading}>
              {isDownloading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}
              Download Receipt
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

interface ReceiptCardProps {
  details: {
    title: string;
    status: string;
    statusColor: string;
    statusIcon: React.ReactNode;
    date: string;
    amount: string;
    type: string;
    reference: string;
    fromName: string;
    fromId?: string;
    toName: string;
    toId?: string;
    description: string;
  };
}

const ReceiptCard = React.forwardRef<HTMLDivElement, ReceiptCardProps>(
  ({ details }, ref) => {
    return (
      <div
        ref={ref}
        className="w-[380px] bg-card text-card-foreground p-6 flex flex-col font-sans border"
      >
        <div className="flex items-center justify-between pb-4 border-b">
          <div className="flex items-center gap-2">
            <Icons.logo className="h-8 w-8 text-primary" />
            <h1 className="text-xl font-bold tracking-wider">QuizWhiz Naija</h1>
          </div>
          <div className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1 text-white ${details.statusColor}`}>
              {details.statusIcon}
              <span>{details.status}</span>
          </div>
        </div>
        
        <div className="text-center my-8">
            <p className="text-sm text-muted-foreground">{details.type}</p>
            <p className="text-4xl font-bold">{details.amount}</p>
            <p className="text-xs text-muted-foreground mt-1">{details.date}</p>
        </div>

        <div className="space-y-3 text-sm">
            <div className="flex justify-between">
                <span className="text-muted-foreground">From:</span>
                <span className="font-medium text-right">{details.fromName}<br/><span className="text-xs text-muted-foreground font-mono">{details.fromId}</span></span>
            </div>
             <div className="flex justify-between">
                <span className="text-muted-foreground">To:</span>
                <span className="font-medium text-right">{details.toName}<br/><span className="text-xs text-muted-foreground font-mono">{details.toId}</span></span>
            </div>
            <div className="flex justify-between">
                <span className="text-muted-foreground">Description:</span>
                <span className="font-medium text-right">{details.description}</span>
            </div>
        </div>

        <div className="border-t mt-6 pt-4 text-xs text-muted-foreground text-center">
            <p>Transaction ID: <span className="font-mono">{details.reference}</span></p>
            <p className="mt-2">&copy; {new Date().getFullYear()} QuizWhiz Naija. Thank you!</p>
        </div>
      </div>
    );
  }
);
ReceiptCard.displayName = 'ReceiptCard';
