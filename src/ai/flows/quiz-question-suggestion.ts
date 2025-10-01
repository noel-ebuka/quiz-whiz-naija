'use server';

/**
 * @fileOverview This file defines a Genkit flow for suggesting quiz questions based on a given category.
 *
 * The flow uses a Large Language Model to generate relevant and engaging quiz questions, incorporating facts and figures where appropriate.
 *
 * @exported quizQuestionSuggestion - A function to trigger the question suggestion flow.
 * @exported QuizQuestionSuggestionInput - The input type for the quizQuestionSuggestion function.
 * @exported QuizQuestionSuggestionOutput - The output type for the quizQuestionSuggestion function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const QuizQuestionSuggestionInputSchema = z.object({
  category: z.string().describe('The category of the quiz, e.g., Nigerian History, Current Affairs.'),
});
export type QuizQuestionSuggestionInput = z.infer<typeof QuizQuestionSuggestionInputSchema>;

const QuizQuestionSuggestionOutputSchema = z.object({
  question: z.string().describe('A suggested quiz question based on the provided category.'),
});
export type QuizQuestionSuggestionOutput = z.infer<typeof QuizQuestionSuggestionOutputSchema>;

export async function quizQuestionSuggestion(input: QuizQuestionSuggestionInput): Promise<QuizQuestionSuggestionOutput> {
  return quizQuestionSuggestionFlow(input);
}

const quizQuestionSuggestionPrompt = ai.definePrompt({
  name: 'quizQuestionSuggestionPrompt',
  input: {schema: QuizQuestionSuggestionInputSchema},
  output: {schema: QuizQuestionSuggestionOutputSchema},
  prompt: `You are an AI assistant designed to generate quiz questions based on a given category.  The quiz should have information that is relevant to the category, incorporating facts and figures where appropriate.

  Category: {{{category}}}

  Question:`, // The question will be added in the flow
});

const quizQuestionSuggestionFlow = ai.defineFlow(
  {
    name: 'quizQuestionSuggestionFlow',
    inputSchema: QuizQuestionSuggestionInputSchema,
    outputSchema: QuizQuestionSuggestionOutputSchema,
  },
  async input => {
    const {output} = await quizQuestionSuggestionPrompt(input);
    return output!;
  }
);
