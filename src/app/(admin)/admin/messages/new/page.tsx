
'use client';
import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { allUsers } from '@/lib/placeholder-data';
import { Send, ChevronsUpDown, Check } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

export default function NewMessagePage() {
  const searchParams = useSearchParams();
  const userId = searchParams.get('userId');
  const { toast } = useToast();
  
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sendToAll, setSendToAll] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState<string[]>(() => {
    const user = allUsers.find(u => u.id === userId);
    return user ? [user.username] : [];
  });
  const [open, setOpen] = useState(false);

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

    const recipients = sendToAll ? 'all users' : selectedUsers.join(', ');
    console.log('Sending message to:', recipients);
    console.log('Subject:', subject);
    console.log('Message:', message);

    toast({
      title: 'Message Sent!',
      description: `Your message has been sent to ${recipients}.`,
    });

    // Reset form
    setSubject('');
    setMessage('');
    setSendToAll(false);
    setSelectedUsers([]);
  };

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
                        ? selectedUsers.map(u => <Badge key={u} variant="secondary">{u}</Badge>)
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
                        {allUsers.map((user) => (
                            <CommandItem
                            key={user.id}
                            value={user.username}
                            onSelect={(currentValue) => {
                                const username = allUsers.find(u => u.username.toLowerCase() === currentValue.toLowerCase())?.username;
                                if (!username) return;
                                setSelectedUsers(
                                    selectedUsers.includes(username)
                                    ? selectedUsers.filter((u) => u !== username)
                                    : [...selectedUsers, username]
                                );
                            }}
                            >
                            <Check
                                className={cn(
                                "mr-2 h-4 w-4",
                                selectedUsers.includes(user.username) ? "opacity-100" : "opacity-0"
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
