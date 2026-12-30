'use server';
/**
 * @fileOverview Provides suggestions for improving crop yield in a vertical farm.
 *
 * - optimizeYield - A function that accepts crop details and returns optimization suggestions.
 * - OptimizeYieldInput - The input type for the optimizeYield function.
 * - OptimizeYieldOutput - The return type for the optimizeYield function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const OptimizeYieldInputSchema = z.object({
  farm: z.string().describe('The farm location where the crop is growing.'),
  cropName: z.string().describe('The name of the crop being grown.'),
  growthStage: z.string().describe('The current growth stage of the crop (e.g., Germination, Seedling, Vegetative, Flowering).'),
  currentLightHours: z.number().describe('The current number of hours of light the crop receives per day.'),
  currentNutrientLevel: z.string().describe('The current nutrient concentration (e.g., in ppm or EC).'),
});
export type OptimizeYieldInput = z.infer<typeof OptimizeYieldInputSchema>;

const OptimizeYieldOutputSchema = z.object({
  suggestions: z.array(z.string()).describe('A list of actionable suggestions for improving the crop yield or quality.'),
});
export type OptimizeYieldOutput = z.infer<typeof OptimizeYieldOutputSchema>;

export async function optimizeYield(input: OptimizeYieldInput): Promise<OptimizeYieldOutput> {
  return optimizeYieldFlow(input);
}

const prompt = ai.definePrompt({
  name: 'optimizeYieldPrompt',
  input: {schema: OptimizeYieldInputSchema},
  output: {schema: OptimizeYieldOutputSchema},
  prompt: `You are an agricultural AI specializing in vertical farm optimization. Analyze the following crop data and provide three actionable suggestions to improve yield, growth rate, or flavor profile.

Farm Location: {{{farm}}}
Crop: {{{cropName}}}
Current Growth Stage: {{{growthStage}}}
Current Light (hours/day): {{{currentLightHours}}}
Current Nutrient Level: {{{currentNutrientLevel}}}

Suggestions should be specific and practical for a controlled environment.
`,
});

const optimizeYieldFlow = ai.defineFlow(
  {
    name: 'optimizeYieldFlow',
    inputSchema: OptimizeYieldInputSchema,
    outputSchema: OptimizeYieldOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
