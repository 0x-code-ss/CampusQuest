import { describe, expect, it } from 'vitest';
import { type ZodTypeAny } from 'zod';
import { createPlaceSchema, placeHourSchema, placeItemSchema } from './place.js';

function issuesOf(schema: ZodTypeAny, input: unknown) {
  const result = schema.safeParse(input);
  if (result.success) throw new Error('Expected the payload to be rejected');
  return result.error.issues.map(({ path, message }) => ({ path: path.join('.'), message }));
}

// Places from apps/api/prisma/seed.ts, shaped the way a submission form would send them.
const nightCanteen = {
  name: 'BH-1 Nescafe & Night Canteen',
  description: 'Go-to late-night hostel canteen for hot Maggi, cold coffee, and post-lab snacks.',
  category: 'food',
  zone: 'Boys Hostel Zone',
  latitude: 25.4312,
  longitude: 81.7689,
  address: 'Near Boys Hostel 1, IIIT Allahabad',
  avgCostForTwo: 140,
  isLateNight: true,
  hours: [0, 1, 2, 3, 4, 5, 6].map((dayOfWeek) => ({
    dayOfWeek,
    openTime: '18:00',
    closeTime: '03:30',
    crossesMidnight: true,
  })),
  items: [
    { name: 'Cheese Masala Maggi', priceInr: 45, category: 'snacks', isVeg: true, isPopular: true },
    { name: 'Iced Cold Coffee', priceInr: 50, category: 'beverages', isVeg: true, isPopular: true },
    { name: 'Toasted Bun Maska', priceInr: 30, category: 'snacks', isVeg: true, isPopular: false },
  ],
};

const openAirTheatre = {
  name: 'Muktaangan Open Air Theatre',
  description:
    'Heart of IIITA cultural nights, Effervescence events, and late-evening jam sessions.',
  category: 'hangout',
  zone: 'IIITA Campus',
  latitude: 25.4299,
  longitude: 81.7701,
  address: 'Central Plaza, IIIT Allahabad',
  avgCostForTwo: 0,
  isLateNight: true,
  hours: [{ dayOfWeek: 6, openTime: '00:00', closeTime: '23:59', crossesMidnight: false }],
  items: [],
};

const chaiCorner = {
  name: 'Jhalwa Chauraha Chai & Samosa Corner',
  description: 'Classic roadside tea stall outside the main gate for evening chai and hot samosas.',
  category: 'food',
  zone: 'Jhalwa',
  latitude: 25.4328,
  longitude: 81.7731,
  address: 'Jhalwa Chauraha, Prayagraj',
  avgCostForTwo: 60,
  isLateNight: false,
  hours: [
    { dayOfWeek: 1, openTime: '06:30', closeTime: '22:00', crossesMidnight: false },
    { dayOfWeek: 6, openTime: '06:30', closeTime: '22:00', crossesMidnight: false },
  ],
  items: [
    { name: 'Adrak Cutting Chai', priceInr: 15, category: 'beverages', isVeg: true },
    { name: 'Aloo Samosa (2 pcs)', priceInr: 24, category: 'snacks', isVeg: true },
  ],
};

