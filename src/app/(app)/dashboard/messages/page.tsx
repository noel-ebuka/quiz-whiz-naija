
'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { userMessages, type Message, loadData } from '@/lib/data-manager';
import { Mail, MailOpen } from 'lucide-react';
import { format } from 'date-fns';

export default function UserMessagesPage() {
  const [messages, setMessages] = useState<Message[]>([]);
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

  return (
    <Card>
      <CardHeader>
        <CardTitle>My Messages</CardTitle>
        <CardDescription>View and respond to your conversations with support.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Status</TableHead>
              <TableHead>Subject</TableHead>
              <TableHead>Received</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {messages.map((message) => (
              <TableRow key={message.id} className={!message.isRead ? 'font-bold bg-muted/50' : ''}>
                <TableCell>
                  <Badge variant={message.isRead ? 'secondary' : 'default'}>
                    {message.isRead ? <MailOpen className="mr-2 h-4 w-4"/> : <Mail className="mr-2 h-4 w-4"/>}
                    {message.isRead ? 'Read' : 'Unread'}
                  </Badge>
                </TableCell>
                <TableCell>{message.subject}</TableCell>
                <TableCell>{format(new Date(message.createdAt), 'MMM d, h:mm a')}</TableCell>
                <TableCell className="text-right">
                  <Link href={`/dashboard/messages/${message.id}`}>
                    <Button variant="outline" size="sm">View Message</Button>
                  </Link>
                </TableCell>
              </TableRow>
            ))}
             {messages.length === 0 && (
                <TableRow>
                    <TableCell colSpan={4} className="text-center py-10">
                        You have no messages.
                    </TableCell>
                </TableRow>
             )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
