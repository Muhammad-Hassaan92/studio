import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

/**
 * The `ai` object is a global object that is used to register things with Genkit.
 *
 * It is pre-configured with the Google AI plugin.
 */
export const ai = genkit({
  plugins: [googleAI({ apiVersion: "v1" })],
  model: 'googleai/gemini-1.5-flash-latest',
});
