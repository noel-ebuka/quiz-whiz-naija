
'use client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { allUsers, userNotifications } from '@/lib/placeholder-data';
import type { User } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

export default function RegisterPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleRegister = () => {
    if (!username || !email || !password || !confirmPassword) {
      toast({
        variant: 'destructive',
        title: 'Registration Failed',
        description: 'Please fill in all required fields.',
      });
      return;
    }
    if (password !== confirmPassword) {
      toast({
        variant: 'destructive',
        title: 'Registration Failed',
        description: 'Passwords do not match.',
      });
      return;
    }
    if (allUsers.some(u => u.email === email)) {
      toast({
        variant: 'destructive',
        title: 'Registration Failed',
        description: 'An account with this email already exists.',
      });
      return;
    }
    if (allUsers.some(u => u.username === username)) {
      toast({
        variant: 'destructive',
        title: 'Registration Failed',
        description: 'This username is already taken.',
      });
      return;
    }

    const newUser: User = {
      id: `user-${Date.now()}`,
      username,
      email,
      whatsappNumber: whatsapp,
      balance: 0, // New users start with 0 balance
      totalWinnings: 0,
      accountStatus: 'Active',
      createdAt: new Date().toISOString(),
      lastLogin: new Date().toISOString(),
      isAdmin: false,
    };

    allUsers.push(newUser);
    localStorage.setItem('loggedInUserId', newUser.id);

    // Welcome notification for the new user
    const welcomeNotification = {
        id: `notif-welcome-${newUser.id}`,
        userId: newUser.id,
        title: 'Welcome to QuizWhiz Naija!',
        message: 'Your account has been created successfully. Fund your wallet and start playing to win!',
        read: false,
        createdAt: new Date().toISOString(),
    };
    userNotifications.unshift(welcomeNotification);


    // Notify all admins about the new user
    const adminUsers = allUsers.filter(u => u.isAdmin);
    adminUsers.forEach(admin => {
        const newAdminNotification = {
            id: `notif-new-user-${Date.now()}-admin-${admin.id}`,
            userId: admin.id,
            title: 'New User Registered',
            message: `A new user, ${username}, has just signed up.`,
            read: false,
            createdAt: new Date().toISOString(),
        };
        userNotifications.unshift(newAdminNotification);
    });

    toast({
      title: 'Registration Successful!',
      description: `Welcome, ${username}! Your account has been created.`,
    });

    router.push('/dashboard');
  };

  return (
    <Card>
      <CardHeader className="space-y-1">
        <CardTitle className="text-2xl">Create an account</CardTitle>
        <CardDescription>Enter your details below to create your account</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="grid gap-2">
          <Label htmlFor="username">Username</Label>
          <Input id="username" type="text" placeholder="john_doe" value={username} onChange={e => setUsername(e.target.value)} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" placeholder="m@example.com" value={email} onChange={e => setEmail(e.target.value)} />
        </div>
         <div className="grid gap-2">
          <Label htmlFor="whatsapp">WhatsApp Number</Label>
          <Input id="whatsapp" type="tel" placeholder="+2348012345678" value={whatsapp} onChange={e => setWhatsapp(e.target.value)} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="password">Password</Label>
          <Input id="password" type="password" value={password} onChange={e => setPassword(e.target.value)} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="confirm-password">Confirm Password</Label>
          <Input id="confirm-password" type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} />
        </div>
      </CardContent>
      <CardFooter className="flex flex-col gap-4">
        <Button className="w-full" onClick={handleRegister}>Create Account</Button>
        <div className="text-sm text-muted-foreground">
          Already have an account?{' '}
          <Link href="/login" className="text-primary underline">
            Login
          </Link>
        </div>
      </CardFooter>
    </Card>
  );
}
