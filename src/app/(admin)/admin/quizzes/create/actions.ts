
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
    // Ensure the output is valid before returning success
    if (result && Array.isArray(result.questions) && result.questions.length > 0) {
      return { success: true, data: result };
    } else {
      // Handle cases where the AI returns an empty or malformed success response
      return { success: false, error: 'The AI returned an invalid or empty response. Please try adjusting your topics or difficulty.' };
    }
  } catch (error) {
    console.error('AI suggestion failed:', error);
    // Consistently return a structured error
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
    return { 
      success: false, 
      error: `Failed to generate questions. ${errorMessage}` 
    };
  }
}
