
'use client';
import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { allUsers, userMessages, userNotifications, saveData } from '@/lib/data-manager';
import { Send, ChevronsUpDown, Check } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import type { User } from '@/lib/types';

export default function NewMessagePage() {
  const searchParams = useSearchParams();
  const userId = searchParams.get('userId');
  const initialSubject = searchParams.get('subject');
  const { toast } = useToast();
  
  const [subject, setSubject] = useState(initialSubject || '');
  const [message, setMessage] = useState('');
  const [sendToAll, setSendToAll] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState<User[]>([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (userId) {
      const user = allUsers.find(u => u.id === userId);
      if (user && !selectedUsers.some(su => su.id === user.id)) {
        setSelectedUsers(prev => [...prev, user]);
      }
    }
  }, [userId, selectedUsers]);


  const handleSendMessage = () => {
    if (!subject.trim() || !message.trim()) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Subject and message cannot be empty.',
      });
      return;
    }
    if (!sendToAll && selectedUsers.length === 0) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Please select at least one recipient or choose to send to all.',
      });
      return;
    }

    const recipients = sendToAll ? allUsers.filter(u => !u.isAdmin) : selectedUsers;
    const recipientNames = sendToAll ? 'all users' : recipients.map(u => u.username).join(', ');
    const timestamp = Date.now();

    recipients.forEach((user, index) => {
        const uniqueIdPart = Math.random().toString(36).substring(2, 9);
        const newMessage = {
            id: `msg-${timestamp}-${user.id}-${uniqueIdPart}-${index}`,
            userId: user.id,
            username: user.username,
            userAvatar: `https://avatar.vercel.sh/${user.username}.png`,
            subject,
            body: message,
            isRead: false,
            createdAt: new Date().toISOString(),
            replies: [],
        };
        userMessages.unshift(newMessage);

        const newNotification = {
            id: `notif-${timestamp}-${user.id}-${uniqueIdPart}-${index}`,
            userId: user.id,
            title: `New message from Admin: ${subject}`,
            message: message.substring(0, 100) + (message.length > 100 ? '...' : ''),
            read: false,
            createdAt: new Date().toISOString(),
        };
        userNotifications.unshift(newNotification);
    });

    saveData();

    toast({
      title: 'Message Sent!',
      description: `Your message has been sent to ${recipientNames}.`,
    });

    // Reset form
    setSubject('');
    setMessage('');
    setSendToAll(false);
    setSelectedUsers([]);
  };

  const selectedUsernames = selectedUsers.map(u => u.username);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Compose New Message</CardTitle>
        <CardDescription>Send a message to a specific user or broadcast to all users.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
            <Label>To</Label>
            <div className="flex items-center space-x-2">
                <Checkbox id="sendToAll" checked={sendToAll} onCheckedChange={(checked) => setSendToAll(!!checked)} />
                <Label htmlFor="sendToAll" className="font-normal">Send to all users</Label>
            </div>
            {!sendToAll && (
              <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    className="w-full justify-between h-auto min-h-10"
                  >
                    <div className="flex flex-wrap gap-1">
                      {selectedUsers.length > 0
                        ? selectedUsers.map(u => <Badge key={u.id} variant="secondary">{u.username}</Badge>)
                        : "Select user(s)..."}
                    </div>
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                  <Command>
                    <CommandInput placeholder="Search users..." />
                    <CommandList>
                        <CommandEmpty>No user found.</CommandEmpty>
                        <CommandGroup>
                        {allUsers.filter(u => !u.isAdmin).map((user) => (
                            <CommandItem
                                key={user.id}
                                value={user.username}
                                onSelect={() => {
                                    const isSelected = selectedUsers.some(su => su.id === user.id);
                                    if (isSelected) {
                                        setSelectedUsers(selectedUsers.filter(su => su.id !== user.id));
                                    } else {
                                        setSelectedUsers([...selectedUsers, user]);
                                    }
                                }}
                            >
                            <Check
                                className={cn(
                                "mr-2 h-4 w-4",
                                selectedUsernames.includes(user.username) ? "opacity-100" : "opacity-0"
                                )}
                            />
                            {user.username}
                            </CommandItem>
                        ))}
                        </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="subject">Subject</Label>
          <Input id="subject" placeholder="Enter message subject" value={subject} onChange={(e) => setSubject(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="message">Message</Label>
          <Textarea id="message" placeholder="Type your message here." rows={8} value={message} onChange={(e) => setMessage(e.target.value)} />
        </div>
        <Button onClick={handleSendMessage}>
          <Send className="mr-2 h-4 w-4" />
          Send Message
        </Button>
      </CardContent>
    </Card>
  );
}
