'use server';
/**
 * @fileOverview Provides recipe suggestions based on a given crop.
 *
 * - generateRecipeSuggestions - A function that accepts a crop name and returns recipe ideas.
 * - GenerateRecipeSuggestionsInput - The input type for the generateRecipeSuggestions function.
 * - GenerateRecipeSuggestionsOutput - The return type for the generateRecipeSuggestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateRecipeSuggestionsInputSchema = z.object({
  cropName: z.string().describe('The name of the crop to generate recipes for.'),
});
export type GenerateRecipeSuggestionsInput = z.infer<typeof GenerateRecipeSuggestionsInputSchema>;

const RecipeSchema = z.object({
    recipeTitle: z.string().describe('The title of the recipe.'),
    ingredients: z.array(z.string()).describe('A list of key ingredients for the recipe.'),
});

const GenerateRecipeSuggestionsOutputSchema = z.object({
  recipes: z.array(RecipeSchema).describe('A list of recipe suggestions.'),
});
export type GenerateRecipeSuggestionsOutput = z.infer<typeof GenerateRecipeSuggestionsOutputSchema>;

export async function generateRecipeSuggestions(input: GenerateRecipeSuggestionsInput): Promise<GenerateRecipeSuggestionsOutput> {
  return generateRecipeSuggestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateRecipeSuggestionsPrompt',
  input: {schema: GenerateRecipeSuggestionsInputSchema},
  output: {schema: GenerateRecipeSuggestionsOutputSchema},
  prompt: `You are a creative chef. Brainstorm 3 simple and delicious recipes for the following ingredient: {{{cropName}}}. For each recipe, provide a catchy title and a list of the main ingredients.`,
});

const generateRecipeSuggestionsFlow = ai.defineFlow(
  {
    name: 'generateRecipeSuggestionsFlow',
    inputSchema: GenerateRecipeSuggestionsInputSchema,
    outputSchema: GenerateRecipeSuggestionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
