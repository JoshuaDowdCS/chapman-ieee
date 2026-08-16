import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const eventSchema = z.object({
  title: z.string(),
  date: z.coerce.date(),
  time: z.string().regex(/^\d{2}:\d{2}$/, 'Use HH:mm (24-hour) time'),
  location: z.string(),
  summary: z.string(),
  food: z.string().optional().default(''),
  upcoming: z.boolean().default(true),
});

const conferenceSchema = eventSchema
  .extend({
    endDate: z.coerce.date().optional(),
  })
  .refine((data) => !data.endDate || data.endDate.valueOf() >= data.date.valueOf(), {
    message: 'endDate must be on or after date',
    path: ['endDate'],
  });

const events = defineCollection({
  loader: glob({ base: './src/content/events', pattern: '**/*.md' }),
  schema: eventSchema,
});

const conferences = defineCollection({
  loader: glob({ base: './src/content/conferences', pattern: '**/*.md' }),
  schema: conferenceSchema,
});

export const collections = { events, conferences };
