'use server';

import { quizQuestionSuggestion, QuizQuestionSuggestionOutput } from '@/ai/flows/quiz-question-suggestion';
import { z } from 'zod';

const inputSchema = z.object({
  category: z.string(),
});

type SuggestionResult = {
  success: boolean;
  data?: QuizQuestionSuggestionOutput;
  error?: string;
};

export async function suggestQuestionAction(input: z.infer<typeof inputSchema>): Promise<SuggestionResult> {
  const parsedInput = inputSchema.safeParse(input);
  if (!parsedInput.success) {
    return { success: false, error: 'Invalid input.' };
  }

  try {
    const result = await quizQuestionSuggestion({ category: parsedInput.data.category });
    return { success: true, data: result };
  } catch (error) {
    console.error('AI suggestion failed:', error);
    return { success: false, error: 'Failed to generate a suggestion. Please try again.' };
  }
}
