
'use client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { allUsers, loadData } from '@/lib/data-manager';
import { useToast } from '@/hooks/use-toast';
import { Eye, EyeOff } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [email, setEmail] = useState('admin@quizwhiz.com');
  const [password, setPassword] = useState('password');
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const handleLogin = (isAdminLogin: boolean) => {
    const user = allUsers.find(u => u.email === email);

    if (user && user.password_hash === password) {
      if (isAdminLogin && !user.isAdmin) {
        toast({
          variant: 'destructive',
          title: 'Login Failed',
          description: 'You are not authorized to access the admin panel.',
        });
        return;
      }
      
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
        description: 'Invalid email or password.',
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
          <div className="relative">
            <Input id="password" type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 text-muted-foreground"
              onClick={() => setShowPassword(prev => !prev)}
            >
              {showPassword ? <EyeOff /> : <Eye />}
            </Button>
          </div>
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