describe('createPlaceSchema', () => {
  it.each([
    ['an overnight canteen', nightCanteen],
    ['an all-day venue', openAirTheatre],
    ['a daytime stall', chaiCorner],
  ])('accepts %s from the seed data', (_label, place) => {
    expect(createPlaceSchema.parse(place)).toEqual(place);
  });

  it('accepts a place with only the required fields', () => {
    const place = {
      name: 'Chai Point',
      category: 'food',
      zone: 'Jhalwa',
      latitude: 25.43,
      longitude: 81.77,
    };
    expect(createPlaceSchema.parse(place)).toEqual(place);
  });

  it('drops fields that only the server may set', () => {
    const parsed = createPlaceSchema.parse({
      ...chaiCorner,
      slug: 'my-own-slug',
      status: 'approved',
      submittedById: 'someone-else',
    });
    expect(parsed).not.toHaveProperty('slug');
    expect(parsed).not.toHaveProperty('status');
    expect(parsed).not.toHaveProperty('submittedById');
  });

  it('trims the name and rejects one that is only spaces', () => {
    expect(createPlaceSchema.parse({ ...chaiCorner, name: '  Chai Corner  ' }).name).toBe(
      'Chai Corner',
    );
    expect(issuesOf(createPlaceSchema, { ...chaiCorner, name: '   ' })).toEqual([
      { path: 'name', message: 'Name must be at least 3 characters' },
    ]);
  });

  it('rejects coordinates outside the valid range', () => {
    expect(issuesOf(createPlaceSchema, { ...chaiCorner, latitude: 91, longitude: -181 })).toEqual([
      { path: 'latitude', message: 'Latitude must be between -90 and 90' },
      { path: 'longitude', message: 'Longitude must be between -180 and 180' },
    ]);
  });

  it('rejects an unknown category', () => {
    expect(issuesOf(createPlaceSchema, { ...chaiCorner, category: 'bar' })).toEqual([
      {
        path: 'category',
        message: 'Category must be one of: food, study, essentials, hangout, campus',
      },
    ]);
  });

  it('rejects a negative average cost for two', () => {
    expect(issuesOf(createPlaceSchema, { ...chaiCorner, avgCostForTwo: -1 })).toEqual([
      { path: 'avgCostForTwo', message: "Average cost for two can't be negative" },
    ]);
  });

  it('rejects the same day appearing twice', () => {
    const hours = [
      { dayOfWeek: 1, openTime: '09:00', closeTime: '17:00' },
      { dayOfWeek: 1, openTime: '18:00', closeTime: '22:00' },
    ];
    expect(issuesOf(createPlaceSchema, { ...chaiCorner, hours })).toEqual([
      { path: 'hours.1.dayOfWeek', message: 'Each day can only appear once' },
    ]);
  });

  it('rejects more than 100 menu items', () => {
    const items = Array.from({ length: 101 }, (_, index) => ({
      name: `Item ${index}`,
      priceInr: 10,
    }));
    expect(issuesOf(createPlaceSchema, { ...chaiCorner, items })).toEqual([
      { path: 'items', message: 'A place can list at most 100 menu items' },
    ]);
  });

  it('points at the menu item that failed', () => {
    const items = [
      { name: 'Chai', priceInr: 15 },
      { name: 'Samosa', priceInr: -24 },
    ];
    expect(issuesOf(createPlaceSchema, { ...chaiCorner, items })).toEqual([
      { path: 'items.1.priceInr', message: "Price can't be negative" },
    ]);
  });
});

describe('placeItemSchema', () => {
  it('accepts a free item', () => {
    expect(placeItemSchema.safeParse({ name: 'Water refill', priceInr: 0 }).success).toBe(true);
  });

  it.each([
    [-5, "Price can't be negative"],
    [45.5, 'Price must be a whole number of rupees'],
    [10001, "Price can't be more than 10000"],
    ['45', 'Price must be a number'],
  ])('rejects a price of %j', (priceInr, message) => {
    expect(issuesOf(placeItemSchema, { name: 'Maggi', priceInr })).toEqual([
      { path: 'priceInr', message },
    ]);
  });

  it('says which field is missing', () => {
    expect(issuesOf(placeItemSchema, { name: 'Maggi' })).toEqual([
      { path: 'priceInr', message: 'Price is required' },
    ]);
  });
});

describe('placeHourSchema', () => {
  const evening = { dayOfWeek: 1, openTime: '18:00', closeTime: '22:00' };

  it.each(['25:00', '9:30', '18:60', '6pm'])('rejects the time %s', (openTime) => {
    expect(issuesOf(placeHourSchema, { ...evening, openTime })).toEqual([
      { path: 'openTime', message: 'Opening time must be a 24-hour time like 09:30' },
    ]);
  });

  it.each([-1, 7, 2.5])('rejects %s as a day of the week', (dayOfWeek) => {
    expect(issuesOf(placeHourSchema, { ...evening, dayOfWeek })).toEqual([
      { path: 'dayOfWeek', message: 'Day of week must be a whole number from 0 to 6' },
    ]);
  });

  it('needs crossesMidnight when the place closes after midnight', () => {
    expect(issuesOf(placeHourSchema, { ...evening, closeTime: '03:30' })).toEqual([
      {
        path: 'crossesMidnight',
        message: 'crossesMidnight must be true when the closing time is after midnight',
      },
    ]);
  });

  it('rejects crossesMidnight on hours that end the same day', () => {
    expect(issuesOf(placeHourSchema, { ...evening, crossesMidnight: true })).toEqual([
      {
        path: 'crossesMidnight',
        message: 'crossesMidnight is only for hours that run past midnight',
      },
    ]);
  });

  it('rejects the same opening and closing time', () => {
    expect(issuesOf(placeHourSchema, { ...evening, closeTime: '18:00' })).toEqual([
      { path: 'closeTime', message: "Closing time can't be the same as opening time" },
    ]);
  });

  it('skips the time checks on a closed day', () => {
    const closed = { dayOfWeek: 0, openTime: '00:00', closeTime: '00:00', isClosed: true };
    expect(placeHourSchema.safeParse(closed).success).toBe(true);
  });
});
