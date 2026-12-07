import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

import MasacresShowCase from './MasacresShowCase';

describe('MasacresShowCase', () => {
  it('carga sus dos fotos recién cuando se acercan a la pantalla', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <MasacresShowCase />
      </MemoryRouter>,
    );
    const images = html.match(/<img[^>]*>/g) ?? [];

    expect(images).toHaveLength(2);
    for (const image of images) {
      expect(image).toContain('loading="lazy"');
      expect(image).toContain('decoding="async"');
    }
  });
});