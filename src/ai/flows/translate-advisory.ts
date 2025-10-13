'use server';

/**
 * @fileOverview A flow to translate the AI-powered advisory to the farmer's preferred language.
 *
 * - translateAdvisory - A function that translates the advisory message to the preferred language.
 * - TranslateAdvisoryInput - The input type for the translateAdvisory function.
 * - TranslateAdvisoryOutput - The return type for the translateAdvisory function.
 */

import {ai} from '@/ai/genkit';
import { googleAI } from '@genkit-ai/google-genai';
import {z} from 'genkit';

const TranslateAdvisoryInputSchema = z.object({
  advisoryMessage: z.string().describe('The AI-powered advisory message to be translated.'),
  preferredLanguage: z
    .enum(['en', 'ur'])
    .describe('The farmer\u2019s preferred language: en for English, ur for Urdu.'),
});

export type TranslateAdvisoryInput = z.infer<typeof TranslateAdvisoryInputSchema>;

const TranslateAdvisoryOutputSchema = z.object({
  translatedMessage: z.string().describe('The translated advisory message in the preferred language.'),
});

export type TranslateAdvisoryOutput = z.infer<typeof TranslateAdvisoryOutputSchema>;

export async function translateAdvisory(input: TranslateAdvisoryInput): Promise<TranslateAdvisoryOutput> {
  return translateAdvisoryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'translateAdvisoryPrompt',
  input: {schema: TranslateAdvisoryInputSchema},
  output: {schema: TranslateAdvisoryOutputSchema},
  model: googleAI.model('gemini-1.5-flash-latest'),
  prompt: `Translate the following advisory message to {{preferredLanguage}}:

  {{advisoryMessage}}`,
});

const translateAdvisoryFlow = ai.defineFlow(
  {
    name: 'translateAdvisoryFlow',
    inputSchema: TranslateAdvisoryInputSchema,
    outputSchema: TranslateAdvisoryOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
