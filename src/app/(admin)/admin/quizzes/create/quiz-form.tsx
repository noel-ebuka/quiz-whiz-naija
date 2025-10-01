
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
import { CalendarIcon, Sparkles, Upload, Loader2, Wand2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { useTransition, useState } from 'react';
import { suggestQuestionAction } from './actions';
import { useToast } from '@/hooks/use-toast';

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
        entryStart: new Date(),
      }),
      participantLimit: defaultValues?.participantLimitType === 'limited' ? defaultValues.participantLimit : 100,
    },
  });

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

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        
        <div className="space-y-4 rounded-lg border p-4">
            <h3 className="text-lg font-medium">Core Details</h3>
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
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                        <SelectTrigger>
                        <SelectValue placeholder="Select a quiz category" />
                        </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                        <SelectItem value="History">History</SelectItem>
                        <SelectItem value="Entertainment">Entertainment</SelectItem>
                        <SelectItem value="Sports">Sports</SelectItem>
                        <SelectItem value="Current Affairs">Current Affairs</SelectItem>
                        <SelectItem value="Arts & Literature">Arts & Literature</SelectItem>
                        <SelectItem value="Maths">Maths</SelectItem>
                        <SelectItem value="Sciences">Sciences</SelectItem>
                        <SelectItem value="Nature">Nature</SelectItem>
                        <SelectItem value="Automobiles and Engines">Automobiles and Engines</SelectItem>
                        <SelectItem value="General">General</SelectItem>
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
                        <FormLabel>Question Count</FormLabel>
                        <FormControl>
                            <Input type="number" {...field} readOnly={creationMethod === 'AI'} />
                        </FormControl>
                         {creationMethod === 'AI' && (
                            <FormDescription>AI generation is set to 150 questions.</FormDescription>
                        )}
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
                        <Popover>
                            <PopoverTrigger asChild>
                            <FormControl>
                                <Button
                                variant={"outline"}
                                className={cn(
                                    "pl-3 text-left font-normal",
                                    !field.value && "text-muted-foreground"
                                )}
                                >
                                {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                </Button>
                            </FormControl>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                            <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                            </PopoverContent>
                        </Popover>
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
                        <Popover>
                            <PopoverTrigger asChild>
                            <FormControl>
                                <Button
                                variant={"outline"}
                                className={cn(
                                    "pl-3 text-left font-normal",
                                    !field.value && "text-muted-foreground"
                                )}
                                >
                                {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                </Button>
                            </FormControl>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                            <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                            </PopoverContent>
                        </Popover>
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
                        <Popover>
                            <PopoverTrigger asChild>
                            <FormControl>
                                <Button
                                variant={"outline"}
                                className={cn(
                                    "pl-3 text-left font-normal",
                                    !field.value && "text-muted-foreground"
                                )}
                                >
                                {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                </Button>
                            </FormControl>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                            <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                            </PopoverContent>
                        </Popover>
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
                        <FormItem>
                            <FormLabel>Specific Topic</FormLabel>
                            <Select defaultValue="Movie Mania">
                                <SelectTrigger>
                                    <SelectValue placeholder="Select a topic" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Movie Mania">Movie Mania</SelectItem>
                                    <SelectItem value="Music Masters">Music Masters</SelectItem>
                                    <SelectItem value="Television Titans">Television Titans</SelectItem>
                                </SelectContent>
                            </Select>
                        </FormItem>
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

    

    