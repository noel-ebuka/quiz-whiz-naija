
'use client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { allUsers, loadData, userNotifications, saveData } from '@/lib/data-manager';
import { useToast } from '@/hooks/use-toast';
import { Eye, EyeOff } from 'lucide-react';
import { GoogleAuthProvider, signInWithPopup, Auth } from 'firebase/auth';
import { useFirebase } from '@/firebase';
import { Icons } from '@/components/icons';
import type { User } from '@/lib/types';

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [email, setEmail] = useState('admin@quizwhiz.com');
  const [password, setPassword] = useState('password');
  const [showPassword, setShowPassword] = useState(false);
  const { auth } = useFirebase();

  useEffect(() => {
    loadData();
  }, []);

  const handleSuccessfulLogin = (user: User) => {
    user.lastLogin = new Date().toISOString();
    saveData();
    localStorage.setItem('loggedInUserId', user.id);

    toast({
      title: 'Login Successful',
      description: `Welcome back, ${user.username}!`,
    });

    if (user.isAdmin) {
      router.push('/admin');
    } else {
      router.push('/dashboard');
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

      let user = allUsers.find(u => u.email === googleUser.email);

      if (!user) {
        // Create new user if they don't exist
        const newUser: User = {
          id: googleUser.uid,
          username: googleUser.displayName || googleUser.email?.split('@')[0] || `user-${Date.now()}`,
          email: googleUser.email!,
          balance: 0,
          totalWinnings: 0,
          accountStatus: 'Active',
          createdAt: new Date().toISOString(),
          lastLogin: new Date().toISOString(),
          isAdmin: false,
          securityQuestions: [],
        };
        allUsers.push(newUser);
        user = newUser;

        // Welcome notification for new user
        userNotifications.unshift({
            id: `notif-welcome-${newUser.id}`,
            userId: newUser.id,
            title: 'Welcome to QuizWhiz Naija!',
            message: 'Your account has been created successfully. Fund your wallet and start playing to win!',
            read: false,
            createdAt: new Date().toISOString(),
        });
        saveData();
        // New user must set security questions
        localStorage.setItem('loggedInUserId', user.id);
        router.push('/auth/security-questions');

      } else {
        handleSuccessfulLogin(user);
      }

    } catch (error: any) {
      // Don't show an error toast if the user simply closes the pop-up.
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
      
      handleSuccessfulLogin(user);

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
        <Button variant="outline" onClick={handleGoogleSignIn} disabled={!auth}>
          <Icons.google className="mr-2 h-4 w-4" />
          Sign in with Google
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
