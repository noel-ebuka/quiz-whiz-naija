
'use client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Icons } from '@/components/icons';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { allUsers, saveData, loadData } from '@/lib/data-manager';
import type { User } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Eye, EyeOff, Mail } from 'lucide-react';
import { GoogleAuthProvider, signInWithPopup, Auth } from 'firebase/auth';
import { useFirebase } from '@/firebase';

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const { auth } = useFirebase();

  useEffect(() => {
    loadData();
  }, []);

  const handleLogin = (user: User) => {
    user.lastLogin = new Date().toISOString();
    saveData();
    localStorage.setItem('loggedInUserId', user.id);
    
    if (user.isAdmin) {
        toast({
            title: 'Admin Login Successful!',
            description: 'Redirecting to your dashboard.',
        });
        router.push('/admin');
    } else if (!user.securityQuestions || user.securityQuestions.length === 0) {
        toast({
            title: 'Login Successful!',
            description: "Let's secure your account before you continue.",
        });
        router.push('/auth/security-questions');
    } else {
        toast({
            title: 'Login Successful!',
            description: 'Welcome back!',
        });
        router.push('/dashboard');
    }
  }

  const handleEmailLogin = () => {
    const user = allUsers.find(u => u.email === email && u.password_hash === password);
    if (user) {
      handleLogin(user);
    } else {
      toast({
        variant: 'destructive',
        title: 'Login Failed',
        description: 'Invalid email or password.',
      });
    }
  };

  const handleGoogleSignIn = async () => {
    if (!auth) {
        toast({
            variant: 'destructive',
            title: 'Error',
            description: 'Firebase is not initialized. Please try again.',
        });
        return;
    }
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const googleUser = result.user;

      const user = allUsers.find(u => u.email === googleUser.email);

      if (user) {
        handleLogin(user);
      } else {
        // User does not exist, so cannot log in.
        toast({
            variant: 'destructive',
            title: 'Login Failed',
            description: "No account found with this Google account. Please register first.",
        });
      }

    } catch (error: any) {
      if (error.code === 'auth/popup-closed-by-user') {
        return;
      }
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Google Sign-In Failed',
        description: 'Could not sign in with Google. Please try again.',
      });
    }
  };

  return (
    <Card>
      <CardHeader className="text-center space-y-2">
        <CardTitle className="text-2xl">Welcome Back</CardTitle>
        <CardDescription>Login to your account to continue</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <Button variant="outline" onClick={handleGoogleSignIn} disabled={!auth}>
          <Icons.google className="mr-2 h-4 w-4" />
          Login with Google
        </Button>
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-background px-2 text-muted-foreground">
              Or continue with
            </span>
          </div>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="email">Email</Label>
          <div className="relative">
            <Mail className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input id="email" type="email" placeholder="m@example.com" value={email} onChange={e => setEmail(e.target.value)} className="pl-8" />
          </div>
        </div>
        <div className="grid gap-2">
            <div className="flex items-center">
                <Label htmlFor="password">Password</Label>
                 <Link
                    href="/auth/forgot-password"
                    className="ml-auto inline-block text-sm underline"
                >
                    Forgot your password?
                </Link>
            </div>
            <div className="relative">
                <Input id="password" type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} className="pl-8" />
                 <Icons.logo className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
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
        <Button className="w-full" onClick={handleEmailLogin}>Login</Button>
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
