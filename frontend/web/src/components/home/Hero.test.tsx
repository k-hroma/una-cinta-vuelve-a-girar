/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

import Hero from './Hero';

// Vitest no procesa los .css importados, así que leemos el archivo directamente.
const css = readFileSync(
  new URL('../../styles/components/home/hero-styles.css', import.meta.url),
  'utf-8',
);

function render() {
  return renderToStaticMarkup(
    <MemoryRouter>
      <Hero />
    </MemoryRouter>,
  );
}

describe('Hero', () => {
  it('ofrece el fondo en AVIF y WebP, cada uno en cuatro anchos', () => {
    const html = render();

    for (const type of ['image/avif', 'image/webp']) {
      const source = html.match(new RegExp(`<source[^>]*type="${type}"[^>]*>`))?.[0] ?? '';

      expect(source).toContain('sizes="100vw"');
      for (const width of [640, 960, 1280, 1920]) {
        expect(source).toContain(` ${width}w`);
      }
    }
  });

  it('carga la imagen del fondo enseguida y con prioridad alta', () => {
    const image = render().match(/<img[^>]*class="hero-background-image"[^>]*>/)?.[0] ?? '';

    expect(image).toMatch(/fetchpriority="high"/i);
    expect(image).toContain('alt=""');
    expect(image).not.toContain('loading="lazy"');
  });

  it('los tres retratos son WebP', () => {
    const portraits = render().match(/<img[^>]*class="hero-portrait-image"[^>]*>/g) ?? [];

    expect(portraits).toHaveLength(3);
    for (const portrait of portraits) {
      expect(portrait).toMatch(/src="[^"]*\.webp"/);
    }
  });

  it('el CSS ya no carga el fondo como background-image', () => {
    const container = css.match(/\.hero-img-container \{[^}]*\}/)?.[0] ?? '';

    expect(container).not.toBe('');
    expect(container).not.toContain('background');
  });
});