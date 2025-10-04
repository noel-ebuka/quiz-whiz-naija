

'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { userMessages, type Message, loadData } from '@/lib/data-manager';
import { Search } from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { useParams } from 'next/navigation';

export default function UserMessagesLayout({ children }: { children?: React.ReactNode }) {
    const params = useParams();
    const messageId = params.id as string;
    const [messages, setMessages] = useState<Message[]>([]);
    const [search, setSearch] = useState('');
    const [userId, setUserId] = useState<string | null>(null);

    useEffect(() => {
        const loggedInUserId = localStorage.getItem('loggedInUserId');
        setUserId(loggedInUserId);
        if(loggedInUserId) {
            loadData();
            const userMsgs = userMessages
                .filter(m => m.userId === loggedInUserId)
                .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
            setMessages(userMsgs);
        }
    }, []);

    const filteredMessages = messages.filter(m => 
        m.subject.toLowerCase().includes(search.toLowerCase()) ||
        m.body.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="grid grid-cols-1 md:grid-cols-[350px_1fr] gap-4 h-[calc(100vh-8rem)] md:h-[calc(100vh-10rem)]">
            <Card className={cn(
                "flex-col",
                messageId ? "hidden md:flex" : "flex"
            )}>
                <CardHeader className="border-b">
                     <CardTitle>My Messages</CardTitle>
                    <div className="relative">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input 
                            placeholder="Search messages..." 
                            className="pl-8" 
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </CardHeader>
                <CardContent className="flex-1 overflow-y-auto p-2 space-y-1">
                   {filteredMessages.map(message => (
                       <Link key={message.id} href={`/dashboard/messages/${message.id}`}>
                         <div className={cn(
                             "flex items-start gap-3 rounded-lg p-3 transition-colors hover:bg-muted/50",
                             messageId === message.id && "bg-muted",
                             !message.isRead && "font-bold"
                         )}>
                            <Avatar className="h-10 w-10 border">
                               <AvatarImage src={`https://avatar.vercel.sh/admin.png`} />
                                <AvatarFallback>A</AvatarFallback>
                            </Avatar>
                            <div className="flex-1 overflow-hidden">
                                <div className="flex items-center justify-between">
                                    <p className="truncate">Admin</p>
                                    <p className="text-xs text-muted-foreground whitespace-nowrap">
                                        {formatDistanceToNow(new Date(message.createdAt), { addSuffix: true })}
                                    </p>
                                </div>
                                <p className="text-sm truncate">{message.subject}</p>
                            </div>
                            {!message.isRead && (
                                <div className="h-2 w-2 rounded-full bg-primary mt-1"></div>
                            )}
                         </div>
                       </Link>
                   ))}
                   {filteredMessages.length === 0 && (
                       <div className="text-center text-muted-foreground p-8">
                           You have no messages.
                       </div>
                   )}
                </CardContent>
            </Card>
            <div className={cn(
                "h-full",
                messageId ? "block" : "hidden md:block"
            )}>
                {children ? children : (
                    <div className="hidden md:flex h-full items-center justify-center text-muted-foreground">
                        Select a message to view the conversation.
                    </div>
                )}
            </div>
        </div>
    );
}
