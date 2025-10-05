
'use client';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, Sparkles, Upload, Loader2, Wand2, Lightbulb, Send, Trash2, Pencil, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { useTransition, useState, useEffect, useMemo } from 'react';
import { suggestQuestionAction, suggestMetaAction } from './actions';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import type { QuizQuestionSuggestionOutput } from '@/ai/flows/quiz-question-suggestion';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { allQuizzes, saveData, quizQuestions as allQuizQuestions } from '@/lib/data-manager';
import { useRouter } from 'next/navigation';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';

const topicHierarchy = {
    "Maths": ["Mathematical Marvels", "Algebra and equations", "Geometry and shapes", "Calculus concepts", "Mathematical history", "Numbers & Statistics", "Famous mathematical constants", "Statistical methods", "Probability theories", "Number theory", "Math in Daily Life", "Financial mathematics", "Measurements and units", "Time calculations", "Practical applications"],
    "Sciences": ["Physics Fundamentals", "Laws of motion", "Energy and forces", "Quantum physics basics", "Famous physicists", "Chemistry Concepts", "Periodic table elements", "Chemical reactions", "Organic chemistry", "Laboratory equipment", "Biology Basics", "Cell structure", "Genetics and DNA", "Evolution theories", "Human biology", "Earth Sciences", "Geology and rocks", "Weather patterns", "Oceanography", "Environmental science", "Space & Astronomy", "Human Anatomy", "Tech Evolution"],
    "Nature": ["Animal Kingdom", "Endangered species", "Animal habitats", "Predator vs prey", "Marine life discoveries", "Plant World", "Tree species", "Flower identification", "Plant biology", "Botanical gardens", "Ecosystems & Biomes", "Rainforest facts", "Desert life", "Ocean ecosystems", "Conservation efforts", "Natural Phenomena", "Weather extremes", "Geological formations", "Natural disasters", "Climate patterns"],
    "Automobiles and Engines": ["Car Brands & History", "Automotive manufacturers", "Classic car models", "Company founders", "Brand evolution", "Engine Technology", "Combustion engines", "Electric vehicles", "Hybrid technology", "Engine components", "Racing & Motorsports", "Formula 1 history", "Rally championships", "Motorsport legends", "Racing circuits", "Automotive Innovations", "Safety features", "Fuel technology", "Autonomous vehicles", "Future trends", "Automotive World"],
    "General Knowledge": ["World Wonders", "Natural landmarks", "Man-made monuments", "UNESCO heritage sites", "Seven wonders ancient & modern", "Capital Cities Challenge", "Country capitals", "City nicknames", "Global skylines", "Time zone territories", "Flag Frenzy", "Country flag identification", "Historical flag changes", "Symbol meaning in flags", "State/provincial flags", "Everyday Facts", "Common knowledge", "Cultural norms", "World records", "Interesting trivia"],
    "Music": ["Music Masters", "Billboard chart toppers", "Grammy award winners", "One-hit wonders", "Music genre evolution", "Instruments & Theory", "Musical instruments", "Music notation", "Music theory basics", "Orchestra sections", "Global Music", "World music genres", "Traditional instruments", "Cultural music styles", "Music festivals", "Music Technology", "Recording history", "Digital music evolution", "Music production", "Audio equipment"],
    "History": ["Ancient Civilizations", "Egyptian pyramids & pharaohs", "Roman Empire timeline", "Greek mythology", "Medieval kingdoms", "World Wars Timeline", "Key battles & dates", "Military leaders", "Political alliances", "Technological advances", "Historical Figures", "Inventors & discoveries", "Political leaders", "Artists through ages", "Explorers & adventurers", "Modern History", "20th century events", "Cold War era", "Digital revolution", "Recent decades"],
    "Entertainment": ["Movie Mania", "Hollywood blockbusters", "Film directors & producers", "Oscar winners through history", "Box office records", "Television Titans", "Iconic TV shows by decade", "Reality competition shows", "Animated series classics", "Streaming service originals", "Celebrity Spotlight", "Famous biographies", "Celebrity relationships", "Net worth estimations", "Career beginnings", "Gaming & Digital", "Video game universe", "Internet culture", "App & software"],
    "Sports": ["Olympic Games", "Host cities through history", "Record-breaking athletes", "Summer vs winter sports", "Medal count by country", "Football/Soccer Global", "World Cup history", "Famous clubs & rivalries", "Player transfers & records", "League championships", "Basketball Legends", "NBA team histories", "Championship rings", "Player statistics", "International basketball", "Athletics & Records", "Track & field events", "Swimming champions", "Extreme sports", "Motorsports legends", "Other Sports", "Tennis grand slams", "Cricket world cups", "Golf championships", "Martial arts"],
    "Current Affairs": ["World News", "Recent headlines", "Political developments", "Scientific breakthroughs", "Cultural movements", "Technology Advances", "AI developments", "Space exploration updates", "Medical breakthroughs", "Environmental innovations", "Sports Updates", "Recent tournament results", "Player transfers & records", "Upcoming major events", "Rule changes", "Business & Economics", "Brand recognition", "Economic concepts", "Entrepreneur stories"],
    "Arts & Literature": ["Classic Literature", "Famous authors & pseudonyms", "Book to film adaptations", "Literary awards winners", "Opening lines recognition", "Poetry & Prose", "Famous poems & poets", "Literary devices", "Shakespearean works", "Modern poetry movements", "Visual Arts", "Painting styles & eras", "Famous artists & masterpieces", "Sculpture through ages", "Photography pioneers", "Performing Arts", "Broadway musicals", "Ballet & dance forms", "Opera classics", "Theater history"],
    "Food & Lifestyle": ["World Cuisine", "National dishes by country", "Cooking techniques", "Food origins & history", "Street food specialties", "Fast Food Facts", "Chain restaurant histories", "Secret menu items", "Global fast food variations", "Brand mascots & slogans", "Beverage Bonanza", "Coffee varieties & origins", "Tea types & traditions", "Soft drink inventions", "Alcoholic beverage production", "Dessert Delights", "Cake & pastry types", "Ice cream flavors worldwide", "Chocolate making process", "Baking science"],
    "Brain & Puzzles": ["Riddles & Wordplay", "Classic riddles", "Pun identification", "Word origin stories", "Language evolution", "Logic Puzzles", "Mathematical brain teasers", "Pattern recognition", "Sequence completion", "Critical thinking scenarios", "Visual Puzzles", "Optical illusions", "Spot the difference", "Hidden object games", "3D shape recognition"],
    "Culture & Society": ["Cultural Traditions", "Global festivals & holidays", "Traditional clothing", "Wedding customs worldwide", "Religious practices", "Travel & Tourism", "Famous hotels & resorts", "Airport codes", "Cruise destinations", "Adventure travel spots", "Mythology & Folklore", "Greek vs Roman gods", "Norse mythology", "African folk tales", "Asian mythological creatures"],
    "Home & Modern Life": ["Home & Lifestyle", "Interior design styles", "Architecture periods", "DIY trends", "Gardening techniques", "Fashion Through Decades", "Style evolution by era", "Designer brands history", "Fashion trend cycles", "Cultural fashion influences", "Sustainability & Eco", "Renewable energy sources", "Climate change facts", "Conservation efforts", "Green technology"],
    "Specialized Interests": ["Weather & Climate", "Natural disaster facts", "Climate zones", "Weather phenomenon", "Meteorological instruments", "Transportation", "Aircraft types & models", "Train systems worldwide", "Maritime history", "Public transit systems", "Education Systems", "Global university rankings", "Educational approaches", "Historical teaching methods", "Learning technologies"],
    "General": [] as string[],
};
topicHierarchy.General = Object.values(topicHierarchy).flat().filter(topic => topic.length > 0);

