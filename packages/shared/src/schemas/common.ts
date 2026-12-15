import { z } from 'zod';

// Building blocks for the schemas in this folder. They are not exported from the package.

const MAX_RUPEES = 10000;

export function text(label: string, min: number, max: number) {
  return z
    .string({ required_error: `${label} is required`, invalid_type_error: `${label} must be text` })
    .trim()
    .min(min, min === 1 ? `${label} can't be empty` : `${label} must be at least ${min} characters`)
    .max(max, `${label} must be at most ${max} characters`);
}

// Optional free text has no minimum, so an empty form field still passes.
export function optionalText(label: string, max: number) {
  return z
    .string({ invalid_type_error: `${label} must be text` })
    .trim()
    .max(max, `${label} must be at most ${max} characters`)
    .optional();
}

// Prisma generates cuids, but seeded rows use readable IDs such as `seed-trivia-01`.
export function id(label: string) {
  return text(label, 1, 64);
}

export const slugSchema = text('Slug', 3, 60).regex(
  /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
  'Slug can only use lowercase letters, numbers and single hyphens',
);

// Lowercase identifiers such as `npc_chef` or `visit_places`.
export function key(label: string) {
  return text(label, 1, 40).regex(
    /^[a-z0-9]+(?:_[a-z0-9]+)*$/,
    `${label} can only use lowercase letters, numbers and single underscores`,
  );
}

export function wholeNumber(label: string, min: number, max: number) {
  const message = `${label} must be a whole number from ${min} to ${max}`;
  return z
    .number({ required_error: `${label} is required`, invalid_type_error: message })
    .int(message)
    .min(min, message)
    .max(max, message);
}

export function rupees(label: string) {
  return z
    .number({
      required_error: `${label} is required`,
      invalid_type_error: `${label} must be a number`,
    })
    .int(`${label} must be a whole number of rupees`)
    .min(0, `${label} can't be negative`)
    .max(MAX_RUPEES, `${label} can't be more than ${MAX_RUPEES}`);
}

export function oneOf<T extends readonly [string, ...string[]]>(label: string, values: T) {
  return z.enum(values, { message: `${label} must be one of: ${values.join(', ')}` });
}
