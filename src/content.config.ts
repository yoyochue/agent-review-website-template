import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { reviewSchema } from './schema/review';

const reviews = defineCollection({
  loader: glob({
    pattern: '**/review.yml',
    base: './public/reviews/runs',
    generateId: ({ entry }) => {
      // entry is like "20260718-143025-fix-lobby/review.yml"
      return entry.split('/')[0];
    }
  }),
  schema: reviewSchema
});

export const collections = { reviews };
