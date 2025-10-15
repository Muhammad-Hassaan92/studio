'use server';
/**
 * @fileOverview A plant problem diagnosis AI agent.
 *
 * - diagnoseCropHealth - A function that handles the plant diagnosis process.
 * - DiagnoseCropHealthInput - The input type for the diagnoseCropHealth function.
 * - DiagnoseCropHealthOutput - The return type for the diagnoseCropHealth function.
 */

import {ai} from '@/ai/genkit';
import { googleAI } from '@genkit-ai/google-genai';
import {z} from 'genkit';

const DiagnoseCropHealthInputSchema = z.object({
  cropType: z.string().describe('The type of crop being analyzed.'),
  imageData: z
    .string()
    .describe(
      "A photo of the crop, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type DiagnoseCropHealthInput = z.infer<typeof DiagnoseCropHealthInputSchema>;

const DiagnoseCropHealthOutputSchema = z.object({
  disease: z.string().describe('The name of the detected disease, or "Healthy" if no disease is found.'),
  confidence: z.string().describe('The confidence level of the diagnosis (e.g., "High", "Medium", "Low").'),
  advice: z.string().describe('Actionable advice for the farmer based on the diagnosis.'),
});
export type DiagnoseCropHealthOutput = z.infer<typeof DiagnoseCropHealthOutputSchema>;

export async function diagnoseCropHealth(input: DiagnoseCropHealthInput): Promise<DiagnoseCropHealthOutput> {
  return diagnoseCropHealthFlow(input);
}

const prompt = ai.definePrompt({
  name: 'diagnoseCropHealthPrompt',
  input: {schema: DiagnoseCropHealthInputSchema},
  output: {schema: DiagnoseCropHealthOutputSchema},
  model: googleAI.model('gemini-1.5-flash-latest'),
  prompt: `You are a virtual agricultural advisor specializing in crop health.
Crop Type: {{{cropType}}}
Analyze the uploaded image and respond ONLY with a JSON object containing:
"disease", "confidence", and "advice".

Photo: {{media url=imageData}}`,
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
