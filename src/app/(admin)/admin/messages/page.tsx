
'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { userMessages, type Message, loadData } from '@/lib/data-manager';
import { Mail, MailOpen, PlusCircle } from 'lucide-react';
import { format } from 'date-fns';

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState<Message[]>([]);

  useEffect(() => {
    loadData();
    setMessages(userMessages.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
  }, []);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
            <CardTitle>User Messages</CardTitle>
            <CardDescription>View and respond to support requests from users.</CardDescription>
        </div>
         <Link href="/admin/messages/new">
            <Button>
                <PlusCircle className="mr-2 h-4 w-4" />
                New Message
            </Button>
        </Link>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Status</TableHead>
              <TableHead>From</TableHead>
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
                <TableCell>{message.username}</TableCell>
                <TableCell>{message.subject}</TableCell>
                <TableCell>{format(new Date(message.createdAt), 'MMM d, h:mm a')}</TableCell>
                <TableCell className="text-right">
                  <Link href={`/admin/messages/${message.id}`}>
                    <Button variant="outline" size="sm">View Message</Button>
                  </Link>
                </TableCell>
              </TableRow>
            ))}
             {messages.length === 0 && (
                <TableRow>
                    <TableCell colSpan={5} className="text-center py-10">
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
