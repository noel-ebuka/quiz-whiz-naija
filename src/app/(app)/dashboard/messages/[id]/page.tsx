

'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { notFound, useParams } from 'next/navigation';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { userMessages, allUsers, saveData } from '@/lib/data-manager';
import { format } from 'date-fns';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Send, ArrowLeft } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { User, Message } from '@/lib/types';

export default function MessageConversationPage() {
  const params = useParams();
  const { toast } = useToast();
  
  const [message, setMessage] = useState<Message | undefined>(undefined);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [reply, setReply] = useState('');

  useEffect(() => {
    const userId = localStorage.getItem('loggedInUserId');
    const messageId = params.id as string;
    
    if (userId && messageId) {
      const user = allUsers.find(u => u.id === userId);
      setCurrentUser(user || null);

      const messageIndex = userMessages.findIndex(m => m.id === messageId && m.userId === userId);
      
      if (messageIndex > -1) {
        const currentMessage = userMessages[messageIndex];
        
        if (!currentMessage.isRead) {
            userMessages[messageIndex].isRead = true;
            saveData();
        }
        setMessage(currentMessage);
      }
    }
  }, [params]);

  if (!message || !currentUser) {
    return <div className="flex h-full items-center justify-center text-muted-foreground">Select a message to view the conversation.</div>;
  }
  
  const handleReply = () => {
    if (!reply.trim()) return;

    const newReply = {
      from: 'user' as 'user' | 'admin',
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
        saveData();

        toast({
            title: 'Reply Sent!',
            description: 'The admin team has been notified of your reply.',
        });
    }

    setReply('');
  }

  const adminUser = allUsers.find(u => u.isAdmin);

  return (
    <Card className="h-full flex flex-col">
        <CardHeader className="border-b">
            <div className="flex items-center gap-3">
                <Link href="/dashboard/messages" className="md:hidden">
                    <Button variant="ghost" size="icon">
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                </Link>
                <Avatar>
                    <AvatarImage src={`https://avatar.vercel.sh/${adminUser?.username}.png`} alt="Admin" />
                    <AvatarFallback>A</AvatarFallback>
                </Avatar>
                <div>
                    <CardTitle>Admin</CardTitle>
                    <CardDescription>{message.subject}</CardDescription>
                </div>
            </div>
        </CardHeader>
        <CardContent className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Original Message */}
            <div className={`flex items-start gap-4 justify-end`}>
                <div className={`p-3 rounded-lg text-sm max-w-[80%] bg-primary text-primary-foreground`}>
                    <p className={`font-semibold`}>{currentUser.username}</p>
                    <p>{message.body}</p>
                    <p className="text-xs mt-1 text-right">{format(new Date(message.createdAt), "MMM d, h:mm a")}</p>
                </div>
                <Avatar>
                    <AvatarImage src={`https://avatar.vercel.sh/${currentUser.username}.png`} alt={`@${currentUser.username}`} />
                    <AvatarFallback>{currentUser.username.charAt(0).toUpperCase()}</AvatarFallback>
                </Avatar>
            </div>
            {/* Replies */}
            {message.replies.map((r, index) => (
                <div key={index} className={`flex items-start gap-4 ${r.from === 'user' ? 'justify-end' : ''}`}>
                    {r.from === 'admin' && adminUser && (
                    <Avatar>
                        <AvatarImage src={`https://avatar.vercel.sh/${adminUser.username}.png`} alt={`@${adminUser.username}`} />
                        <AvatarFallback>{adminUser.username.charAt(0).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    )}
                    <div className={`p-3 rounded-lg text-sm max-w-[80%] ${r.from === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                        <p className={`font-semibold`}>{r.from === 'user' ? currentUser.username : (adminUser?.username || 'Admin')}</p>
                        <p>{r.body}</p>
                        <p className="text-xs mt-1 text-right">{format(new Date(r.createdAt), "h:mm a")}</p>
                    </div>
                    {r.from === 'user' && (
                    <Avatar>
                        <AvatarImage src={`https://avatar.vercel.sh/${currentUser.username}.png`} alt={`@${currentUser.username}`} />
                        <AvatarFallback>{currentUser.username.charAt(0).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    )}
                </div>
            ))}
        </CardContent>
        <CardFooter className="flex items-start gap-4 border-t pt-6">
            <Avatar>
                <AvatarImage src={`https://avatar.vercel.sh/${currentUser.username}.png`} alt={`@${currentUser.username}`} />
                <AvatarFallback>{currentUser.username.charAt(0).toUpperCase()}</AvatarFallback>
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
