import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('App', () => {
  it('renders the application heading', () => {
    const html = renderToStaticMarkup(<App />);
    expect(html).toContain('CampusQuest: Jhalwa Edition');
  });
});
