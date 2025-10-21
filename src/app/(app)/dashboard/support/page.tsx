
'use client';

import { useState, useEffect } from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Mail, MessageCircle, Send } from 'lucide-react';
import { allUsers, userMessages, saveData, loadData } from '@/lib/data-manager';
import type { User } from '@/lib/types';

export default function SupportPage() {
  const { toast } = useToast();
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    loadData();
    const userId = localStorage.getItem('loggedInUserId');
    if (userId) {
      setUser(allUsers.find(u => u.id === userId) || null);
    }
  }, []);


  const faqs = [
    {
      question: 'How do I deposit funds into my wallet?',
      answer:
        'You can deposit funds by navigating to the Wallet page and clicking on "Deposit Funds". Follow the on-screen instructions to complete a manual bank transfer. Your account will be credited once an admin confirms the payment.',
    },
    {
      question: 'How are quiz points calculated?',
      answer:
        'Points are awarded based on correctness, speed, and your current streak. Answering correctly and quickly earns you more points. There is also a bonus for maintaining a long streak of correct answers.',
    },
    {
      question: 'What happens if I switch tabs during a quiz?',
      answer:
        'To ensure fair play, switching tabs or leaving the quiz window while a quiz is active will result in immediate disqualification from that quiz. Your entry fee will not be refunded.',
    },
    {
      question: 'How do I withdraw my winnings?',
      answer:
        'Currently, withdrawals are processed manually. Please contact our support team with your username and desired withdrawal amount, and we will process your request.',
    },
  ];

  const handleSubmit = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (!user) {
       toast({ variant: 'destructive', title: 'Error', description: 'You must be logged in to send a message.' });
       return;
    }
    if (!subject || !message) {
      toast({
        variant: 'destructive',
        title: 'Missing Fields',
        description: 'Please fill out all fields before submitting.',
      });
      return;
    }
    
    const newMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      userId: user.id,
      username: user.username,
      userAvatar: `https://avatar.vercel.sh/${user.username}.png`,
      subject: subject,
      body: message,
      isRead: false,
      createdAt: new Date().toISOString(),
      replies: [],
    };
    userMessages.unshift(newMessage);
    saveData();

    toast({
      title: 'Message Sent!',
      description: "Thanks for reaching out. We'll get back to you shortly.",
    });

    setSubject('');
    setMessage('');
  };


  return (
    <div className="grid gap-8 md:grid-cols-3">
      <div className="md:col-span-2 space-y-8">
        <Card>
          <CardHeader>
            <CardTitle>Frequently Asked Questions</CardTitle>
            <CardDescription>
              Find quick answers to common questions.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Accordion type="single" collapsible className="w-full">
              {faqs.map((faq, index) => (
                <AccordionItem key={index} value={`item-${index}`}>
                  <AccordionTrigger>{faq.question}</AccordionTrigger>
                  <AccordionContent>{faq.answer}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>
        <Card>
            <CardHeader>
                <CardTitle>Submit a Request</CardTitle>
                <CardDescription>
                    If you can&apos;t find an answer, fill out the form below.
                </CardDescription>
            </CardHeader>
            <CardContent className='space-y-4'>
                 <div className="space-y-2">
                    <Label htmlFor="subject">Subject</Label>
                    <Input id="subject" placeholder="e.g., Deposit Issue" value={subject} onChange={(e) => setSubject(e.target.value)} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="message">Message</Label>
                    <Textarea id="message" rows={5} placeholder="Describe your issue in detail..." value={message} onChange={(e) => setMessage(e.target.value)} />
                </div>
            </CardContent>
            <CardFooter>
                 <Button onClick={handleSubmit}>
                    <Send className="mr-2 h-4 w-4" />
                    Send Message
                </Button>
            </CardFooter>
        </Card>
      </div>

      <div className="md:col-span-1">
        <Card>
          <CardHeader>
            <CardTitle>Contact Us Directly</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button variant="outline" className="w-full justify-start gap-3">
              <MessageCircle className="h-5 w-5 text-primary" />
              <span>Chat with Support</span>
            </Button>
            <Button variant="outline" className="w-full justify-start gap-3">
              <Mail className="h-5 w-5 text-primary" />
              <span>Email Support</span>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
