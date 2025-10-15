'use server';

/**
 * @fileOverview Summarizes yield data for a farm, highlighting key trends and potential issues.
 *
 * - summarizeYieldData - A function that summarizes yield data for a farm.
 * - SummarizeYieldDataInput - The input type for the summarizeYieldData function.
 * - SummarizeYieldDataOutput - The return type for the summarizeYieldData function.
 */

import {ai} from '@/ai/genkit';
import { googleAI } from '@genkit-ai/google-genai';
import {z} from 'genkit';

const SummarizeYieldDataInputSchema = z.object({
  farmName: z.string().describe('The name of the farm.'),
  cropType: z.string().describe('The type of crop grown on the farm.'),
  yieldData: z.string().describe('Yield data for the farm, including dates and quantities.'),
  weatherData: z.string().describe('Weather data for the farm, including rainfall and temperature.'),
  soilData: z.string().describe('Soil data for the farm, including moisture and nutrient levels.'),
});
export type SummarizeYieldDataInput = z.infer<typeof SummarizeYieldDataInputSchema>;

const SummarizeYieldDataOutputSchema = z.object({
  summary: z.string().describe('A summary of the yield data, highlighting key trends and potential issues.'),
  recommendations: z.string().describe('Recommendations for improving yield based on the analysis.'),
});
export type SummarizeYieldDataOutput = z.infer<typeof SummarizeYieldDataOutputSchema>;

export async function summarizeYieldData(input: SummarizeYieldDataInput): Promise<SummarizeYieldDataOutput> {
  return summarizeYieldDataFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeYieldDataPrompt',
  input: {schema: SummarizeYieldDataInputSchema},
  output: {schema: SummarizeYieldDataOutputSchema},
  model: googleAI.model('gemini-1.5-flash-latest'),
  prompt: `You are an expert agricultural advisor. Summarize the yield data for the farm, highlighting key trends and potential issues. Provide recommendations for improving yield based on the analysis.

Farm Name: {{{farmName}}}
Crop Type: {{{cropType}}}
Yield Data: {{{yieldData}}}
Weather Data: {{{weatherData}}}
Soil Data: {{{soilData}}}`,
});

const summarizeYieldDataFlow = ai.defineFlow(
  {
    name: 'summarizeYieldDataFlow',
    inputSchema: SummarizeYieldDataInputSchema,
    outputSchema: SummarizeYieldDataOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
