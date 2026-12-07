import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

import Footer from './Footer';

describe('Footer', () => {
  it('carga el logo recién cuando se acerca a la pantalla y reserva su lugar', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>,
    );
    const logo = html.match(/<img[^>]*class="footer-logo"[^>]*>/)?.[0] ?? '';

    expect(logo).toContain('loading="lazy"');
    expect(logo).toContain('decoding="async"');
    expect(logo).toContain('width="154"');
    expect(logo).toContain('height="37"');
  });
});