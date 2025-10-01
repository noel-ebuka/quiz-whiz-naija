
'use client';
import { useForm } from 'react-hook-form';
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
import { CalendarIcon, Sparkles, Upload, Loader2, Wand2, Lightbulb } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { useTransition, useState, useEffect } from 'react';
import { suggestQuestionAction } from './actions';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';

const topicHierarchy = {
  "History": ["Nigerian History", "World History", "Ancient Civilizations"],
  "Entertainment": ["Nollywood", "Hollywood", "Music", "Afrobeats"],
  "Sports": ["Nigerian Football", "International Football", "Basketball", "Athletics"],
  "Current Affairs": ["Nigerian Politics", "World News", "Technology Trends"],
  "Arts & Literature": ["Nigerian Authors", "Global Literature", "Visual Arts"],
  "Maths": ["Algebra", "Calculus", "Geometry", "Statistics"],
  "Sciences": ["Biology", "Chemistry", "Physics", "Computer Science"],
  "Nature": ["Animals", "Plants", "Ecosystems", "Geography"],
  "Automobiles and Engines": ["Car Brands", "F1 Racing", "Engine Mechanics"],
  "General": [] as string[],
};
topicHierarchy.General = Object.values(topicHierarchy).flat();


const quizFormSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters.'),
  description: z.string().min(10, 'Description must be at least 10 characters.'),
  category: z.string().min(1, 'Please select a category.'),
  entryFee: z.coerce.number().min(0, 'Entry fee cannot be negative.'),
  prizePool: z.coerce.number().min(0),
  participantLimitType: z.enum(['limited', 'unlimited']),
  participantLimit: z.coerce.number().optional(),
  questionCount: z.coerce.number().min(5, 'Must have at least 5 questions.'),
  entryStart: z.date({ required_error: "Entry start date is required."}),
  entryEnd: z.date({ required_error: "Entry end date is required."}),
  quizStart: z.date({ required_error: "Quiz start time is required."}),
  suggestedQuestion: z.string().optional(),
  timePerQuestion: z.coerce.number().min(5, 'Must be at least 5 seconds.'),
  aiSubTopics: z.array(z.string()).optional(),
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
  const [isPending, startTransition] = useTransition();
  const [isGeneratingMeta, setIsGeneratingMeta] = useState(false);
  const { toast } = useToast();
  const [creationMethod, setCreationMethod] = useState<'AI' | 'MANUAL'>('AI');

  const form = useForm<z.infer<typeof quizFormSchema>>({
    resolver: zodResolver(quizFormSchema),
    defaultValues: {
      ...(defaultValues || {
        title: '',
        description: '',
        entryFee: 100,
        prizePool: 1000,
        participantLimitType: 'limited',
        questionCount: 10,
        timePerQuestion: 15,
        aiSubTopics: [],
        entryStart: new Date(),
      }),
      participantLimit: defaultValues?.participantLimitType === 'limited' ? defaultValues.participantLimit : 100,
    },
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
        const subTopics = form.getValues('aiSubTopics');
        if (!subTopics || subTopics.length === 0) {
            toast({
                variant: 'destructive',
                title: 'Sub-topics Required',
                description: 'Please select at least one sub-topic to generate a title and description.',
            });
            return;
        }

        setIsGeneratingMeta(true);
        // In a real app, this would be an AI call.
        setTimeout(() => {
            form.setValue('title', `Awesome Quiz about ${subTopics.join(', ')}`);
            form.setValue('description', `This is an amazing and comprehensive quiz that covers ${subTopics.join(', ')}. Test your knowledge and win big!`);
            setIsGeneratingMeta(false);
            toast({
                title: 'Content Generated!',
                description: 'AI has created a title and description for your quiz.',
            });
        }, 1000);
    }

  const handleSuggestQuestion = () => {
    const category = form.getValues('category');
    if (!category) {
      toast({
        variant: 'destructive',
        title: 'Category Required',
        description: 'Please select a category before suggesting a question.',
      });
      return;
    }

    startTransition(async () => {
      const result = await suggestQuestionAction({ category });
      if (result.success && result.data) {
        form.setValue('suggestedQuestion', result.data.question, { shouldValidate: true });
        toast({
          title: 'Question Suggested!',
          description: 'An AI-powered question has been added below.',
        });
      } else {
        toast({
          variant: 'destructive',
          title: 'Suggestion Failed',
          description: result.error,
        });
      }
    });
  };

  function onSubmit(values: z.infer<typeof quizFormSchema>) {
    console.log(values);
    toast({
        title: isEditing ? 'Quiz Updated!' : 'Quiz Created!',
        description: isEditing ? 'Your quiz has been successfully updated.' : 'Your new quiz has been created as a draft.'
    })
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

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        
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
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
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
                        <FormLabel>Total Questions</FormLabel>
                        <FormControl>
                            <Input type="number" {...field} />
                        </FormControl>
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
            </div>

            <FormField
                control={form.control}
                name="participantLimitType"
                render={({ field }) => (
                    <FormItem className="space-y-3">
                    <FormLabel>Participant Limit</FormLabel>
                    <FormControl>
                        <RadioGroup
                        onValueChange={field.onChange}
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
        </div>
        
        <div className="space-y-4 rounded-lg border p-4">
            <h3 className="text-lg font-medium">Schedule</h3>
            <div className="grid md:grid-cols-3 gap-8">
                <FormField
                    control={form.control}
                    name="entryStart"
                    render={({ field }) => (
                        <FormItem className="flex flex-col">
                            <FormLabel>Entry Period Start</FormLabel>
                            <DateTimePicker field={field} />
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="entryEnd"
                    render={({ field }) => (
                        <FormItem className="flex flex-col">
                            <FormLabel>Entry Period End</FormLabel>
                            <DateTimePicker field={field} />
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
                            <FormMessage />
                        </FormItem>
                    )}
                />
            </div>
        </div>
        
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

            {creationMethod === 'AI' && (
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
                        <FormItem>
                            <FormLabel>Difficulty Level</FormLabel>
                            <Select defaultValue="MEDIUM">
                                <SelectTrigger>
                                    <SelectValue placeholder="Select difficulty" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="EASY">Easy</SelectItem>
                                    <SelectItem value="MEDIUM">Medium</SelectItem>
                                    <SelectItem value="HARD">Hard</SelectItem>
                                    <SelectItem value="EXPERT">Expert</SelectItem>
                                </SelectContent>
                            </Select>
                        </FormItem>
                    </div>
                     <Button type="button" variant="secondary" onClick={handleSuggestQuestion} disabled={isPending} className='w-full'>
                        {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                        Generate Full Question Set with AI
                    </Button>
                     <FormField
                        control={form.control}
                        name="suggestedQuestion"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>AI Suggested Question (Sample)</FormLabel>
                            <FormControl>
                                <Textarea placeholder="AI will suggest a sample question here..." {...field} readOnly={isPending} />
                            </FormControl>
                            <FormDescription>Click the button above to generate a full set of questions based on the selected parameters. A sample will appear here.</FormDescription>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>
            )}
             {creationMethod === 'MANUAL' && (
                 <div className="bg-muted/50 p-4 rounded-lg space-y-4">
                     <h4 className="font-semibold">Manual Upload</h4>
                      <Button type="button" variant="outline" className='w-full'>
                        <Upload className="mr-2 h-4 w-4" />
                        Upload Question Spreadsheet (.xlsx)
                    </Button>
                    <FormDescription>
                        Ensure your spreadsheet has the columns: 'Question', 'Option_A', 'Option_B', 'Option_C', 'Option_D', and 'Correct_Answer' (A, B, C, or D).
                    </FormDescription>
                 </div>
            )}
        </div>


        <Button type="submit" size="lg">{isEditing ? 'Save Changes' : (creationMethod === 'AI' ? 'Generate & Create Quiz' : 'Create Quiz from File')}</Button>
      </form>
    </Form>
  );
}

    