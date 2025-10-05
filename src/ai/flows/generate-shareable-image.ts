
'use server';

/**
 * @fileOverview A Genkit flow for generating a shareable image for a user's quiz results.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { googleAI } from '@genkit-ai/google-genai';

const GenerateShareableImageInputSchema = z.object({
  quizTitle: z.string().describe('The title of the quiz.'),
  score: z.number().describe('The score the user achieved.'),
  maxScore: z.number().describe('The maximum possible score for the quiz.'),
  prizePool: z.number().describe('The total prize pool for the quiz in NGN.'),
  username: z.string().describe('The username of the player.'),
});
export type GenerateShareableImageInput = z.infer<typeof GenerateShareableImageInputSchema>;

const GenerateShareableImageOutputSchema = z.object({
  imageUrl: z.string().describe("A data URI of the generated image. Expected format: 'data:image/png;base64,<encoded_data>'."),
});
export type GenerateShareableImageOutput = z.infer<typeof GenerateShareableImageOutputSchema>;

export async function generateShareableImage(input: GenerateShareableImageInput): Promise<GenerateShareableImageOutput> {
  return generateShareableImageFlow(input);
}

const generateShareableImageFlow = ai.defineFlow(
  {
    name: 'generateShareableImageFlow',
    inputSchema: GenerateShareableImageInputSchema,
    outputSchema: GenerateShareableImageOutputSchema,
  },
  async (input) => {
    
    const enticingPhrases = [
        "Think you can beat my score?",
        "I crushed it! Your turn?",
        "Top of the leaderboard looks good on me.",
        "Easy money! Come get some.",
        "Just won big. You're next!"
    ];
    // Use a deterministic way to pick a phrase.
    const phraseIndex = Math.floor(Date.now() / 1000) % enticingPhrases.length;
    const phrase = enticingPhrases[phraseIndex];

    const prompt = `
      Create a visually stunning and exciting social media image to share a quiz result for "QuizWhiz Naija".
      
      The image should have a vibrant, modern, and celebratory feel, using the brand's colors: emerald green, gold, and deep navy.
      
      It must prominently feature the following information:
      - The QuizWhiz Naija logo.
      - The username: "${input.username}"
      - The quiz title: "${input.quizTitle}"
      - The user's score, displayed boldly: "${input.score.toFixed(0)} / ${input.maxScore.toFixed(0)}"
      - The enticing phrase: "${phrase}"
      - The prize pool, clearly visible: "Prize: ₦${input.prizePool.toLocaleString()}"
      - A call to action: "Join now at QuizWhiz.ng"

      Arrange these elements in a clean, professional, and highly shareable layout. Add some dynamic background elements like confetti, abstract shapes, or subtle Nigerian patterns.
    `;

    const { media } = await ai.generate({
        model: googleAI.model('imagen-4.0-fast-generate-001'),
        prompt: prompt,
    });
    
    if (!media.url) {
        throw new Error('Image generation failed to return a URL.');
    }

    return { imageUrl: media.url };
  }
);
