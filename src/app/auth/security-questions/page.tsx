
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { allUsers, saveData, loadData } from '@/lib/data-manager';
import { useToast } from '@/hooks/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ShieldCheck } from 'lucide-react';
import { LoadingSpinner } from '@/components/ui/loading-spinner';

const questionOptions = [
  "What was your first pet's name?",
  "What is your mother's maiden name?",
  "What was the name of your elementary school?",
  "In what city were you born?",
  "What is your favorite movie?",
  "What is the name of your favorite childhood friend?",
  "What was the make and model of your first car?",
];

export default function SecurityQuestionsPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);

  const [q1, setQ1] = useState('');
  const [a1, setA1] = useState('');
  const [q2, setQ2] = useState('');
  const [a2, setA2] = useState('');
  const [q3, setQ3] = useState('');
  const [a3, setA3] = useState('');

  useEffect(() => {
    loadData();
    const userId = localStorage.getItem('loggedInUserId');
    if (!userId) {
      router.push('/login');
    } else {
        const user = allUsers.find(u => u.id === userId);
        // If user already has security questions, redirect them.
        if(user && user.securityQuestions && user.securityQuestions.length > 0) {
            router.push('/dashboard');
        } else {
            setIsLoading(false);
        }
    }
  }, [router]);

  const handleSubmit = () => {
    const questions = [q1, q2, q3];
    const answers = [a1, a2, a3];

    if (questions.some(q => !q) || answers.some(a => !a.trim())) {
      toast({
        variant: 'destructive',
        title: 'Incomplete Form',
        description: 'Please select and answer all three security questions.',
      });
      return;
    }

    const uniqueQuestions = new Set(questions);
    if (uniqueQuestions.size !== 3) {
      toast({
        variant: 'destructive',
        title: 'Duplicate Questions',
        description: 'Please select three different security questions.',
      });
      return;
    }
    
    const userId = localStorage.getItem('loggedInUserId');
    if (!userId) {
        toast({ variant: 'destructive', title: 'Error', description: 'User session not found.' });
        router.push('/login');
        return;
    }

    const userIndex = allUsers.findIndex(u => u.id === userId);
    if (userIndex === -1) {
        toast({ variant: 'destructive', title: 'Error', description: 'User not found.' });
        router.push('/login');
        return;
    }
    
    allUsers[userIndex].securityQuestions = [
        { question: q1, answer: a1.trim() },
        { question: q2, answer: a2.trim() },
        { question: q3, answer: a3.trim() },
    ];

    saveData();
    
    toast({
        title: 'Account Secured!',
        description: 'Your security questions have been saved. Welcome to QuizWhiz Naija!',
    });

    router.push('/dashboard');
  };

  const getAvailableOptions = (exclude: string[]) => {
      return questionOptions.filter(opt => !exclude.includes(opt));
  }
  
  if (isLoading) {
      return (
          <div className="flex min-h-screen items-center justify-center">
            <LoadingSpinner />
        </div>
      );
  }

  return (
    <Card>
      <CardHeader className="space-y-1 text-center">
        <div className="flex justify-center">
          <ShieldCheck className="h-12 w-12 text-primary" />
        </div>
        <CardTitle className="text-2xl">Secure Your Account</CardTitle>
        <CardDescription>As a final step, please set up your security questions.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-6">
        {/* Question 1 */}
        <div className="grid gap-2">
          <Label htmlFor="q1">Question 1</Label>
          <Select onValueChange={setQ1} value={q1}>
            <SelectTrigger id="q1">
              <SelectValue placeholder="Select a question" />
            </SelectTrigger>
            <SelectContent>
              {getAvailableOptions([q2, q3]).map(opt => (
                <SelectItem key={opt} value={opt}>{opt}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Input id="a1" type="text" placeholder="Your Answer" value={a1} onChange={e => setA1(e.target.value)} />
        </div>

        {/* Question 2 */}
        <div className="grid gap-2">
          <Label htmlFor="q2">Question 2</Label>
          <Select onValueChange={setQ2} value={q2}>
            <SelectTrigger id="q2">
              <SelectValue placeholder="Select a question" />
            </SelectTrigger>
            <SelectContent>
              {getAvailableOptions([q1, q3]).map(opt => (
                <SelectItem key={opt} value={opt}>{opt}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Input id="a2" type="text" placeholder="Your Answer" value={a2} onChange={e => setA2(e.target.value)} />
        </div>

        {/* Question 3 */}
        <div className="grid gap-2">
          <Label htmlFor="q3">Question 3</Label>
          <Select onValueChange={setQ3} value={q3}>
            <SelectTrigger id="q3">
              <SelectValue placeholder="Select a question" />
            </SelectTrigger>
            <SelectContent>
              {getAvailableOptions([q1, q2]).map(opt => (
                <SelectItem key={opt} value={opt}>{opt}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Input id="a3" type="text" placeholder="Your Answer" value={a3} onChange={e => setA3(e.target.value)} />
        </div>
      </CardContent>
      <CardFooter>
        <Button className="w-full" onClick={handleSubmit}>Save and Continue</Button>
      </CardFooter>
    </Card>
  );
}
