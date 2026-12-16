import { createPlaceSchema } from '@campusquest/shared';
import { describe, expect, it } from 'vitest';
import { formatPriceRange, getPlaceStatus, mockPlaces } from './mockPlaces';

function bySlug(slug: string) {
  const place = mockPlaces.find((entry) => entry.slug === slug);
  if (!place) throw new Error(`Missing place: ${slug}`);
  return place;
}

describe('mock places', () => {
  it('provides seven unique places that satisfy the shared schema', () => {
    expect(mockPlaces).toHaveLength(7);
    expect(new Set(mockPlaces.map((place) => place.slug)).size).toBe(7);
    for (const place of mockPlaces) createPlaceSchema.parse(place);
  });

  it('shows menu prices or falls back to the cost for two', () => {
    const cafe = bySlug('bh1-nescafe-night-canteen');
    expect(formatPriceRange(cafe)).toBe('₹30–₹50');
    expect(formatPriceRange({ ...cafe, items: cafe.items.slice(0, 1) })).toBe('₹45');
    expect(formatPriceRange({ ...cafe, items: [] })).toBe('₹140 for two');
    expect(formatPriceRange(bySlug('iiita-central-library-night-room'))).toBe('Free');
  });

  it('includes opening time and excludes closing time', () => {
    const chai = bySlug('jhalwa-chauraha-chai-corner');
    expect(getPlaceStatus(chai, { day: 1, time: '06:30' })).toBe('Open');
    expect(getPlaceStatus(chai, { day: 1, time: '22:00' })).toBe('Closed');
  });

  it('carries Friday hours into Saturday even without a Saturday row', () => {
    const library = bySlug('iiita-central-library-night-room');
    expect(getPlaceStatus(library, { day: 6, time: '01:59' })).toBe('Open');
    expect(getPlaceStatus(library, { day: 6, time: '02:00' })).toBe('Hours unlisted');
  });

  it('distinguishes missing hours from a full day', () => {
    const centre = bySlug('iiita-health-centre');
    expect(getPlaceStatus(centre, { day: 0, time: '23:59' })).toBe('Open');
    expect(getPlaceStatus(centre, { day: 1, time: '00:00' })).toBe('Hours unlisted');
  });
});
