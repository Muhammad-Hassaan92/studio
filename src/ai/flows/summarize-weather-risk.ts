'use server';

/**
 * @fileOverview Analyzes weather data to provide a risk summary and advice.
 *
 * - summarizeWeatherRisk - A function that analyzes weather data for a given crop.
 * - SummarizeWeatherRiskInput - The input type for the function.
 * - SummarizeWeatherRiskOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import { googleAI } from '@genkit-ai/google-genai';
import {z} from 'genkit';

const SummarizeWeatherRiskInputSchema = z.object({
  weatherSummary: z.string().describe('A detailed summary of current and forecasted weather conditions, including temperature, rain probability, wind, and humidity.'),
  primaryCrop: z.string().describe('The primary crop being cultivated by the farmer.'),
});
export type SummarizeWeatherRiskInput = z.infer<typeof SummarizeWeatherRiskInputSchema>;

const SummarizeWeatherRiskOutputSchema = z.object({
  riskLevel: z.enum(['Low', 'Medium', 'High']).describe('The overall risk level based on the weather.'),
  advice: z.string().describe('Actionable advice for the farmer to mitigate any weather-related risks.'),
});
export type SummarizeWeatherRiskOutput = z.infer<typeof SummarizeWeatherRiskOutputSchema>;

export async function summarizeWeatherRisk(input: SummarizeWeatherRiskInput): Promise<SummarizeWeatherRiskOutput> {
  return summarizeWeatherRiskFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeWeatherRiskPrompt',
  input: {schema: SummarizeWeatherRiskInputSchema},
  output: {schema: SummarizeWeatherRiskOutputSchema},
  model: googleAI.model('gemini-1.5-flash-latest'),
  prompt: `You are an expert agricultural meteorologist. Based on the following weather summary for a farm growing {{primaryCrop}}, assess the risk level and provide concise, actionable advice.

Weather Data:
"{{weatherSummary}}"

Your analysis should consider the impact of temperature, rain, wind, and humidity on the specified crop. Determine if the conditions are favorable or if they pose a risk (e.g., heat stress, fungal growth due to humidity, etc.).

Respond with a JSON object containing a 'riskLevel' ("Low", "Medium", or "High") and brief 'advice'.`,
});

const summarizeWeatherRiskFlow = ai.defineFlow(
  {
    name: 'summarizeWeatherRiskFlow',
    inputSchema: SummarizeWeatherRiskInputSchema,
    outputSchema: SummarizeWeatherRiskOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