const QuizQuestionSchema = z.object({
  questionText: z.string().min(1, "Question text cannot be empty."),
  options: z.object({
    A: z.string().min(1, "Option A cannot be empty."),
    B: z.string().min(1, "Option B cannot be empty."),
    C: z.string().min(1, "Option C cannot be empty."),
    D: z.string().min(1, "Option D cannot be empty."),
  }),
  correctAnswer: z.enum(['A', 'B', 'C', 'D']),
});
export type QuizQuestion = z.infer<typeof QuizQuestionSchema>;


const quizFormSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(5, 'Title must be at least 5 characters.'),
  description: z.string().min(10, 'Description must be at least 10 characters.'),
  category: z.string().min(1, 'Please select a category.'),
  entryFee: z.coerce.number().min(0, 'Entry fee cannot be negative.'),
  prizePool: z.coerce.number().min(0),
  participantLimitType: z.enum(['limited', 'unlimited']),
  participantLimit: z.coerce.number().optional(),
  questionCount: z.coerce.number().min(5, 'Must have at least 5 questions.').max(150, 'Cannot exceed 150 questions for an AI quiz.'),
  durationMinutes: z.coerce.number().min(5, 'Duration must be at least 5 minutes.').default(120),
  entryStart: z.date({ required_error: "Entry start date is required."}),
  entryEnd: z.date({ required_error: "Entry end date is required."}),
  quizStart: z.date({ required_error: "Quiz start time is required."}),
  suggestedQuestion: z.string().optional(),
  timePerQuestion: z.coerce.number().min(5, 'Must be at least 5 seconds.'),
  aiSubTopics: z.array(z.string()).optional(),
  difficulty: z.enum(['EASY', 'MEDIUM', 'HARD', 'EXPERT']).default('MEDIUM'),
  questions: z.array(QuizQuestionSchema).min(1, "At least one question is required for the quiz."),
  lateEntryAllowed: z.boolean().default(true),
  lateEntryFeeMultiplier: z.coerce.number().min(1).default(1.3),
  lateEntryWindowMinutes: z.coerce.number().min(0),
  retakeFee: z.coerce.number().min(0),
}).refine(data => data.entryEnd > data.entryStart, {
    message: "Entry period end must be after the start date.",
    path: ["entryEnd"],
}).refine(data => data.quizStart > data.entryEnd, {
    message: "Quiz start time must be after the entry period ends.",
    path: ["quizStart"],
});

