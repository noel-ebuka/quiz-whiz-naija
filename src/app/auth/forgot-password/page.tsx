
'use client';
import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { allUsers, saveData, loadData } from '@/lib/data-manager';
import type { User } from '@/lib/types';
import { KeyRound, Mail, ShieldQuestion, CheckCircle, Eye, EyeOff } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

type Step = 'enter-email' | 'answer-questions' | 'reset-password' | 'complete';

export default function ForgotPasswordPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [step, setStep] = useState<Step>('enter-email');
  const [email, setEmail] = useState('');
  const [user, setUser] = useState<User | null>(null);
  const [answers, setAnswers] = useState(['', '', '']);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const handleEmailSubmit = () => {
    setIsSubmitting(true);
    const foundUser = allUsers.find(u => u.email === email);
    
    if (!foundUser) {
      toast({
        variant: 'destructive',
        title: 'User Not Found',
        description: 'No account found with that email address.',
      });
      setIsSubmitting(false);
      return;
    }
    
    if (!foundUser.securityQuestions || foundUser.securityQuestions.length < 3) {
      toast({
        variant: 'destructive',
        title: 'Account Recovery Not Possible',
        description: 'This account does not have security questions set up. Please contact support.',
      });
      setIsSubmitting(false);
      return;
    }

    setUser(foundUser);
    setStep('answer-questions');
    setIsSubmitting(false);
  };

  const handleAnswersSubmit = () => {
    setIsSubmitting(true);
    if (!user || !user.securityQuestions) return;

    const correctAnswers = user.securityQuestions.map(q => q.answer.toLowerCase());
    const userAnswers = answers.map(a => a.trim().toLowerCase());

    const isCorrect = userAnswers.every((answer, index) => answer === correctAnswers[index]);

    if (!isCorrect) {
      toast({
        variant: 'destructive',
        title: 'Incorrect Answers',
        description: 'One or more of your answers are incorrect. Please try again.',
      });
      setIsSubmitting(false);
      return;
    }

    setStep('reset-password');
    setIsSubmitting(false);
  };
  
  const handlePasswordReset = () => {
    setIsSubmitting(true);
    if (newPassword.length < 6) {
        toast({ variant: 'destructive', title: 'Password Too Short', description: 'Password must be at least 6 characters.' });
        setIsSubmitting(false);
        return;
    }
    if (newPassword !== confirmPassword) {
      toast({ variant: 'destructive', title: 'Passwords Do Not Match', description: 'Your new passwords do not match.' });
      setIsSubmitting(false);
      return;
    }

    const userIndex = allUsers.findIndex(u => u.id === user?.id);
    if (userIndex > -1) {
      allUsers[userIndex].password_hash = newPassword;
      saveData();
      setStep('complete');
    } else {
        toast({ variant: 'destructive', title: 'An Error Occurred', description: 'Could not find user to update. Please try again.' });
    }
    setIsSubmitting(false);
  };

  const handleAnswerChange = (index: number, value: string) => {
    const newAnswers = [...answers];
    newAnswers[index] = value;
    setAnswers(newAnswers);
  };

  const renderStep = () => {
    switch (step) {
      case 'enter-email':
        return (
          <>
            <CardHeader>
              <div className="flex justify-center mb-4"><KeyRound className="h-12 w-12 text-primary" /></div>
              <CardTitle>Forgot Your Password?</CardTitle>
              <CardDescription>Enter your email address and we'll help you reset it.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-4">
              <Button className="w-full" onClick={handleEmailSubmit} disabled={isSubmitting}>
                {isSubmitting ? 'Verifying...' : 'Continue'}
              </Button>
            </CardFooter>
          </>
        );

      case 'answer-questions':
        return (
          <>
            <CardHeader>
              <div className="flex justify-center mb-4"><ShieldQuestion className="h-12 w-12 text-primary" /></div>
              <CardTitle>Answer Security Questions</CardTitle>
              <CardDescription>To protect your account, please answer the questions you set up.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {user?.securityQuestions?.map((q, index) => (
                <div key={index} className="space-y-2">
                  <Label htmlFor={`answer-${index}`}>{q.question}</Label>
                  <Input
                    id={`answer-${index}`}
                    type="text"
                    value={answers[index]}
                    onChange={(e) => handleAnswerChange(index, e.target.value)}
                    disabled={isSubmitting}
                  />
                </div>
              ))}
            </CardContent>
            <CardFooter className="flex flex-col gap-4">
              <Button className="w-full" onClick={handleAnswersSubmit} disabled={isSubmitting}>
                {isSubmitting ? 'Verifying...' : 'Verify Answers'}
              </Button>
            </CardFooter>
          </>
        );

      case 'reset-password':
        return (
          <>
            <CardHeader>
              <div className="flex justify-center mb-4"><KeyRound className="h-12 w-12 text-primary" /></div>
              <CardTitle>Create a New Password</CardTitle>
              <CardDescription>Your new password must be at least 6 characters long.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="new-password">New Password</Label>
                <div className="relative">
                  <Input
                    id="new-password"
                    type={showPassword ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    disabled={isSubmitting}
                  />
                   <Button type="button" variant="ghost" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 text-muted-foreground" onClick={() => setShowPassword(p => !p)}>
                    {showPassword ? <EyeOff /> : <Eye />}
                  </Button>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirm-password">Confirm New Password</Label>
                <div className="relative">
                  <Input
                    id="confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    disabled={isSubmitting}
                  />
                  <Button type="button" variant="ghost" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 text-muted-foreground" onClick={() => setShowConfirmPassword(p => !p)}>
                    {showConfirmPassword ? <EyeOff /> : <Eye />}
                  </Button>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-4">
              <Button className="w-full" onClick={handlePasswordReset} disabled={isSubmitting}>
                {isSubmitting ? 'Saving...' : 'Reset Password'}
              </Button>
            </CardFooter>
          </>
        );
        
       case 'complete':
        return (
            <>
                <CardHeader>
                    <div className="flex justify-center mb-4"><CheckCircle className="h-12 w-12 text-green-500" /></div>
                    <CardTitle>Password Reset Successfully!</CardTitle>
                    <CardDescription>You can now log in with your new password.</CardDescription>
                </CardHeader>
                <CardFooter>
                    <Button className="w-full" asChild>
                       <Link href="/login">Back to Login</Link>
                    </Button>
                </CardFooter>
            </>
        );
    }
  };

  return (
    <>
      <Card>
        {renderStep()}
      </Card>
      {step !== 'complete' && (
        <p className="px-8 text-center text-sm text-muted-foreground mt-4">
           Remember your password?{' '}
            <Link
                href="/login"
                className="underline underline-offset-4 hover:text-primary"
            >
                Back to Login
            </Link>
        </p>
      )}
    </>
  );
}
