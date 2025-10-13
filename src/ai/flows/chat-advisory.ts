
'use server';

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { ChatMessageSchema, type ChatMessage } from '@/lib/chat-types';

const ChatAdvisoryInputSchema = z.object({
  history: z.array(ChatMessageSchema),
  context: z.string().describe("Context about the user's farm, such as location and primary crops."),
  language: z.string().describe("The user's preferred language (e.g., 'en' for English, 'ur' for Urdu)."),
});
export type ChatAdvisoryInput = z.infer<typeof ChatAdvisoryInputSchema>;

export async function chatAdvisory(input: ChatAdvisoryInput): Promise<ReadableStream<string>> {
  const stream = await chatAdvisoryFlow(input);
  return stream;
}

const chatAdvisoryFlow = ai.defineFlow(
  {
    name: 'chatAdvisoryFlow',
    inputSchema: ChatAdvisoryInputSchema,
    outputSchema: z.string(),
  },
  async (input) => {
    const { stream } = await ai.generate({
      // REMOVED: Incorrect model override causing 404 errors.
      // The flow will now use the default model from genkit.ts.
      history: input.history,
      prompt: `You are ZaraiSense, an expert AI agricultural advisor for farmers in Pakistan.
      Your goal is to provide concise, actionable, and easy-to-understand advice.
      If the user asks in Urdu or another local language, respond in that language.
      Keep your answers helpful and focused on agriculture.

      Current Farm Context: ${input.context}
      User's Preferred Language: ${input.language}
      
      User question: ${input.history[input.history.length - 1].content}`,
      stream: true,
    });

    return stream.pipeThrough(
      new TransformStream<any, string>({
        transform(chunk, controller) {
          controller.enqueue(chunk.text());
        },
      })
    );
  }
);
