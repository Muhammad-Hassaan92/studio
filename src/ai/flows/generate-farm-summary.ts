
'use server';

/**
 * @fileOverview Generates a concise, actionable summary for a farm based on its details and current weather.
 *
 * - generateFarmSummary - A function that analyzes farm and weather data.
 * - GenerateFarmSummaryInput - The input type for the function.
 * - GenerateFarmSummaryOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import { googleAI } from '@genkit-ai/google-genai';
import {z} from 'genkit';

const GenerateFarmSummaryInputSchema = z.object({
  farmName: z.string().describe("The name of the farm."),
  city: z.string().describe("The city where the farm is located."),
  area: z.number().describe("The area of the farm in acres."),
  primaryCrop: z.string().describe('The primary crop being cultivated by the farmer.'),
  weatherSummary: z.string().describe('A detailed summary of current and forecasted weather conditions, including temperature, rain probability, wind, and humidity.'),
});
export type GenerateFarmSummaryInput = z.infer<typeof GenerateFarmSummaryInputSchema>;

const GenerateFarmSummaryOutputSchema = z.object({
  summary: z.string().describe('A concise, actionable summary for the farmer, integrating weather data with farm context.'),
});
export type GenerateFarmSummaryOutput = z.infer<typeof GenerateFarmSummaryOutputSchema>;

export async function generateFarmSummary(input: GenerateFarmSummaryInput): Promise<GenerateFarmSummaryOutput> {
  return generateFarmSummaryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateFarmSummaryPrompt',
  input: {schema: GenerateFarmSummaryInputSchema},
  output: {schema: GenerateFarmSummaryOutputSchema},
  model: googleAI.model('gemini-1.5-flash-latest'),
  prompt: `You are an expert agricultural advisor. Based on the following farm and weather details, provide a short, actionable summary for the farmer.
Focus on the most critical information and provide one or two key recommendations.

Farm Details:
- Name: {{farmName}}
- Location: {{city}}
- Size: {{area}} acres
- Primary Crop: {{primaryCrop}}

Weather Data:
"{{weatherSummary}}"

Generate a summary that combines these details into a clear, easy-to-read paragraph.`,
});

const generateFarmSummaryFlow = ai.defineFlow(
  {
    name: 'generateFarmSummaryFlow',
    inputSchema: GenerateFarmSummaryInputSchema,
    outputSchema: GenerateFarmSummaryOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
