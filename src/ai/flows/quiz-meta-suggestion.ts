
'use server';

/**
 * @fileOverview This file defines a Genkit flow for suggesting a quiz title and description.
 *
 * @exported suggestQuizMeta - A function to trigger the metadata suggestion flow.
 * @exported QuizMetaSuggestionInput - The input type for the suggestQuizMeta function.
 * @exported QuizMetaSuggestionOutput - The output type for the suggestQuizMeta function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const QuizMetaSuggestionInputSchema = z.object({
  category: z.string().describe('The primary category of the quiz, e.g., Nigerian History.'),
  subTopics: z.array(z.string()).describe('A list of specific sub-topics to focus on.'),
});
export type QuizMetaSuggestionInput = z.infer<typeof QuizMetaSuggestionInputSchema>;

const QuizMetaSuggestionOutputSchema = z.object({
    title: z.string().describe('A creative and engaging title for the quiz.'),
    description: z.string().describe('A compelling and informative description for the quiz, inviting users to play.')
});
export type QuizMetaSuggestionOutput = z.infer<typeof QuizMetaSuggestionOutputSchema>;


export async function suggestQuizMeta(input: QuizMetaSuggestionInput): Promise<QuizMetaSuggestionOutput> {
  return suggestQuizMetaFlow(input);
}

const suggestQuizMetaPrompt = ai.definePrompt({
  name: 'suggestQuizMetaPrompt',
  input: {schema: QuizMetaSuggestionInputSchema},
  output: {schema: QuizMetaSuggestionOutputSchema},
  prompt: `You are an AI assistant skilled in content creation for online quizzes. Your task is to generate a creative, catchy title and a short, compelling description for a quiz.

  The quiz is based on the following topics:
  Primary Category: {{{category}}}
  Specific Sub-Topics: {{#each subTopics}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}

  The title should be exciting and make people want to click.
  The description should briefly explain what the quiz is about and encourage users to test their knowledge and compete for a prize.
  `,
});

const suggestQuizMetaFlow = ai.defineFlow(
  {
    name: 'suggestQuizMetaFlow',
    inputSchema: QuizMetaSuggestionInputSchema,
    outputSchema: QuizMetaSuggestionOutputSchema,
  },
  async input => {
    const {output} = await suggestQuizMetaPrompt(input);
    return output!;
  }
);
