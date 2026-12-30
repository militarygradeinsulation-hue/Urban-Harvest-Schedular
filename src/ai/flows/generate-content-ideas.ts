'use server';
/**
 * @fileOverview Brainstorms new crop ideas for vertical farming.
 *
 * - generateCropIdeas - A function that accepts a topic and returns a list of crop ideas.
 * - GenerateCropIdeasInput - The input type for the generateCropIdeas function.
 * - GenerateCropIdeasOutput - The return type for the generateCropIdeas function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateCropIdeasInputSchema = z.object({
  topic: z.string().describe('The desired characteristic or category of crops to generate ideas for (e.g., "fast-growing leafy greens", "high-yield herbs").'),
});
export type GenerateCropIdeasInput = z.infer<typeof GenerateCropIdeasInputSchema>;

const IdeaSchema = z.object({
    cropName: z.string().describe('The name of the crop.'),
    growingTips: z.string().describe('A brief tip for growing this crop in a vertical farm.'),
    suggestedUse: z.string().describe('A common culinary use for the crop.'),
});

const GenerateCropIdeasOutputSchema = z.object({
  ideas: z.array(IdeaSchema).describe('A list of crop ideas.'),
});
export type GenerateCropIdeasOutput = z.infer<typeof GenerateCropIdeasOutputSchema>;

export async function generateCropIdeas(input: GenerateCropIdeasInput): Promise<GenerateCropIdeasOutput> {
  return generateCropIdeasFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateCropIdeasPrompt',
  input: {schema: GenerateCropIdeasInputSchema},
  output: {schema: GenerateCropIdeasOutputSchema},
  prompt: `You are an expert in hydroponics and urban vertical farming. Brainstorm 5 crop ideas for the following category: {{{topic}}}. For each idea, provide the crop name, a key growing tip for vertical farms, and a suggested culinary use.`,
});

const generateCropIdeasFlow = ai.defineFlow(
  {
    name: 'generateCropIdeasFlow',
    inputSchema: GenerateCropIdeasInputSchema,
    outputSchema: GenerateCropIdeasOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
