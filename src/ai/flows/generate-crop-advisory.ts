'use server';
/**
 * @fileOverview This file defines a Genkit flow for generating AI-driven crop advisories based on crop data (yield, weather, soil).
 *
 * - generateCropAdvisory - A function that takes crop data as input and returns AI-driven recommendations.
 * - GenerateCropAdvisoryInput - The input type for the generateCropAdvisory function.
 * - GenerateCropAdvisoryOutput - The return type for the generateCropAdvisory function.
 */

import {ai} from '@/ai/genkit';
import { googleAI } from '@genkit-ai/google-genai';
import {z} from 'genkit';

const GenerateCropAdvisoryInputSchema = z.object({
  yieldData: z.string().describe('Yield data for the crop.'),
  weatherData: z.string().describe('Weather data for the crop.'),
  soilData: z.string().describe('Soil data for the crop.'),
  cropType: z.string().describe('The type of crop.'),
  farmLocation: z.string().describe('The location of the farm.'),
});
export type GenerateCropAdvisoryInput = z.infer<typeof GenerateCropAdvisoryInputSchema>;

const GenerateCropAdvisoryOutputSchema = z.object({
  recommendation: z.string().describe('AI-driven recommendation for improving crop yields.'),
});
export type GenerateCropAdvisoryOutput = z.infer<typeof GenerateCropAdvisoryOutputSchema>;

export async function generateCropAdvisory(input: GenerateCropAdvisoryInput): Promise<GenerateCropAdvisoryOutput> {
  return generateCropAdvisoryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateCropAdvisoryPrompt',
  input: {schema: GenerateCropAdvisoryInputSchema},
  output: {schema: GenerateCropAdvisoryOutputSchema},
  model: googleAI.model('gemini-1.5-flash-latest'),
  prompt: `You are an AI-powered agricultural advisor. Analyze the following crop data and provide a specific, actionable recommendation to the farmer for improving crop yields for {{{cropType}}} at {{{farmLocation}}}.

Yield Data: {{{yieldData}}}
Weather Data: {{{weatherData}}}
Soil Data: {{{soilData}}}

Based on this data, what is your recommendation?`,
});

const generateCropAdvisoryFlow = ai.defineFlow(
  {
    name: 'generateCropAdvisoryFlow',
    inputSchema: GenerateCropAdvisoryInputSchema,
    outputSchema: GenerateCropAdvisoryOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
