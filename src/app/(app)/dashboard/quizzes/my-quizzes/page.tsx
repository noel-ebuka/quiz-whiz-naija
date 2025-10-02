
'use client';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { allQuizzes, type Quiz, userTransactions, loadData } from '@/lib/data-manager';
import { ArrowRight, Users, CheckCircle, Clock, XCircle, BarChart2, List } from 'lucide-react';
import Link from 'next/link';
import { Progress } from '@/components/ui/progress';
import { LoadingSpinner } from '@/components/ui/loading-spinner';

export default function MyQuizzesPage() {
    const [myQuizzes, setMyQuizzes] = useState<Quiz[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadData();
        const userId = localStorage.getItem('loggedInUserId');
        if (userId) {
            const joinedQuizIds = new Set(userTransactions.filter(t => t.userId === userId && t.type === 'Entry Fee').map(t => t.quizId));
            const userQuizzes = allQuizzes.filter(q => joinedQuizIds.has(q.id));
            setMyQuizzes(userQuizzes);
        }
        setIsLoading(false);
    }, []);

    const statusInfo: { [key: string]: { icon: React.ReactNode; text: string; className: string; } } = {
        REGISTRATION_OPEN: {
            icon: <CheckCircle className="h-4 w-4" />,
            text: 'Joined',
            className: 'bg-green-100 text-green-700',
        },
        REGISTRATION_CLOSED: {
            icon: <XCircle className="h-4 w-4" />,
            text: 'Starts Soon',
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
            icon: <BarChart2 className="h-4 w-4" />,
            text: 'Draft',
            className: 'bg-gray-100 text-gray-500',
        },
    };

    const QuizCard = ({ quiz }: { quiz: Quiz }) => {
        const { text, icon, className } = statusInfo[quiz.status] || statusInfo.DRAFT;
        const participantProgress = quiz.participantLimit !== 'Unlimited' ? (quiz.participants / quiz.participantLimit) * 100 : 0;
        
        return (
            <div className="bg-card rounded-xl border border-border/50 hover:border-primary/50 transition-all duration-300 hover:shadow-lg group p-1 bg-gradient-to-br from-card via-card to-accent/5">
                <div className="bg-card rounded-lg h-full flex flex-col">
                    <CardHeader>
                        <div className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-2 self-start ${className}`}>
                            {icon}
                            <span>{text}</span>
                        </div>
                        <CardTitle className="font-headline text-xl pt-2">{quiz.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="flex-grow space-y-4">
                        <div className="space-y-3">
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
                    <CardFooter>
                        <Link href={`/dashboard/quizzes/${quiz.id}`} className="w-full">
                           <Button
                                className="w-full"
                                variant={quiz.status === 'LIVE' ? 'default' : 'outline'}
                            >
                                {quiz.status === 'LIVE' ? 'Play Now' : 'View Quiz'}
                                <ArrowRight className="ml-2 h-4 w-4" />
                            </Button>
                        </Link>
                    </CardFooter>
                </div>
            </div>
        );
    }
    
    if (isLoading) {
        return <div className="flex justify-center items-center h-full"><LoadingSpinner /></div>;
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-row items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight font-headline">My Quizzes</h2>
                    <p className="text-muted-foreground">A list of all the quizzes you have entered.</p>
                </div>
                <Link href="/dashboard/quizzes">
                    <Button variant="outline">
                        View All Quizzes
                    </Button>
                </Link>
            </div>

            {myQuizzes.length > 0 ? (
                 <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {myQuizzes.map((quiz) => (
                        <QuizCard key={quiz.id} quiz={quiz} />
                    ))}
                </div>
            ) : (
                <Card className="flex flex-col items-center justify-center py-20 text-center">
                    <CardHeader>
                        <CardTitle>You haven't joined any quizzes yet.</CardTitle>
                        <CardDescription>Browse the available quizzes and join one to start winning!</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Link href="/dashboard/quizzes">
                            <Button>
                                Find a Quiz
                            </Button>
                        </Link>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
