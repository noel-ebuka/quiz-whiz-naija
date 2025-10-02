

'use client';
import { useState, useEffect } from 'react';
import { notFound, useParams } from 'next/navigation';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { userMessages, userNotifications, saveData } from '@/lib/data-manager';
import { mockAdminUser } from '@/lib/placeholder-data';
import { format } from 'date-fns';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Send, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';

export default function MessageConversationPage() {
  const params = useParams();
  const [message, setMessage] = useState(() => userMessages.find(m => m.id === params.id));
  const [reply, setReply] = useState('');
  const { toast } = useToast();

  useEffect(() => {
    const messageId = params.id as string;
    if (messageId) {
        const currentMessage = userMessages.find(m => m.id === messageId);
        if(currentMessage) {
            setMessage(currentMessage);
        }
    }
  }, [params]);

  if (!message) {
    notFound();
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
    <div className='space-y-6'>
         <div>
            <Link href="/admin/messages">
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
                    Conversation with <span className="font-medium">{message.username}</span>
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="space-y-4">
                     {/* Original Message */}
                     <div className="flex items-start gap-4">
                        <Avatar>
                            <AvatarImage src={message.userAvatar} alt={`@${message.username}`} />
                            <AvatarFallback>{message.username.charAt(0).toUpperCase()}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1 space-y-1">
                            <div className="flex items-center justify-between">
                                <p className="font-semibold">{message.username}</p>
                                <p className="text-xs text-muted-foreground">{format(new Date(message.createdAt), "MMM d, yyyy 'at' h:mm a")}</p>
                            </div>
                            <div className="p-3 rounded-lg bg-muted text-sm">{message.body}</div>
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
                            <div className={`flex-1 space-y-1 max-w-[80%]`}>
                                <div className={`flex items-center ${r.from === 'admin' ? 'justify-end' : 'justify-between'}`}>
                                    <p className={`font-semibold ${r.from === 'admin' ? 'hidden' : ''}`}>{message.username}</p>
                                    <p className="text-xs text-muted-foreground">{format(new Date(r.createdAt), "MMM d, h:mm a")}</p>
                                     <p className={`font-semibold ${r.from === 'user' ? 'hidden' : 'ml-2'}`}>{mockAdminUser.username}</p>
                                </div>
                                <div className={`p-3 rounded-lg text-sm ${r.from === 'admin' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>{r.body}</div>
                            </div>
                             {r.from === 'admin' && (
                                <Avatar>
                                    <AvatarImage src={`https://avatar.vercel.sh/${mockAdminUser.username}.png`} alt={`@${mockAdminUser.username}`} />
                                    <AvatarFallback>{mockAdminUser.username.charAt(0).toUpperCase()}</AvatarFallback>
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
