'use server';

import { optimizeYield, OptimizeYieldInput } from '@/ai/flows/content-optimization';
import { generateCropIdeas, GenerateCropIdeasInput } from '@/ai/flows/generate-content-ideas';
import type { CalendarEvent } from '@/lib/types';
import { z } from 'zod';

// Helper to extract crop name from description
const extractCropName = (description: string): string => {
    const patterns = [
      /Planting batch of ([\w\s]+)/i,
      /Harvest (\w+)/i,
      /Nutrient check for ([\w\s]+)/i,
      /(\w+) tray inspection/i,
    ];
    for (const pattern of patterns) {
      const match = description.match(pattern);
      if (match && match[1]) {
        return match[1].trim();
      }
    }
    return 'mixed greens'; // fallback
};

const ActionInputSchema = z.object({
  farm: z.string(),
  cropName: z.string(),
  growthStage: z.string(),
  currentLightHours: z.number(),
  currentNutrientLevel: z.string(),
});

export async function getYieldOptimizations(item: CalendarEvent) {
  try {
    const validatedInput = ActionInputSchema.parse({
      farm: item.farm,
      cropName: extractCropName(item.taskDescription),
      // These are mocked for demonstration as they are not in the base event data
      growthStage: 'Vegetative',
      currentLightHours: 16,
      currentNutrientLevel: '1200 ppm',
    });

    const result = await optimizeYield(validatedInput as OptimizeYieldInput);

    if (result && result.suggestions) {
        return { success: true, suggestions: result.suggestions };
    }
    return { success: false, error: 'AI model did not return suggestions.' };

  } catch (error) {
    console.error('Error getting optimizations:', error);
    if (error instanceof z.ZodError) {
      return { success: false, error: 'Invalid input data for optimization.' };
    }
    return { success: false, error: 'An unexpected error occurred while getting optimizations.' };
  }
}

const GenerateIdeasInputSchema = z.object({
  topic: z.string(),
});

export async function generateIdeas(topic: string) {
    try {
        const validatedInput = GenerateIdeasInputSchema.parse({ topic });
        const result = await generateCropIdeas(validatedInput as GenerateCropIdeasInput);

        if (result && result.ideas) {
            return { success: true, ideas: result.ideas };
        }
        return { success: false, error: 'AI model did not return ideas.' };
    } catch (error) {
        console.error('Error generating ideas:', error);
        if (error instanceof z.ZodError) {
            return { success: false, error: 'Invalid input data for idea generation.' };
        }
        return { success: false, error: 'An unexpected error occurred while generating ideas.' };
    }
}
