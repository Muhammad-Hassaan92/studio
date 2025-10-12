'use server';

import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from '@google/generative-ai';
import { z } from 'zod';

// Schema for the output, ensuring the AI provides the data in the correct format.
const DiagnoseCropHealthOutputSchema = z.object({
  disease: z.string(),
  confidence: z.string(),
  advice: z.string(),
});

// Main function to run the crop health diagnosis.
export async function diagnoseCropHealth(input: {
  cropType: string;
  imageData: string; // Base64 encoded image data
  mimeType: string;
}) {
  // 1. Initialize the Google Generative AI client
  const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY!);
  const model = genAI.getGenerativeModel({ model: 'gemini-pro-vision' });

  // 2. Define safety settings for the AI model
  const safetySettings = [
    { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
    { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
    { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
    { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
  ];

  // 3. Construct the prompt for the AI
  const prompt = `
You are a virtual agricultural advisor specializing in crop health.
Crop Type: ${input.cropType}
Analyze the uploaded image and respond ONLY with a JSON object containing:
"disease", "confidence", and "advice".
`;

  const imagePart = {
    inlineData: {
      data: input.imageData,
      mimeType: input.mimeType,
    },
  };

  // 4. Call the AI model and get the response
  const result = await model.generateContentStream({
    contents: [{ role: 'user', parts: [imagePart, { text: prompt }] }],
    safetySettings,
    generationConfig: {
      temperature: 0, // Use 0 for deterministic JSON output
      responseMimeType: 'application/json',
    },
  });

  // 5. Process the streaming response to get the final JSON
  const response = await result.response;
  const jsonText = response.text().replace(/\`\`\`json\n?|\`\`\`/g, ''); // Clean up markdown
  const parsedJson = JSON.parse(jsonText);

  // 6. Validate the output against our schema and return
  return DiagnoseCropHealthOutputSchema.parse(parsedJson);
}
