
'use client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { allUsers, userNotifications, saveData, loadData } from '@/lib/data-manager';
import type { User } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Eye, EyeOff } from 'lucide-react';
import { GoogleAuthProvider, signInWithPopup, Auth } from 'firebase/auth';
import { useFirebase } from '@/firebase';
import { Icons } from '@/components/icons';
import { SecurityGenerators } from '@/lib/security';

export default function RegisterPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { auth } = useFirebase();

  useEffect(() => {
    loadData();
  }, []);

  const handleNewUserSetup = (user: User) => {
    // Save user data and set logged in user
    saveData();
    localStorage.setItem('loggedInUserId', user.id);

    toast({
      title: 'Registration Successful!',
      description: `Welcome, ${user.username}! Let's secure your account.`,
    });

    // Admins don't need security questions, other new users do.
    if (user.isAdmin) {
        router.push('/admin');
    } else if (!user.securityQuestions || user.securityQuestions.length === 0) {
        router.push('/auth/security-questions');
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
        const newUserId = googleUser.uid;
        const newUser: User = {
          id: newUserId,
          username: googleUser.displayName || googleUser.email?.split('@')[0] || `user-${Date.now()}`,
          email: googleUser.email!,
          accountId: SecurityGenerators.generateSecureAccountId(newUserId),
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
        
        handleNewUserSetup(user);

      } else {
        // User already exists, log them in
        localStorage.setItem('loggedInUserId', user.id);
        toast({
            title: 'Welcome Back!',
            description: 'You have been logged in successfully.',
        });
        if (user.isAdmin) {
            router.push('/admin');
        } else if (!user.securityQuestions || user.securityQuestions.length === 0) {
            router.push('/auth/security-questions');
        } else {
            router.push('/dashboard');
        }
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

    const newUserId = `user-${Date.now()}`;
    const newUser: User = {
      id: newUserId,
      username,
      email,
      password_hash: password, // Storing password
      accountId: SecurityGenerators.generateSecureAccountId(newUserId),
      whatsappNumber: whatsapp,
      balance: 0, 
      totalWinnings: 0,
      accountStatus: 'Active',
      createdAt: new Date().toISOString(),
      lastLogin: new Date().toISOString(),
      isAdmin: false,
      securityQuestions: [],
    };

    allUsers.push(newUser);

    const welcomeNotification = {
        id: `notif-welcome-${newUser.id}`,
        userId: newUser.id,
        title: 'Welcome to QuizWhiz Naija!',
        message: 'Your account has been created successfully. Fund your wallet and start playing to win!',
        read: false,
        createdAt: new Date().toISOString(),
    };
    userNotifications.unshift(welcomeNotification);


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

    handleNewUserSetup(newUser);
  };

  return (
    <Card>
      <CardHeader className="space-y-1">
        <CardTitle className="text-2xl">Create an account</CardTitle>
        <CardDescription>Enter your details below to create your account</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <Button variant="outline" onClick={handleGoogleSignIn} disabled={!auth}>
          <Icons.google className="mr-2 h-4 w-4" />
          Sign up with Google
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
           <div className="relative">
            <Input id="password" type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} />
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
        <div className="grid gap-2">
          <Label htmlFor="confirm-password">Confirm Password</Label>
           <div className="relative">
                <Input id="confirm-password" type={showConfirmPassword ? 'text' : 'password'} value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} />
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 text-muted-foreground"
                    onClick={() => setShowConfirmPassword(prev => !prev)}
                >
                    {showConfirmPassword ? <EyeOff /> : <Eye />}
                </Button>
            </div>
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
