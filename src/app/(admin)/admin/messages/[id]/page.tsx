

'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { notFound, useParams } from 'next/navigation';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { userMessages, userNotifications, saveData, loadData } from '@/lib/data-manager';
import { mockAdminUser } from '@/lib/placeholder-data';
import { format } from 'date-fns';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Send, ArrowLeft } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import type { Message } from '@/lib/types';


export default function MessageConversationPage() {
  const params = useParams();
  const [message, setMessage] = useState<Message | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(true);
  const [reply, setReply] = useState('');
  const { toast } = useToast();

  useEffect(() => {
    loadData();
    const messageId = params.id as string;
    if (messageId) {
        const currentMessage = userMessages.find(m => m.id === messageId);
        setMessage(currentMessage);
    }
    setIsLoading(false);
  }, [params]);

  if (isLoading) {
    return <div className="flex h-full items-center justify-center"><LoadingSpinner /></div>
  }

  if (!message) {
    return <div className="flex h-full items-center justify-center text-muted-foreground">Select a message to view the conversation.</div>;
  }

  const handleReply = () => {
    if (!reply.trim()) return;

    const newReply = {
      from: 'admin' as 'admin' | 'user',
      body: reply,
      createdAt: new Date().toISOString(),
    };
    
    const messageIndex = userMessages.findIndex(m => m.id === params.id);
    if (messageIndex > -1) {
        const updatedMessage = {
            ...userMessages[messageIndex],
            replies: [...userMessages[messageIndex].replies, newReply]
        };
        userMessages[messageIndex] = updatedMessage;
        
        setMessage(updatedMessage);

        const notification = {
            id: `notif-${Date.now()}`,
            userId: updatedMessage.userId,
            title: `You have a new reply from Admin`,
            message: `A new reply has been posted in your conversation about "${updatedMessage.subject}".`,
            read: false,
            createdAt: new Date().toISOString(),
        };
        userNotifications.unshift(notification);

        saveData();

        toast({
            title: 'Reply Sent!',
            description: 'The user has been notified of your reply.',
        });
    }

    setReply('');
  }

  return (
    <Card className="h-full flex flex-col">
        <CardHeader className="border-b">
            <div className="flex items-center gap-3">
                <Link href="/admin/messages" className="md:hidden">
                    <Button variant="ghost" size="icon">
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                </Link>
                <Avatar>
                    <AvatarImage src={message.userAvatar} alt={`@${message.username}`} />
                    <AvatarFallback>{message.username.charAt(0).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div>
                    <CardTitle>{message.username}</CardTitle>
                    <CardDescription>{message.subject}</CardDescription>
                </div>
            </div>
        </CardHeader>
        <CardContent className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Original Message */}
            <div className="flex items-start gap-4">
                <Avatar>
                    <AvatarImage src={message.userAvatar} alt={`@${message.username}`} />
                    <AvatarFallback>{message.username.charAt(0).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="flex-1 space-y-1">
                    <div className="p-3 rounded-lg bg-muted text-sm max-w-[80%]">
                        <p className="font-semibold">{message.username}</p>
                        <p>{message.body}</p>
                        <p className="text-xs text-muted-foreground mt-1 text-right">{format(new Date(message.createdAt), "MMM d, h:mm a")}</p>
                    </div>
                </div>
            </div>
            {/* Replies */}
            {message.replies.map((r, index) => (
                <div key={index} className={`flex items-start gap-4 ${r.from === 'admin' ? 'justify-end' : ''}`}>
                    {r.from === 'user' && (
                    <Avatar>
                        <AvatarImage src={message.userAvatar} alt={`@${message.username}`} />
                        <AvatarFallback>{message.username.charAt(0).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    )}
                    <div className={`p-3 rounded-lg text-sm max-w-[80%] ${r.from === 'admin' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                        <p className={`font-semibold`}>{r.from === 'admin' ? mockAdminUser.username : message.username}</p>
                        <p>{r.body}</p>
                        <p className="text-xs mt-1 text-right">{format(new Date(r.createdAt), "h:mm a")}</p>
                    </div>
                    {r.from === 'admin' && (
                    <Avatar>
                        <AvatarImage src={`https://avatar.vercel.sh/${mockAdminUser.username}.png`} alt={`@${mockAdminUser.username}`} />
                        <AvatarFallback>{mockAdminUser.username.charAt(0).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    )}
                </div>
            ))}
        </CardContent>
        <CardFooter className="flex items-start gap-4 border-t pt-6">
             <Avatar>
                <AvatarImage src={`https://avatar.vercel.sh/${mockAdminUser.username}.png`} alt={`@${mockAdminUser.username}`} />
                <AvatarFallback>{mockAdminUser.username.charAt(0).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div className="w-full grid gap-2">
                <Textarea
                    placeholder="Type your reply here..."
                    value={reply}
                    onChange={(e) => setReply(e.target.value)}
                    rows={3}
                />
                <Button onClick={handleReply} className="self-end" disabled={!reply.trim()}>
                    <Send className="mr-2 h-4 w-4" />
                    Send Reply
                </Button>
            </div>
        </CardFooter>
    </Card>
  );
}
