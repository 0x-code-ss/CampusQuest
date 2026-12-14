import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import RetroButton from './RetroButton';
import RetroCard from './RetroCard';

describe('RetroButton', () => {
  it('defaults to a neutral button that does not submit forms', () => {
    const html = renderToStaticMarkup(<RetroButton>Explore</RetroButton>);
    expect(html).toContain('type="button"');
    expect(html).toContain('class="nes-btn retro-button"');
    expect(html).toContain('>Explore</button>');
  });

  it('combines NES variants and custom classes with native button attributes', () => {
    const html = renderToStaticMarkup(
      <RetroButton type="submit" variant="primary" className="w-full" disabled>
        Save
      </RetroButton>,
    );
    expect(html).toContain('type="submit"');
    expect(html).toContain('disabled=""');
    expect(html).toContain('class="nes-btn retro-button is-primary is-disabled w-full"');
  });

  it('disables interaction for the disabled variant', () => {
    const html = renderToStaticMarkup(<RetroButton variant="disabled">Locked</RetroButton>);
    expect(html).toContain('disabled=""');
    expect(html).toContain('is-disabled');
  });
});

describe('RetroCard', () => {
  it('defaults to a neutral container', () => {
    const html = renderToStaticMarkup(<RetroCard />);
    expect(html).toContain('<div');
    expect(html).toContain('data-variant="default"');
  });

  it('preserves semantic markup, accessibility attributes and custom classes', () => {
    const html = renderToStaticMarkup(
      <RetroCard as="article" variant="success" className="grow" aria-label="Quest">
        <h2>Completed</h2>
      </RetroCard>,
    );
    expect(html).toContain('<article');
    expect(html).toContain('aria-label="Quest"');
    expect(html).toContain('data-variant="success"');
    expect(html).toContain('class="nes-container retro-card grow"');
    expect(html).toContain('<h2>Completed</h2></article>');
  });
});
