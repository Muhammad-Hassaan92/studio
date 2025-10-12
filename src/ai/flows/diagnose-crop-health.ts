'use server';
/**
 * @fileOverview This file defines a Genkit flow for diagnosing crop health from an image.
 *
 * - diagnoseCropHealth - A function that takes an image and crop type, and returns a health analysis.
 * - DiagnoseCropHealthInput - The input type for the diagnoseCropHealth function.
 * - DiagnoseCropHealthOutput - The return type for the diagnoseCropHealth function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DiagnoseCropHealthInputSchema = z.object({
  cropType: z.string().describe('The type of crop being analyzed (e.g., Wheat, Rice, Cotton).'),
  imageUrl: z.string().url().describe("A public URL of the crop image to be analyzed."),
});
export type DiagnoseCropHealthInput = z.infer<typeof DiagnoseCropHealthInputSchema>;

const DiagnoseCropHealthOutputSchema = z.object({
  disease: z.string().describe('The common name of the detected disease. If the plant is healthy, this should be "Healthy".'),
  confidence: z.string().describe('The confidence level of the diagnosis, as a percentage (e.g., "95%").'),
  advice: z.string().describe('A short, actionable paragraph with treatment suggestions or confirmation of health.'),
});
export type DiagnoseCropHealthOutput = z.infer<typeof DiagnoseCropHealthOutputSchema>;

export async function diagnoseCropHealth(input: DiagnoseCropHealthInput): Promise<DiagnoseCropHealthOutput> {
  return diagnoseCropHealthFlow(input);
}

const prompt = ai.definePrompt({
  name: 'diagnoseCropHealthPrompt',
  input: {schema: DiagnoseCropHealthInputSchema},
  output: {schema: DiagnoseCropHealthOutputSchema},
  prompt: `You are an expert agricultural botanist specializing in plant disease detection for common crops in Pakistan.
  
Analyze the provided image of a {{cropType}} plant. Identify any visible diseases.

If a disease is detected, provide its common name, your confidence level in the diagnosis, and a brief, practical recommendation for treatment suitable for a local farmer.

If the plant appears healthy, state "Healthy", provide a confidence of "99%", and give a brief confirmation message.

Image to analyze: {{media url=imageUrl}}`,
});

const diagnoseCropHealthFlow = ai.defineFlow(
  {
    name: 'diagnoseCropHealthFlow',
    inputSchema: DiagnoseCropHealthInputSchema,
    outputSchema: DiagnoseCropHealthOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
