
'use client';
import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { allUsers, saveData, loadData, userMessages, leaderboardEntries } from '@/lib/data-manager';
import type { User } from '@/lib/types';
import { LoadingSpinner } from '@/components/ui/loading-spinner';

export default function UserSettingsPage() {
  const [user, setUser] = useState<User | null>(null);
  const [username, setUsername] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    loadData();
    const userId = localStorage.getItem('loggedInUserId');
    if (userId) {
      const currentUser = allUsers.find(u => u.id === userId);
      if (currentUser) {
        setUser(currentUser);
        setUsername(currentUser.username);
      }
    }
    setIsLoading(false);
  }, []);

  const handleUsernameChange = () => {
    if (!user) return;
    if (username.trim().length < 3) {
      toast({
        variant: 'destructive',
        title: 'Invalid Username',
        description: 'Username must be at least 3 characters long.',
      });
      return;
    }
    if (username.trim() === user.username) {
        toast({
            title: 'No Changes',
            description: 'The new username is the same as the old one.',
        });
        return;
    }
    if (allUsers.some(u => u.username === username.trim() && u.id !== user.id)) {
        toast({
            variant: 'destructive',
            title: 'Username Taken',
            description: 'This username is already in use. Please choose another one.',
        });
        return;
    }
    
    const oldUsername = user.username;
    
    // Update user object
    const userIndex = allUsers.findIndex(u => u.id === user.id);
    if (userIndex !== -1) {
        allUsers[userIndex].username = username.trim();
    }
    
    // Update any messages from this user
    userMessages.forEach(msg => {
        if (msg.userId === user.id) {
            msg.username = username.trim();
        }
    });

    // Update any leaderboard entries for this user
    leaderboardEntries.forEach(entry => {
        if (entry.userId === user.id) {
            entry.username = username.trim();
        }
    });

    saveData();
    setUser({ ...user, username: username.trim() });

    toast({
      title: 'Username Updated!',
      description: `Your username has been changed from ${oldUsername} to ${username.trim()}.`,
    });
  };

  if (isLoading || !user) {
    return <div className="flex justify-center items-center h-full"><LoadingSpinner /></div>;
  }

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Account Settings</CardTitle>
          <CardDescription>Manage your personal profile information.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="username">Username</Label>
            <div className="flex gap-2">
              <Input
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
              <Button onClick={handleUsernameChange}>Save</Button>
            </div>
             <p className="text-sm text-muted-foreground">This is your public display name.</p>
          </div>
           <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input id="email" value={user.email} disabled />
                 <p className="text-sm text-muted-foreground">Your email cannot be changed.</p>
            </div>
        </CardContent>
      </Card>
       <Card>
        <CardHeader>
          <CardTitle>Security</CardTitle>
          <CardDescription>Manage your password and security questions.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
             <Button variant="outline">Change Password</Button>
        </CardContent>
      </Card>
    </div>
  );
}
