import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

import MasacresShowCase from './MasacresShowCase';

function render() {
  return renderToStaticMarkup(
    <MemoryRouter>
      <MasacresShowCase />
    </MemoryRouter>,
  );
}

describe('MasacresShowCase', () => {
  it('carga sus dos fotos recién cuando se acercan a la pantalla', () => {
    const html = render();
    const images = html.match(/<img[^>]*>/g) ?? [];

    expect(images).toHaveLength(2);
    for (const image of images) {
      expect(image).toContain('loading="lazy"');
      expect(image).toContain('decoding="async"');
    }
  });

  it('ofrece la foto de fondo en AVIF y WebP, cada uno en tres anchos, y el retrato en WebP', () => {
    const html = render();

    for (const type of ['image/avif', 'image/webp']) {
      const source = html.match(new RegExp(`<source[^>]*type="${type}"[^>]*>`))?.[0] ?? '';

      expect(source).toContain('sizes="(min-width: 768px) 50vw, 600px"');
      for (const width of [640, 960, 1440]) {
        expect(source).toContain(` ${width}w`);
      }
    }
    expect(html).toMatch(/<img[^>]*src="[^"]*foto-willi-tratamiento[^"]*\.webp"/);
  });
});