import { z } from 'zod';
import { oneOf, optionalText, rupees, text, wholeNumber } from './common.js';

export const PLACE_CATEGORIES = ['food', 'study', 'essentials', 'hangout', 'campus'] as const;

export const placeCategorySchema = oneOf('Category', PLACE_CATEGORIES);

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

function time(label: string) {
  return z
    .string({ required_error: `${label} is required` })
    .regex(TIME_PATTERN, `${label} must be a 24-hour time like 09:30`);
}

// dayOfWeek follows Date.getDay(): 0 is Sunday and 6 is Saturday.
// A row that closes after midnight (18:00 to 03:30) belongs to the day it opens on
// and sets crossesMidnight.
export const placeHourSchema = z
  .object({
    dayOfWeek: wholeNumber('Day of week', 0, 6),
    openTime: time('Opening time'),
    closeTime: time('Closing time'),
    isClosed: z.boolean().optional(),
    crossesMidnight: z.boolean().optional(),
  })
  .superRefine((hour, ctx) => {
    const timesAreValid = TIME_PATTERN.test(hour.openTime) && TIME_PATTERN.test(hour.closeTime);
    if (hour.isClosed || !timesAreValid) return;

    if (hour.closeTime === hour.openTime) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['closeTime'],
        message: "Closing time can't be the same as opening time",
      });
    } else if (hour.closeTime < hour.openTime && !hour.crossesMidnight) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['crossesMidnight'],
        message: 'crossesMidnight must be true when the closing time is after midnight',
      });
    } else if (hour.closeTime > hour.openTime && hour.crossesMidnight) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['crossesMidnight'],
        message: 'crossesMidnight is only for hours that run past midnight',
      });
    }
  });

export const placeItemSchema = z.object({
  name: text('Name', 1, 80),
  priceInr: rupees('Price'),
  category: text('Category', 1, 40).optional(),
  isVeg: z.boolean().optional(),
  isPopular: z.boolean().optional(),
  isAvailable: z.boolean().optional(),
});

const LATITUDE_MESSAGE = 'Latitude must be between -90 and 90';
const LONGITUDE_MESSAGE = 'Longitude must be between -180 and 180';

// What a client sends to submit a place. The slug, moderation status and
// submitter are set by the server, and unknown keys are stripped.
export const createPlaceSchema = z.object({
  name: text('Name', 3, 100),
  description: optionalText('Description', 500),
  category: placeCategorySchema,
  zone: text('Zone', 2, 60),
  latitude: z
    .number({ required_error: 'Latitude is required', invalid_type_error: LATITUDE_MESSAGE })
    .min(-90, LATITUDE_MESSAGE)
    .max(90, LATITUDE_MESSAGE),
  longitude: z
    .number({ required_error: 'Longitude is required', invalid_type_error: LONGITUDE_MESSAGE })
    .min(-180, LONGITUDE_MESSAGE)
    .max(180, LONGITUDE_MESSAGE),
  address: optionalText('Address', 200),
  avgCostForTwo: rupees('Average cost for two').optional(),
  isLateNight: z.boolean().optional(),
  hours: z
    .array(placeHourSchema)
    .max(7, 'Opening hours can have at most 7 rows, one per day')
    .superRefine((hours, ctx) => {
      const seen = new Set<number>();
      hours.forEach((hour, index) => {
        if (seen.has(hour.dayOfWeek)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: [index, 'dayOfWeek'],
            message: 'Each day can only appear once',
          });
        }
        seen.add(hour.dayOfWeek);
      });
    })
    .optional(),
  items: z.array(placeItemSchema).max(100, 'A place can list at most 100 menu items').optional(),
});

export type PlaceCategory = z.infer<typeof placeCategorySchema>;
export type PlaceHourInput = z.infer<typeof placeHourSchema>;
export type PlaceItemInput = z.infer<typeof placeItemSchema>;
export type CreatePlaceInput = z.infer<typeof createPlaceSchema>;
