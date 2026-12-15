import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { mockPlaces } from '../../lib/mockPlaces';
import EatsPage from './EatsPage';
import PlaceDetailSheet from './PlaceDetailSheet';

describe('Eats', () => {
  it('lists every place as a button that opens a dialog', () => {
    const html = renderToStaticMarkup(<EatsPage />);
    expect(html.match(/aria-haspopup="dialog"/g)).toHaveLength(mockPlaces.length);
    for (const place of mockPlaces) {
      expect(html).toContain(place.name.replaceAll('&', '&amp;'));
    }
  });

  it('shows the canteen address, overnight hours and menu prices', () => {
    const canteen = mockPlaces.find((place) => place.slug === 'bh1-nescafe-night-canteen');
    const html = renderToStaticMarkup(<PlaceDetailSheet place={canteen ?? null} />);
    expect(html).toContain('Near Boys Hostel 1, IIIT Allahabad');
    expect(html).toContain('Daily');
    expect(html).toContain('6:00 PM – 3:30 AM (+1 day)');
    expect(html).toContain('Cheese Masala Maggi');
    expect(html).toContain('₹45');
  });

  it('distinguishes missing hours and omits the menu for the library', () => {
    const library = mockPlaces.find((place) => place.category === 'study');
    const html = renderToStaticMarkup(<PlaceDetailSheet place={library ?? null} />);
    expect(html).toContain('Sun, Sat');
    expect(html).toContain('Not listed');
    expect(html).not.toContain('Menu');
    expect(html).toContain('Campus Lore');
  });
});
