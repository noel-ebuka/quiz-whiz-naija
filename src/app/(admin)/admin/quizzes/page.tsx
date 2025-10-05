
'use client';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { allQuizzes, type Quiz, loadData, saveData } from '@/lib/data-manager';
import { PlusCircle, CheckCircle, Clock, Users, XCircle, BarChart2, Pencil, AreaChart, FolderArchive, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';


export default function AdminQuizzesPage() {
    const [quizzes, setQuizzes] = useState<Quiz[]>([]);
    const { toast } = useToast();

    useEffect(() => {
        loadData();
        setQuizzes([...allQuizzes]);
    }, []);

    const handleDelete = (quizId: string) => {
        const quizIndex = allQuizzes.findIndex(q => q.id === quizId);
        if (quizIndex === -1) return;
        
        const quiz = allQuizzes[quizIndex];
        allQuizzes.splice(quizIndex, 1);
        saveData();

        setQuizzes(prevQuizzes => prevQuizzes.filter(q => q.id !== quizId));

        toast({
            variant: 'destructive',
            title: "Quiz Deleted",
            description: `The quiz "${quiz.title}" has been permanently deleted.`
        });
    };

    const statusInfo: { [key: string]: { icon: React.ReactNode; text: string; className: string; } } = {
        REGISTRATION_OPEN: {
            icon: <CheckCircle className="h-4 w-4" />,
            text: 'Registration Open',
            className: 'bg-green-100 text-green-700',
        },
        REGISTRATION_CLOSED: {
            icon: <XCircle className="h-4 w-4" />,
            text: 'Registration Closed',
            className: 'bg-yellow-100 text-yellow-700',
        },
        LIVE: {
            icon: <Clock className="h-4 w-4" />,
            text: 'Live Now',
            className: 'bg-blue-100 text-blue-700 animate-pulse',
        },
        COMPLETED: {
            icon: <BarChart2 className="h-4 w-4" />,
            text: 'Completed',
            className: 'bg-gray-100 text-gray-700',
        },
        DRAFT: {
            icon: <Pencil className="h-4 w-4" />,
            text: 'Draft',
            className: 'bg-gray-100 text-gray-500',
        },
    };

    const QuizCard = ({ quiz }: { quiz: Quiz }) => {
        const { icon, text, className } = statusInfo[quiz.status] || statusInfo.DRAFT;
        const participantProgress = quiz.participantLimit !== 'Unlimited' ? (quiz.participants / quiz.participantLimit) * 100 : 0;
        const isEditable = quiz.status === 'DRAFT' || quiz.status === 'REGISTRATION_OPEN';
        const canViewStats = quiz.status === 'LIVE' || quiz.status === 'COMPLETED';

        return (
            <div className="bg-card rounded-xl border border-border/50 hover:border-primary/50 transition-all duration-300 hover:shadow-lg group p-1 bg-gradient-to-br from-card via-card to-accent/5">
                <div className="bg-card rounded-lg h-full flex flex-col">
                    <CardHeader>
                        <div className="flex justify-between items-start mb-2">
                             <div className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-2 ${className}`}>
                                {icon}
                                <span>{text}</span>
                            </div>
                            <AlertDialog>
                                <AlertDialogTrigger asChild>
                                    <Button variant="ghost" size="icon" className="text-destructive h-8 w-8 opacity-50 group-hover:opacity-100">
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                    <AlertDialogHeader>
                                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                        <AlertDialogDescription>
                                            This will permanently delete the quiz "{quiz.title}". This action cannot be undone.
                                        </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                        <AlertDialogAction onClick={() => handleDelete(quiz.id)} className='bg-destructive hover:bg-destructive/90'>Delete</AlertDialogAction>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                        </div>
                        <CardTitle className="font-headline text-xl">{quiz.title}</CardTitle>
                        <CardDescription className='text-xs'>Category: {quiz.category}</CardDescription>
                    </CardHeader>
                    <CardContent className="flex-grow space-y-4">
                        <div className="space-y-3">
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Entry Fee</span>
                                <span className="font-semibold">₦{quiz.entryFee.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Prize Pool</span>
                                <span className="font-semibold text-primary">
                                    ₦{quiz.prizePool.toLocaleString()}
                                </span>
                            </div>
                        </div>
                        {quiz.participantLimit !== 'Unlimited' && (
                             <div>
                                <div className="flex justify-between text-sm mb-1 text-muted-foreground">
                                    <span className='flex items-center gap-1'><Users size={14} /> Participants</span>
                                    <span>{quiz.participants}/{quiz.participantLimit}</span>
                                </div>
                                <Progress value={participantProgress} className="h-2" />
                            </div>
                        )}
                    </CardContent>
                     <CardFooter className="gap-2">
                        <Button asChild variant="outline" size="sm" className="w-full" disabled={!isEditable}>
                           <Link href={`/admin/quizzes/${quiz.id}/edit`}>
                                <Pencil className="mr-2 h-4 w-4" /> Edit
                           </Link>
                        </Button>
                        <Button asChild size="sm" className="w-full" disabled={!canViewStats}>
                             <Link href={`/admin/quizzes/${quiz.id}/stats`}>
                                <AreaChart className="mr-2 h-4 w-4" /> View Stats
                             </Link>
                        </Button>
                    </CardFooter>
                </div>
            </div>
        );
    }

  return (
    <div className='space-y-6'>
       <div className="flex flex-row items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold tracking-tight font-headline">Quiz Management</h2>
              <p className="text-muted-foreground">Create, view, and manage all quizzes on the platform.</p>
            </div>
             <div className="flex items-center gap-2">
                <Link href="/admin/quizzes/drafts">
                    <Button variant="outline">
                        <FolderArchive className="mr-2 h-4 w-4" />
                        Drafts
                    </Button>
                </Link>
                <Link href="/admin/quizzes/create">
                <Button>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Create Quiz
                </Button>
                </Link>
            </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {quizzes.map((quiz) => (
                <QuizCard key={quiz.id} quiz={quiz} />
            ))}
        </div>
    </div>
  );
}
