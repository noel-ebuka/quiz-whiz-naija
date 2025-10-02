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

export const QuizQuestionSchema = z.object({
  questionText: z.string().describe('The text of the quiz question.'),
  options: z.object({
    A: z.string(),
    B: z.string(),
    C: z.string(),
    D: z.string(),
  }).describe('The multiple-choice options for the question.'),
  correctAnswer: z.enum(['A', 'B', 'C', 'D']).describe('The key of the correct option (A, B, C, or D).'),
});
export type QuizQuestion = z.infer<typeof QuizQuestionSchema>;

const QuizQuestionSuggestionInputSchema = z.object({
  category: z.string().describe('The primary category of the quiz, e.g., Nigerian History, Current Affairs.'),
  subTopics: z.array(z.string()).describe('A list of specific sub-topics to focus on within the main category.'),
  questionCount: z.coerce.number().min(5).max(50).describe('The number of questions to generate.'),
  difficulty: z.enum(['EASY', 'MEDIUM', 'HARD', 'EXPERT']).describe('The difficulty level of the questions.'),
});
export type QuizQuestionSuggestionInput = z.infer<typeof QuizQuestionSuggestionInputSchema>;

const QuizQuestionSuggestionOutputSchema = z.object({
  questions: z.array(QuizQuestionSchema).describe('An array of generated quiz questions.'),
});
export type QuizQuestionSuggestionOutput = z.infer<typeof QuizQuestionSuggestionOutputSchema>;


export async function quizQuestionSuggestion(input: QuizQuestionSuggestionInput): Promise<QuizQuestionSuggestionOutput> {
  return quizQuestionSuggestionFlow(input);
}

const quizQuestionSuggestionPrompt = ai.definePrompt({
  name: 'quizQuestionSuggestionPrompt',
  input: {schema: QuizQuestionSuggestionInputSchema},
  output: {schema: QuizQuestionSuggestionOutputSchema},
  prompt: `You are an AI assistant designed to generate a set of high-quality quiz questions. The quiz should be engaging, informative, and relevant to the provided category and sub-topics, incorporating facts and figures where appropriate.

  Generate exactly {{{questionCount}}} questions.
  The difficulty level for the questions should be {{{difficulty}}}.

  Primary Category: {{{category}}}
  Specific Sub-Topics to focus on: {{#each subTopics}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}

  For each question, provide four multiple-choice options (A, B, C, D) and clearly indicate the correct answer. Ensure the incorrect options are plausible but clearly wrong.
  `,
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
