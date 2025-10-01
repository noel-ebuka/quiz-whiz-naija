
'use client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { allUsers } from '@/lib/placeholder-data';
import { useToast } from '@/hooks/use-toast';

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [email, setEmail] = useState('admin@quizwhiz.com');
  const [password, setPassword] = useState('password');

  const handleLogin = (isAdminLogin: boolean) => {
    const user = allUsers.find(u => u.email === email);

    if (user) {
      if (isAdminLogin && !user.isAdmin) {
        toast({
          variant: 'destructive',
          title: 'Login Failed',
          description: 'You are not authorized to access the admin panel.',
        });
        return;
      }
      // In a real app, you'd verify the password here.
      // For this prototype, we'll just simulate a successful login.
      localStorage.setItem('loggedInUserId', user.id);
      
      toast({
        title: 'Login Successful',
        description: `Welcome back, ${user.username}!`,
      });

      router.push(isAdminLogin ? '/admin' : '/dashboard');

    } else {
      toast({
        variant: 'destructive',
        title: 'Login Failed',
        description: 'No user found with that email.',
      });
    }
  };

  return (
    <Card>
      <CardHeader className="space-y-1">
        <CardTitle className="text-2xl">Login</CardTitle>
        <CardDescription>Enter your email below to login to your account</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="grid gap-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" placeholder="m@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="password">Password</Label>
          <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
      </CardContent>
      <CardFooter className="flex flex-col gap-4">
        <Button className="w-full" onClick={() => handleLogin(false)}>Login as User</Button>
        <Button className="w-full" variant="outline" onClick={() => handleLogin(true)}>Login as Admin</Button>
        <div className="text-sm text-muted-foreground">
          Don&apos;t have an account?{' '}
          <Link href="/register" className="text-primary underline">
            Sign up
          </Link>
        </div>
      </CardFooter>
    </Card>
  );
}
