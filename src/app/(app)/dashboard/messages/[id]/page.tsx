
'use client';
import { useState, useEffect } from 'react';
import { notFound, useParams } from 'next/navigation';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { userMessages, allUsers, saveData } from '@/lib/data-manager';
import { format } from 'date-fns';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Send, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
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
        
        // Mark message as read
        if (!currentMessage.isRead) {
            userMessages[messageIndex].isRead = true;
            saveData();
        }
        setMessage(currentMessage);
      }
    }
  }, [params]);

  if (!message || !currentUser) {
    // Show loading or a not found state appropriately
    // For simplicity, we can show notFound, but a loading state would be better UX
    return null;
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
    <div className='space-y-6'>
         <div>
            <Link href="/dashboard/messages">
                <Button variant="outline">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Messages
                </Button>
            </Link>
        </div>
        <Card>
            <CardHeader>
                <CardTitle>{message.subject}</CardTitle>
                <CardDescription>
                    Conversation with Admin
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="space-y-4">
                     {/* Original Message */}
                     <div className="flex items-start gap-4">
                        <Avatar>
                            <AvatarImage src={`https://avatar.vercel.sh/${currentUser.username}.png`} alt={`@${currentUser.username}`} />
                            <AvatarFallback>{currentUser.username.charAt(0).toUpperCase()}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1 space-y-1">
                            <div className="flex items-center justify-between">
                                <p className="font-semibold">{currentUser.username}</p>
                                <p className="text-xs text-muted-foreground">{format(new Date(message.createdAt), "MMM d, yyyy 'at' h:mm a")}</p>
                            </div>
                            <div className="p-3 rounded-lg bg-muted text-sm">{message.body}</div>
                        </div>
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
                            <div className={`flex-1 space-y-1 max-w-[80%]`}>
                                <div className={`flex items-center ${r.from === 'user' ? 'justify-end' : 'justify-between'}`}>
                                    <p className={`font-semibold ${r.from === 'user' ? 'hidden' : ''}`}>{adminUser?.username || 'Admin'}</p>
                                    <p className="text-xs text-muted-foreground">{format(new Date(r.createdAt), "MMM d, h:mm a")}</p>
                                     <p className={`font-semibold ${r.from === 'admin' ? 'hidden' : 'ml-2'}`}>{currentUser.username}</p>
                                </div>
                                <div className={`p-3 rounded-lg text-sm ${r.from === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>{r.body}</div>
                            </div>
                             {r.from === 'user' && (
                                <Avatar>
                                    <AvatarImage src={`https://avatar.vercel.sh/${currentUser.username}.png`} alt={`@${currentUser.username}`} />
                                    <AvatarFallback>{currentUser.username.charAt(0).toUpperCase()}</AvatarFallback>
                                </Avatar>
                            )}
                        </div>
                    ))}
                </div>
            </CardContent>
            <CardFooter className="flex flex-col items-start gap-4 border-t pt-6">
                 <div className="w-full grid gap-2">
                    <Textarea
                        placeholder="Type your reply here..."
                        value={reply}
                        onChange={(e) => setReply(e.target.value)}
                        rows={4}
                    />
                     <Button onClick={handleReply} className="self-end">
                        <Send className="mr-2 h-4 w-4" />
                        Send Reply
                    </Button>
                </div>
            </CardFooter>
        </Card>
    </div>
  );
}
