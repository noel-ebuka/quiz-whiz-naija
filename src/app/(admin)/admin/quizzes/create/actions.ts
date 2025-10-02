
'use server';

import { quizQuestionSuggestion, QuizQuestionSuggestionOutput, QuizQuestionSuggestionInput } from '@/ai/flows/quiz-question-suggestion';
import { z } from 'zod';

type SuggestionResult = {
  success: boolean;
  data?: QuizQuestionSuggestionOutput;
  error?: string;
};

export async function suggestQuestionAction(input: QuizQuestionSuggestionInput): Promise<SuggestionResult> {
  try {
    const result = await quizQuestionSuggestion(input);
    return { success: true, data: result };
  } catch (error) {
    console.error('AI suggestion failed:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
    return { success: false, error: `Failed to generate questions. ${errorMessage}` };
  }
}
