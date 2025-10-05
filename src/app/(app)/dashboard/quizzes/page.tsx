

'use client';
import { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { allQuizzes, type Quiz, loadData, saveData } from '@/lib/data-manager';
import { ArrowRight, Users, CheckCircle, Clock, XCircle, BarChart2, List } from 'lucide-react';
import Link from 'next/link';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import { isAfter } from 'date-fns';


export default function QuizzesPage() {
    const [quizzes, setQuizzes] = useState<{
        live: Quiz[];
        upcoming: Quiz[];
        completed: Quiz[];
    }>({ live: [], upcoming: [], completed: [] });

    useEffect(() => {
        loadData();
        // Logic to update quiz statuses based on time
        const now = new Date();
        let dataWasChanged = false;
        allQuizzes.forEach(quiz => {
            if (quiz.status === 'LIVE') {
                const quizStartTime = new Date(quiz.quizStart);
                const quizEndTime = new Date(quizStartTime.getTime() + quiz.durationMinutes * 60000);
                if (isAfter(now, quizEndTime)) {
                    quiz.status = 'COMPLETED';
                    dataWasChanged = true;
                }
            }
        });

        if (dataWasChanged) {
            saveData();
        }

        const liveQuizzes = allQuizzes.filter(q => q.status === 'LIVE' && q.status !== 'DRAFT');
        const upcomingQuizzes = allQuizzes.filter(q => (q.status === 'REGISTRATION_OPEN' || q.status === 'REGISTRATION_CLOSED') && q.status !== 'DRAFT');
        const completedQuizzes = allQuizzes.filter(q => q.status === 'COMPLETED' && q.status !== 'DRAFT');

        setQuizzes({
            live: liveQuizzes,
            upcoming: upcomingQuizzes,
            completed: completedQuizzes
        });
    }, []);

    const statusInfo: { [key: string]: { icon: React.ReactNode; text: string; className: string; } } = {
        REGISTRATION_OPEN: {
            icon: <CheckCircle className="h-4 w-4" />,
            text: 'Join Now',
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
            icon: <BarChart2 className="h-4 w-4" />,
            text: 'Draft',
            className: 'bg-gray-100 text-gray-500',
        },
    };

    const QuizCard = ({ quiz, isCompleted = false }: { quiz: Quiz, isCompleted?: boolean }) => {
        const { text } = statusInfo[quiz.status] || statusInfo.DRAFT;
        const participantProgress = quiz.participantLimit !== 'Unlimited' ? (quiz.participants / quiz.participantLimit) * 100 : 0;
        
        return (
            <div className={cn(
                "bg-card rounded-xl border border-border/50 hover:border-primary/50 transition-all duration-300 hover:shadow-lg group p-1 bg-gradient-to-br from-card via-card to-accent/5",
                isCompleted && "opacity-70 hover:opacity-100"
            )}>
                 <Link href={`/dashboard/quizzes/${quiz.id}`} className="h-full">
                    <div className="bg-card rounded-lg h-full flex flex-col">
                        <CardHeader>
                            <span className="px-3 py-1 bg-primary/10 text-primary self-start rounded-full text-xs font-medium">
                                {quiz.category}
                            </span>
                            <CardTitle className="font-headline text-xl pt-2">{quiz.title}</CardTitle>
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
                        <CardFooter>
                            <Button
                                className="w-full"
                                variant={quiz.status === 'LIVE' ? 'default' : 'outline'}
                                disabled={quiz.status !== 'REGISTRATION_OPEN' && quiz.status !== 'LIVE'}
                            >
                                {quiz.status === 'LIVE' ? 'Play Now' : text}
                                {(quiz.status === 'REGISTRATION_OPEN' || quiz.status === 'LIVE') && <ArrowRight className="ml-2 h-4 w-4" />}
                            </Button>
                        </CardFooter>
                    </div>
                </Link>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <div className="flex flex-row items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold tracking-tight font-headline">All Quizzes</h2>
                <p className="text-muted-foreground">Find a quiz and test your knowledge.</p>
              </div>
              <Link href="/dashboard/quizzes/my-quizzes">
                <Button variant="outline">
                  <List className="mr-2 h-4 w-4" />
                  My Quizzes
                </Button>
              </Link>
            </div>
            
            {quizzes.live.length > 0 && (
                <section>
                    <h3 className="text-xl font-bold tracking-tight font-headline mb-4">Live Now</h3>
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {quizzes.live.map((quiz) => (
                            <QuizCard key={quiz.id} quiz={quiz} />
                        ))}
                    </div>
                </section>
            )}

            {quizzes.upcoming.length > 0 && (
                <section>
                    <h3 className="text-xl font-bold tracking-tight font-headline mb-4">Upcoming</h3>
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {quizzes.upcoming.map((quiz) => (
                            <QuizCard key={quiz.id} quiz={quiz} />
                        ))}
                    </div>
                </section>
            )}

            {quizzes.completed.length > 0 && (
                <section>
                    <h3 className="text-xl font-bold tracking-tight font-headline mb-4">Completed</h3>
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {quizzes.completed.map((quiz) => (
                            <QuizCard key={quiz.id} quiz={quiz} isCompleted={true} />
                        ))}
                    </div>
                </section>
            )}

            {quizzes.live.length === 0 && quizzes.upcoming.length === 0 && quizzes.completed.length === 0 && (
                <Card>
                    <CardContent className="p-8 text-center text-muted-foreground">
                        No quizzes are available at the moment. Please check back later!
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
