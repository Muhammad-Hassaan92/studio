'use server';

/**
 * @fileOverview An agentic workflow that monitors soil moisture levels and sends alerts to farmers via Firebase Cloud Messaging when levels fall below crop-specific thresholds.
 *
 * - automateIrrigationAlerts - A function that initiates the monitoring and alerting process.
 * - AutomateIrrigationAlertsInput - The input type for the automateIrrigationAlerts function.
 * - AutomateIrrigationAlertsOutput - The return type for the automateIrrigationAlerts function.
 */

import {ai} from '@/ai/genkit';
import { googleAI } from '@genkit-ai/google-genai';
import {z} from 'genkit';

const AutomateIrrigationAlertsInputSchema = z.object({
  farmId: z.string().describe('The ID of the farm.'),
  cropType: z.string().describe('The type of crop being grown.'),
  soilMoisture: z.number().describe('The current soil moisture level (percentage).'),
  moistureThreshold: z.number().describe('The minimum acceptable soil moisture level for the crop (percentage).'),
  fcmToken: z.string().describe('The Firebase Cloud Messaging token for the farmer.'),
});
export type AutomateIrrigationAlertsInput = z.infer<typeof AutomateIrrigationAlertsInputSchema>;

const AutomateIrrigationAlertsOutputSchema = z.object({
  alertSent: z.boolean().describe('Whether or not an alert was sent to the farmer.'),
  message: z.string().optional().describe('The message sent to the farmer, if any.'),
});
export type AutomateIrrigationAlertsOutput = z.infer<typeof AutomateIrrigationAlertsOutputSchema>;

export async function automateIrrigationAlerts(input: AutomateIrrigationAlertsInput): Promise<AutomateIrrigationAlertsOutput> {
  return automateIrrigationAlertsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'automateIrrigationAlertsPrompt',
  input: {schema: AutomateIrrigationAlertsInputSchema},
  output: {schema: AutomateIrrigationAlertsOutputSchema},
  model: googleAI.model('gemini-1.5-flash-latest'),
  prompt: `You are an agricultural advisor monitoring soil moisture levels for a farm.

  Farm ID: {{{farmId}}}
  Crop Type: {{{cropType}}}
  Current Soil Moisture: {{{soilMoisture}}}%
  Minimum Moisture Threshold: {{{moistureThreshold}}}%

  Your task is to determine if the soil moisture level is below the acceptable threshold for the crop.

  If the soil moisture is below the threshold, send an alert to the farmer via Firebase Cloud Messaging (FCM).
  Include a message in the alert recommending they increase irrigation.

  If the soil moisture is at or above the threshold, do not send an alert.
`,
});

const automateIrrigationAlertsFlow = ai.defineFlow(
  {
    name: 'automateIrrigationAlertsFlow',
    inputSchema: AutomateIrrigationAlertsInputSchema,
    outputSchema: AutomateIrrigationAlertsOutputSchema,
  },
  async input => {
    if (input.soilMoisture < input.moistureThreshold) {
      // Simulate sending an FCM message (replace with actual FCM integration)
      const message = `Alert: Soil moisture for your ${input.cropType} crop on farm ${input.farmId} is below the critical threshold (${input.soilMoisture}% < ${input.moistureThreshold}%). Please increase irrigation frequency.`;
      console.log(`Sending FCM message to token ${input.fcmToken}: ${message}`);

      // In a real implementation, you would use the Firebase Admin SDK to send the FCM message.
      // Example:
      // const messaging = getMessaging();
      // await messaging.send({
      //   notification: {
      //     title: 'Irrigation Alert',
      //     body: message,
      //   },
      //   token: input.fcmToken,
      // });

      return {
        alertSent: true,
        message: message,
      };
    } else {
      return {
        alertSent: false,
      };
    }
  }
);
