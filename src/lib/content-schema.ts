import { z } from 'astro/zod';

export const TOPICS = ['CS', 'AI', 'Math'] as const;
export type Topic = (typeof TOPICS)[number];

export const NOTE_MATURITIES = ['seed', 'budding', 'evergreen'] as const;
export type NoteMaturity = (typeof NOTE_MATURITIES)[number];

const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const ISO_DATETIME_RE = /^(\d{4})-(\d{2})-(\d{2})T/;

function isValidUtcCalendarDate(year: number, month: number, day: number): boolean {
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const candidate = new Date(Date.UTC(year, month - 1, day));
  return (
    candidate.getUTCFullYear() === year &&
    candidate.getUTCMonth() === month - 1 &&
    candidate.getUTCDate() === day
  );
}

function parseStrictDate(value: Date | string): Date | null {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }

  const trimmed = value.trim();
  const dateOnlyMatch = ISO_DATE_RE.exec(trimmed);
  if (dateOnlyMatch) {
    const year = Number(dateOnlyMatch[1]);
    const month = Number(dateOnlyMatch[2]);
    const day = Number(dateOnlyMatch[3]);
    if (!isValidUtcCalendarDate(year, month, day)) return null;
    return new Date(Date.UTC(year, month - 1, day));
  }

  const datetimeMatch = ISO_DATETIME_RE.exec(trimmed);
  if (datetimeMatch) {
    const year = Number(datetimeMatch[1]);
    const month = Number(datetimeMatch[2]);
    const day = Number(datetimeMatch[3]);
    if (!isValidUtcCalendarDate(year, month, day)) return null;
    const parsed = new Date(trimmed);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  return null;
}

export const strictDateSchema = z.union([z.date(), z.string()]).transform((val, ctx) => {
  const parsed = parseStrictDate(val);
  if (!parsed) {
    ctx.addIssue({
      code: 'custom',
      message: 'Expected a valid Date or ISO YYYY-MM-DD date string.',
    });
    return z.NEVER;
  }
  return parsed;
});

export const topicSchema = z.enum(TOPICS);

export const topicsSchema = z
  .array(topicSchema)
  .min(1, 'At least one topic from CS, AI, or Math is required.')
  .transform((values) => Array.from(new Set(values)) as [Topic, ...Topic[]]);

export const tagsSchema = z.array(z.string().trim().min(1, 'Tag cannot be blank.')).default([]);

export const seriesSchema = z.object({
  name: z.string().trim().min(1, 'Series name cannot be blank.'),
  order: z.number().int().positive('Series order must be a positive integer.'),
});

export const noteMaturitySchema = z.enum(NOTE_MATURITIES);

function hasChronologicalDates(data: { publishedAt: Date; updatedAt?: Date }): boolean {
  return !data.updatedAt || data.updatedAt.getTime() >= data.publishedAt.getTime();
}

const UPDATED_AT_ORDER_ERROR = {
  path: ['updatedAt'],
  message: 'updatedAt cannot be earlier than publishedAt.',
};

export const essayFrontmatterSchema = z
  .object({
    title: z.string().trim().min(1, 'Essay title cannot be blank.'),
    abstract: z.string().trim().min(1, 'Essay abstract cannot be blank.'),
    publishedAt: strictDateSchema,
    updatedAt: strictDateSchema.optional(),
    readingTime: z.number().int().positive().optional(),
    topics: topicsSchema,
    tags: tagsSchema,
    series: seriesSchema.optional(),
    featured: z.boolean().default(false),
    comments: z.boolean().default(true),
    draft: z.boolean().default(false),
  })
  .refine(hasChronologicalDates, UPDATED_AT_ORDER_ERROR);

export const noteFrontmatterSchema = z
  .object({
    title: z.string().trim().min(1, 'Note title cannot be blank.'),
    excerpt: z.string().trim().min(1, 'Note excerpt cannot be blank.'),
    publishedAt: strictDateSchema,
    updatedAt: strictDateSchema.optional(),
    readingTime: z.number().int().positive().optional(),
    status: noteMaturitySchema,
    topics: topicsSchema,
    tags: tagsSchema,
    comments: z.boolean().default(true),
    draft: z.boolean().default(false),
  })
  .refine(hasChronologicalDates, UPDATED_AT_ORDER_ERROR);

export type EssayFrontmatter = z.infer<typeof essayFrontmatterSchema>;
export type NoteFrontmatter = z.infer<typeof noteFrontmatterSchema>;