type QuizFormProps = {
  defaultValues?: Partial<z.infer<typeof quizFormSchema>>;
  isEditing?: boolean;
}

export function QuizForm({ defaultValues, isEditing = false }: QuizFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isGeneratingMeta, setIsGeneratingMeta] = useState(false);
  const { toast } = useToast();
  const [creationMethod, setCreationMethod] = useState<'AI' | 'MANUAL'>('AI');
  const [isFormInitialized, setIsFormInitialized] = useState(false);
  const [pendingBatch, setPendingBatch] = useState<number | null>(null);

  const form = useForm<z.infer<typeof quizFormSchema>>({
    resolver: zodResolver(quizFormSchema),
    // We will set defaultValues in a useEffect hook
  });
  
  useEffect(() => {
    if (isEditing && defaultValues) {
      form.reset(defaultValues);
    } else if (!isEditing) {
      const defaultDuration = 120;
      form.reset({
        title: '',
        description: '',
        category: '',
        entryFee: 100,
        prizePool: 1000,
        participantLimitType: 'limited',
        participantLimit: 100,
        questionCount: 10,
        timePerQuestion: 15,
        durationMinutes: defaultDuration,
        aiSubTopics: [],
        difficulty: 'MEDIUM',
        questions: [],
        entryStart: new Date(),
        entryEnd: new Date(new Date().getTime() + 24 * 60 * 60 * 1000),
        quizStart: new Date(new Date().getTime() + 2 * 24 * 60 * 60 * 1000),
        lateEntryAllowed: true,
        lateEntryFeeMultiplier: 1.3,
        lateEntryWindowMinutes: Math.floor(defaultDuration * 0.7),
        retakeFee: 200,
      });
    }
     setIsFormInitialized(true);
  }, [defaultValues, isEditing, form]);


  const { fields, append, remove, update } = useFieldArray({
    control: form.control,
    name: "questions",
  });

  const selectedCategory = form.watch('category');
  const selectedSubTopics = form.watch('aiSubTopics') || [];

  const handleSubTopicSelect = (subTopic: string) => {
    const currentSubTopics = form.getValues('aiSubTopics') || [];
    const newSubTopics = currentSubTopics.includes(subTopic)
      ? currentSubTopics.filter(st => st !== subTopic)
      : [...currentSubTopics, subTopic];
    form.setValue('aiSubTopics', newSubTopics, { shouldValidate: true });
  }

  const handleGenerateMeta = () => {
        const { category, aiSubTopics } = form.getValues();
        if (!category || !aiSubTopics || aiSubTopics.length === 0) {
            toast({
                variant: 'destructive',
                title: 'Category and Sub-topics Required',
                description: 'Please select a category and at least one sub-topic to generate a title and description.',
            });
            return;
        }

        setIsGeneratingMeta(true);
        startTransition(async () => {
            const result = await suggestMetaAction({ category, subTopics: aiSubTopics });
            if (result.success && result.data) {
                form.setValue('title', result.data.title);
                form.setValue('description', result.data.description);
                toast({
                    title: 'Content Generated!',
                    description: 'AI has created a title and description for your quiz.',
                });
            } else {
                 toast({
                    variant: 'destructive',
                    title: 'Generation Failed',
                    description: result.error || 'An unknown error occurred.',
                });
            }
            setIsGeneratingMeta(false);
        });
    }

  const handleGenerateBatch = (batchNumber: number) => {
    const { category, aiSubTopics, difficulty } = form.getValues();
    if (!category || !aiSubTopics || aiSubTopics.length === 0) {
      toast({
        variant: 'destructive',
        title: 'Category and Sub-topics Required',
        description: 'Please select a category and at least one sub-topic before generating questions.',
      });
      return;
    }

    setPendingBatch(batchNumber);
    startTransition(async () => {
       toast({
          title: `Generating Batch ${batchNumber}...`,
          description: `The AI is creating 50 questions for your bank. This might take a moment.`,
        });

      const result = await suggestQuestionAction({
          category,
          subTopics: aiSubTopics,
          questionCount: 50,
          difficulty,
      });

      if (result.success && result.data) {
        result.data.questions.forEach(q => append(q as any));
        toast({
          title: `Batch ${batchNumber} Generated!`,
          description: `${result.data.questions.length} new questions have been added to the bank.`,
        });
      } else {
        toast({
            variant: 'destructive',
            title: 'Generation Failed',
            description: result.error || 'An unknown error occurred while generating questions.',
        })
      }
      setPendingBatch(null);
    });
  };

  const handleRegenerateQuestion = (index: number) => {
    const { category, aiSubTopics, difficulty } = form.getValues();
     if (!category || !aiSubTopics || aiSubTopics.length === 0) {
      toast({
        variant: 'destructive',
        title: 'Category and Sub-topics Required',
        description: 'Please ensure category and sub-topics are selected to regenerate.',
      });
      return;
    }
    startTransition(async () => {
       toast({ title: 'Regenerating Question...' });
       const result = await suggestQuestionAction({
          category,
          subTopics: aiSubTopics,
          questionCount: 1,
          difficulty,
      });

      if (result.success && result.data && result.data.questions.length > 0) {
        update(index, result.data.questions[0] as any);
        toast({ title: 'Question Regenerated!' });
      } else {
        toast({ variant: 'destructive', title: 'Regeneration Failed', description: result.error || 'Could not regenerate question.' });
      }
    });
  }

  function processSubmit(values: z.infer<typeof quizFormSchema>) {
    const result = quizFormSchema.safeParse(values);
    if (!result.success) {
      console.error("Form validation failed", result.error.flatten());
      toast({
        variant: "destructive",
        title: "Validation Error",
        description: "Please check the form for errors. Make sure you have generated questions.",
      });
      return null;
    }
    return result.data;
  }

  function saveQuiz(values: z.infer<typeof quizFormSchema>, status: 'DRAFT' | 'REGISTRATION_OPEN') {
      const quizData = {
          ...values,
          id: values.id || `quiz-${Date.now()}`,
          status,
          createdBy: 'admin-1', // Assuming a logged in admin
          participants: 0,
          participantLimit: values.participantLimitType === 'unlimited' ? 'Unlimited' : values.participantLimit,
          entryStart: values.entryStart.toISOString(),
          entryEnd: values.entryEnd.toISOString(),
          quizStart: values.quizStart.toISOString(),
          retakeFee: values.retakeFee || values.entryFee * 2,
      };

      const quizIndex = allQuizzes.findIndex(q => q.id === quizData.id);
      const newQuizQuestions = quizData.questions.map(q => ({...q, quizId: quizData.id, id: `q-${Math.random()}`}));
      
      // Remove old questions for this quiz
      const otherQuestions = allQuizQuestions.filter(q => q.quizId !== quizData.id);
      allQuizQuestions.splice(0, allQuizQuestions.length, ...otherQuestions, ...newQuizQuestions);

      if (quizIndex > -1) {
          allQuizzes[quizIndex] = quizData as any;
      } else {
          allQuizzes.push(quizData as any);
      }
      saveData();
      return quizData;
  }

  function onSubmit(values: z.infer<typeof quizFormSchema>) {
    const validData = processSubmit(values);
    if (!validData) return;
    
    saveQuiz(validData, 'DRAFT');

    toast({
        title: isEditing ? 'Quiz Updated!' : 'Quiz Saved as Draft!',
        description: isEditing ? 'Your quiz has been successfully updated.' : 'Your new quiz has been saved as a draft.'
    })
    router.push('/admin/quizzes/drafts');
  }

  function onPublish(values: z.infer<typeof quizFormSchema>) {
    const validData = processSubmit(values);
    if (!validData) return;

    saveQuiz(validData, 'REGISTRATION_OPEN');
    
    toast({
        title: isEditing ? 'Quiz Changes Published!' : 'Quiz Published!',
        description: isEditing ? 'Your quiz updates are now live for registration.' : 'Your new quiz is live for registration.'
    })
    router.push('/admin/quizzes');
  }

  const DateTimePicker = ({ field }: { field: any }) => {
    const [date, setDate] = useState<Date | undefined>(field.value);
  
    const handleTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const [hours, minutes] = e.target.value.split(':').map(Number);
      const newDate = new Date(date || new Date());
      newDate.setHours(hours);
      newDate.setMinutes(minutes);
      setDate(newDate);
      field.onChange(newDate);
    };
  
    const handleDateChange = (selectedDate: Date | undefined) => {
      if (!selectedDate) return;
      const newDate = new Date(date || new Date());
      newDate.setFullYear(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate());
      setDate(newDate);
      field.onChange(newDate);
    }
  
    return (
      <Popover>
        <PopoverTrigger asChild>
          <FormControl>
            <Button
              variant={"outline"}
              className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}
            >
              {field.value ? format(field.value, "PPP, h:mm a") : <span>Pick a date</span>}
              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
            </Button>
          </FormControl>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar mode="single" selected={date} onSelect={handleDateChange} initialFocus />
           <div className="p-3 border-t border-border">
              <Input
                type="time"
                defaultValue={date ? format(date, 'HH:mm') : ''}
                onChange={handleTimeChange}
              />
            </div>
        </PopoverContent>
      </Popover>
    );
  };
  
  if (!isFormInitialized && !isEditing) {
    return null; // Or a loading spinner
  }


  return (
    <Form {...form}>
      <form className="space-y-8">
        
         <div className="space-y-4 rounded-lg border p-4">
            <h3 className="text-lg font-medium">Question Management</h3>
            <div className="flex space-x-2 rounded-lg bg-muted p-1">
                <Button type="button" onClick={() => setCreationMethod('AI')} variant={creationMethod === 'AI' ? 'default' : 'ghost'} className="flex-1">
                    <Wand2 className="mr-2 h-4 w-4" />
                    AI-Generated Questions
                </Button>
                <Button type="button" onClick={() => setCreationMethod('MANUAL')} variant={creationMethod === 'MANUAL' ? 'default' : 'ghost'} className="flex-1">
                    <Upload className="mr-2 h-4 w-4" />
                    Manual Excel Upload
                </Button>
            </div>
        </div>

        <div className="space-y-4 rounded-lg border p-4">
            <h3 className="text-lg font-medium">Core Details</h3>
             {creationMethod === 'AI' && (
                <div className='bg-muted/50 p-4 rounded-lg flex items-center gap-4'>
                    <p className="text-sm flex-grow">Use AI to generate a compelling title and description based on your selected topics below.</p>
                     <Button type="button" variant="ghost" size="sm" onClick={handleGenerateMeta} disabled={isGeneratingMeta}>
                        {isGeneratingMeta ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Lightbulb className="mr-2 h-4 w-4" />}
                        Generate
                    </Button>
                </div>
            )}
            <div className="grid md:grid-cols-2 gap-8">
            <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                <FormItem>
                    <FormLabel>Quiz Title</FormLabel>
                    <FormControl>
                    <Input placeholder="e.g., Nigerian History Challenge" {...field} />
                    </FormControl>
                    <FormMessage />
                </FormItem>
                )}
            />
            <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                <FormItem>
                    <FormLabel>Category</FormLabel>
                    <Select onValueChange={(value) => {
                        field.onChange(value);
                        form.setValue('aiSubTopics', []);
                    }} defaultValue={field.value}>
                    <FormControl>
                        <SelectTrigger>
                        <SelectValue placeholder="Select a quiz category" />
                        </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                        {Object.keys(topicHierarchy).map(cat => (
                           <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                        ))}
                    </SelectContent>
                    </Select>
                    <FormMessage />
                </FormItem>
                )}
            />
            </div>

            <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Description</FormLabel>
                <FormControl>
                    <Textarea placeholder="A brief description of the quiz." {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
        </div>


        <div className="space-y-4 rounded-lg border p-4">
            <h3 className="text-lg font-medium">Configuration</h3>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                <FormField
                    control={form.control}
                    name="entryFee"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Entry Fee (₦)</FormLabel>
                        <FormControl>
                            <Input type="number" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="prizePool"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Prize Pool (₦)</FormLabel>
                        <FormControl>
                            <Input type="number" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
                 <FormField
                    control={form.control}
                    name="questionCount"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Questions in Quiz</FormLabel>
                        <FormControl>
                            <Input type="number" {...field} />
                        </FormControl>
                         {creationMethod === 'AI' && <FormDescription>Max 150 for AI generation.</FormDescription>}
                        <FormMessage />
                        </FormItem>
                    )}
                />
                 <FormField
                    control={form.control}
                    name="timePerQuestion"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Time Per Question (s)</FormLabel>
                        <FormControl>
                            <Input type="number" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
                 <FormField
                    control={form.control}
                    name="durationMinutes"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Quiz Duration (minutes)</FormLabel>
                        <FormControl>
                            <Input type="number" {...field} />
                        </FormControl>
                        <FormDescription>Total time the quiz will be live.</FormDescription>
                        <FormMessage />
                        </FormItem>
                    )}
                />
            </div>

            <FormField
                control={form.control}
                name="participantLimitType"
                render={({ field }) => (
                    <FormItem className="space-y-3">
                    <FormLabel>Participant Limit</FormLabel>
                    <FormControl>
                        <RadioGroup
                        onValueChange={(value) => {
                            field.onChange(value);
                            if (value === 'unlimited') {
                                form.setValue('participantLimit', 0);
                            }
                        }}
                        defaultValue={field.value}
                        className="flex items-center space-x-4"
                        >
                        <FormItem className="flex items-center space-x-2 space-y-0">
                            <FormControl>
                            <RadioGroupItem value="limited" />
                            </FormControl>
                            <FormLabel className="font-normal">Limited</FormLabel>
                        </FormItem>
                        <FormItem className="flex items-center space-x-2 space-y-0">
                            <FormControl>
                            <RadioGroupItem value="unlimited" />
                            </FormControl>
                            <FormLabel className="font-normal">Unlimited</FormLabel>
                        </FormItem>
                        </RadioGroup>
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
            />
            {form.watch('participantLimitType') === 'limited' && (
                <FormField
                    control={form.control}
                    name="participantLimit"
                    render={({ field }) => (
                        <FormItem className='max-w-xs'>
                        <FormLabel>Max Participants</FormLabel>
                        <FormControl>
                            <Input type="number" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
            )}
            
            <div className='pt-6 space-y-4'>
                <h4 className="font-medium">Special Fees</h4>
                 <div className="space-y-2">
                    <FormField
                        control={form.control}
                        name="lateEntryAllowed"
                        render={({ field }) => (
                            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                                <div className="space-y-0.5">
                                    <FormLabel>Allow Late Entry</FormLabel>
                                    <FormDescription>
                                        Allow users to join after the registration deadline for a higher fee.
                                    </FormDescription>
                                </div>
                                <FormControl>
                                    <Switch
                                        checked={field.value}
                                        onCheckedChange={field.onChange}
                                    />
                                </FormControl>
                            </FormItem>
                        )}
                    />
                </div>

                {form.watch('lateEntryAllowed') && (
                    <div className="grid md:grid-cols-2 gap-8 pl-2">
                        <FormField
                            control={form.control}
                            name="lateEntryFeeMultiplier"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Late Fee Multiplier</FormLabel>
                                    <FormControl><Input type="number" step="0.1" {...field} /></FormControl>
                                    <FormDescription>e.g., 1.5 for a 50% higher fee.</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="lateEntryWindowMinutes"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Late Entry Deadline (minutes after registration end)</FormLabel>
                                    <FormControl><Input type="number" {...field} /></FormControl>
                                    <FormDescription>Late entry is available for this many minutes after registration closes.</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>
                )}
                
                <FormField
                    control={form.control}
                    name="retakeFee"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Retake Fee (₦)</FormLabel>
                        <FormControl>
                            <Input type="number" {...field} placeholder="Default: 2x Entry Fee" />
                        </FormControl>
                         <FormDescription>Fee for users who want to retake a completed quiz. Set to 0 to disable retakes.</FormDescription>
                        <FormMessage />
                        </FormItem>
                    )}
                />

            </div>
        </div>
        
        <div className="space-y-4 rounded-lg border p-4">
            <h3 className="text-lg font-medium">Schedule</h3>
            <div className="grid md:grid-cols-3 gap-8">
                <FormField
                    control={form.control}
                    name="entryStart"
                    render={({ field }) => (
                        <FormItem className="flex flex-col">
                            <FormLabel>Registration Start</FormLabel>
                            <DateTimePicker field={field} />
                            <FormDescription>When users can start joining.</FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="entryEnd"
                    render={({ field }) => (
                        <FormItem className="flex flex-col">
                            <FormLabel>Registration End</FormLabel>
                            <DateTimePicker field={field} />
                             <FormDescription>Deadline for normal entry.</FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="quizStart"
                    render={({ field }) => (
                         <FormItem className="flex flex-col">
                            <FormLabel>Quiz Start Time</FormLabel>
                            <DateTimePicker field={field} />
                            <FormDescription>When the quiz becomes playable.</FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                />
            </div>
        </div>
        
        {creationMethod === 'AI' && (
            <div className="space-y-4 rounded-lg border p-4">
                 <h3 className="text-lg font-medium">AI Generation</h3>
                <div className="bg-muted/50 p-4 rounded-lg space-y-6">
                    <h4 className="font-semibold">AI Generation Parameters</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                         <FormField
                            control={form.control}
                            name="aiSubTopics"
                            render={() => (
                                <FormItem>
                                    <FormLabel>Specific AI Topics</FormLabel>
                                    <Popover>
                                        <PopoverTrigger asChild>
                                            <FormControl>
                                                <Button variant="outline" className="w-full justify-start font-normal h-auto min-h-10">
                                                    <div className="flex flex-wrap gap-1">
                                                        {selectedSubTopics.length > 0
                                                          ? selectedSubTopics.map(st => <Badge key={st}>{st}</Badge>)
                                                          : "Select sub-topics"}
                                                    </div>
                                                </Button>
                                            </FormControl>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-[--radix-popover-trigger-width] max-h-60 overflow-auto p-0">
                                            <div className="p-2">
                                                {(topicHierarchy[selectedCategory as keyof typeof topicHierarchy] || []).map(subTopic => (
                                                    <Button 
                                                        key={subTopic} 
                                                        variant="ghost" 
                                                        className={cn(
                                                            "w-full justify-start",
                                                            selectedSubTopics.includes(subTopic) && "bg-accent text-accent-foreground"
                                                        )}
                                                        onClick={() => handleSubTopicSelect(subTopic)}
                                                    >
                                                        {subTopic}
                                                    </Button>
                                                ))}
                                            </div>
                                        </PopoverContent>
                                    </Popover>
                                    <FormDescription>Select one or more sub-topics for the AI to focus on.</FormDescription>
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="difficulty"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Difficulty Level</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select difficulty" />
                                    </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    <SelectItem value="EASY">Easy</SelectItem>
                                    <SelectItem value="MEDIUM">Medium</SelectItem>
                                    <SelectItem value="HARD">Hard</SelectItem>
                                    <SelectItem value="EXPERT">Expert</SelectItem>
                                </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                    </div>
                     <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <Button type="button" variant="secondary" onClick={() => handleGenerateBatch(1)} disabled={isPending}>
                            {pendingBatch === 1 ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                            Generate Batch 1 (50 Qs)
                        </Button>
                         <Button type="button" variant="secondary" onClick={() => handleGenerateBatch(2)} disabled={isPending}>
                             {pendingBatch === 2 ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                            Generate Batch 2 (50 Qs)
                        </Button>
                         <Button type="button" variant="secondary" onClick={() => handleGenerateBatch(3)} disabled={isPending}>
                             {pendingBatch === 3 ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                            Generate Batch 3 (50 Qs)
                        </Button>
                    </div>
                     {fields.length > 0 && (
                        <div className="space-y-4">
                            <h4 className="font-semibold">Generated Questions ({fields.length} in bank)</h4>
                             <GeneratedQuestionsTable 
                                questions={fields as (QuizQuestion & {id: string})[]} 
                                onRemove={remove} 
                                onRegenerate={handleRegenerateQuestion}
                                onUpdate={update}
                                isPending={isPending}
                             />
                        </div>
                     )}
                </div>
            </div>
        )}
         {creationMethod === 'MANUAL' && (
            <div className="space-y-4 rounded-lg border p-4">
                 <h3 className="text-lg font-medium">Manual Upload</h3>
                 <div className="bg-muted/50 p-4 rounded-lg space-y-4">
                     <h4 className="font-semibold">Upload Questions</h4>
                      <Button type="button" variant="outline" className='w-full'>
                        <Upload className="mr-2 h-4 w-4" />
                        Upload Question Spreadsheet (.xlsx)
                    </Button>
                    <FormDescription>
                        Ensure your spreadsheet has the columns: 'Question', 'Option_A', 'Option_B', 'Option_C', 'Option_D', and 'Correct_Answer' (A, B, C, or D).
                    </FormDescription>
                 </div>
            </div>
        )}


        <div className="flex gap-4">
            <Button type="button" size="lg" variant="outline" onClick={form.handleSubmit(onSubmit)}>Save as Draft</Button>
            <Button type="button" size="lg" onClick={form.handleSubmit(onPublish)}>
                <Send className="mr-2 h-4 w-4" />
                {isEditing ? 'Save & Publish Changes' : 'Publish Quiz'}
            </Button>
        </div>
      </form>
    </Form>
  );
}

type GeneratedQuestionsTableProps = {
    questions: (QuizQuestion & {id: string})[];
    onRemove: (index: number) => void;
    onRegenerate: (index: number) => void;
    onUpdate: (index: number, value: QuizQuestion) => void;
    isPending: boolean;
}

function GeneratedQuestionsTable({ questions, onRemove, onRegenerate, onUpdate, isPending }: GeneratedQuestionsTableProps) {
    return (
        <div className="w-full overflow-x-auto">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead className='min-w-[250px]'>Question</TableHead>
                        <TableHead>A</TableHead>
                        <TableHead>B</TableHead>
                        <TableHead>C</TableHead>
                        <TableHead>D</TableHead>
                        <TableHead>Answer</TableHead>
                        <TableHead>Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {questions.map((q, index) => (
                        <TableRow key={q.id}>
                            <TableCell className="font-medium align-top">{q.questionText}</TableCell>
                            <TableCell className="align-top">{q.options.A}</TableCell>
                            <TableCell className="align-top">{q.options.B}</TableCell>
                            <TableCell className="align-top">{q.options.C}</TableCell>
                            <TableCell className="align-top">{q.options.D}</TableCell>
                            <TableCell className="align-top text-center font-bold text-primary">{q.correctAnswer}</TableCell>
                            <TableCell className="align-top flex gap-1">
                                <EditQuestionDialog question={q} onUpdate={(updatedQuestion) => onUpdate(index, updatedQuestion)}>
                                    <Button variant="ghost" size="icon">
                                        <Pencil className="h-4 w-4 text-blue-600" />
                                    </Button>
                                </EditQuestionDialog>
                                <Button variant="ghost" size="icon" onClick={() => onRegenerate(index)} disabled={isPending}>
                                    <RefreshCw className={`h-4 w-4 text-green-600 ${isPending && 'animate-spin'}`} />
                                </Button>
                                <Button variant="ghost" size="icon" onClick={() => onRemove(index)}>
                                    <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    )
}

type EditQuestionDialogProps = {
    question: QuizQuestion;
    onUpdate: (updatedQuestion: QuizQuestion) => void;
    children: React.ReactNode;
}

function EditQuestionDialog({ question, onUpdate, children }: EditQuestionDialogProps) {
    const [editedQuestion, setEditedQuestion] = useState(question);
    const [open, setOpen] = useState(false);

    const handleSave = () => {
        onUpdate(editedQuestion);
        setOpen(false);
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>{children}</DialogTrigger>
            <DialogContent className="max-w-3xl">
                <DialogHeader>
                    <DialogTitle>Edit Question</DialogTitle>
                    <DialogDescription>Make changes to the question, options, and correct answer.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="space-y-2">
                        <Label htmlFor="questionText">Question Text</Label>
                        <Textarea id="questionText" value={editedQuestion.questionText} onChange={(e) => setEditedQuestion({...editedQuestion, questionText: e.target.value})} rows={3} />
                    </div>
                     <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="optionA">Option A</Label>
                            <Input id="optionA" value={editedQuestion.options.A} onChange={(e) => setEditedQuestion({...editedQuestion, options: {...editedQuestion.options, A: e.target.value}})} />
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="optionB">Option B</Label>
                            <Input id="optionB" value={editedQuestion.options.B} onChange={(e) => setEditedQuestion({...editedQuestion, options: {...editedQuestion.options, B: e.target.value}})} />
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="optionC">Option C</Label>
                            <Input id="optionC" value={editedQuestion.options.C} onChange={(e) => setEditedQuestion({...editedQuestion, options: {...editedQuestion.options, C: e.target.value}})} />
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="optionD">Option D</Label>
                            <Input id="optionD" value={editedQuestion.options.D} onChange={(e) => setEditedQuestion({...editedQuestion, options: {...editedQuestion.options, D: e.target.value}})} />
                        </div>
                    </div>
                     <div className="space-y-2">
                        <Label>Correct Answer</Label>
                        <Select onValueChange={(value) => setEditedQuestion({...editedQuestion, correctAnswer: value as 'A'|'B'|'C'|'D'})} defaultValue={editedQuestion.correctAnswer}>
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="A">A</SelectItem>
                                <SelectItem value="B">B</SelectItem>
                                <SelectItem value="C">C</SelectItem>
                                <SelectItem value="D">D</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
                <DialogFooter>
                    <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                    <Button type="button" onClick={handleSave}>Save Changes</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

    
