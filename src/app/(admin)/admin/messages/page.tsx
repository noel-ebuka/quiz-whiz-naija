

'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { userMessages, type Message, loadData } from '@/lib/data-manager';
import { PlusCircle, Search, Mail, MailOpen } from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { useParams, usePathname } from 'next/navigation';

export default function AdminMessagesLayout({ children }: { children?: React.ReactNode }) {
    const params = useParams();
    const pathname = usePathname();
    const messageId = params.id as string;
    const isNewMessagePage = pathname.endsWith('/new');

    const [messages, setMessages] = useState<Message[]>([]);
    const [search, setSearch] = useState('');

    useEffect(() => {
        loadData();
        const sortedMessages = userMessages.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setMessages(sortedMessages);
    }, []);

    const filteredMessages = messages.filter(m => 
        m.username.toLowerCase().includes(search.toLowerCase()) || 
        m.subject.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="grid grid-cols-1 md:grid-cols-[350px_1fr] gap-4 h-[calc(100vh-8rem)] md:h-[calc(100vh-10rem)]">
            <Card className={cn(
                "flex-col",
                (messageId || isNewMessagePage) ? "hidden md:flex" : "flex"
            )}>
                <CardHeader className="border-b">
                     <div className="flex items-center justify-between">
                         <CardTitle>Inbox</CardTitle>
                          <Link href="/admin/messages/new">
                            <Button size="sm" variant="ghost">
                                <PlusCircle className="mr-2 h-4 w-4" />
                                New
                            </Button>
                        </Link>
                     </div>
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
                       <Link key={message.id} href={`/admin/messages/${message.id}`}>
                         <div className={cn(
                             "flex items-start gap-3 rounded-lg p-3 transition-colors hover:bg-muted/50",
                             messageId === message.id && "bg-muted",
                             !message.isRead && "font-bold"
                         )}>
                            <Avatar className="h-10 w-10 border">
                                <AvatarImage src={message.userAvatar} />
                                <AvatarFallback>{message.username.charAt(0).toUpperCase()}</AvatarFallback>
                            </Avatar>
                            <div className="flex-1 overflow-hidden">
                                <div className="flex items-center justify-between">
                                    <p className="truncate">{message.username}</p>
                                    <p className="text-xs text-muted-foreground whitespace-nowrap">
                                        {formatDistanceToNow(new Date(message.createdAt), { addSuffix: true })}
                                    </p>
                                </div>
                                <p className="text-sm truncate">{message.subject}</p>
                                <p className="text-xs text-muted-foreground truncate">{message.body}</p>
                            </div>
                            {!message.isRead && (
                                <div className="h-2 w-2 rounded-full bg-primary mt-1"></div>
                            )}
                         </div>
                       </Link>
                   ))}
                   {filteredMessages.length === 0 && (
                       <div className="text-center text-muted-foreground p-8">
                           No messages found.
                       </div>
                   )}
                </CardContent>
            </Card>
            <div className={cn(
                "h-full",
                (messageId || isNewMessagePage) ? "block" : "hidden md:block"
            )}>
                {children}
            </div>
        </div>
    );
}
