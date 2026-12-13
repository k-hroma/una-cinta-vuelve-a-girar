/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import LaPeliculaPage from './LaPeliculaPage';

// La página lee la película con useLoaderData; acá la reemplazamos por un valor fijo.
vi.mock('react-router', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-router')>()),
  useLoaderData: () => ({ video: null }),
}));

// Vitest no procesa los .css importados, así que leemos el archivo directamente.
const css = readFileSync(
  new URL('../../../styles/pages/public/LadoA/la-pelicula-page.css', import.meta.url),
  'utf-8',
);

describe('LaPeliculaPage', () => {
  it('tiene un único h1 con el nombre de la página', () => {
    const html = renderToStaticMarkup(<LaPeliculaPage />);

    expect(html.match(/<h1[ >]/g)).toHaveLength(1);
    expect(html).toContain('>La película</h1>');
  });

  it('describe la posición de la película con texto para lectores de pantalla', () => {
    const html = renderToStaticMarkup(<LaPeliculaPage />);

    expect(html).toContain('aria-valuetext="00:00:00 de 00:00:00"');
  });

  it('no precarga medios en el marcado inicial del video', () => {
    const html = renderToStaticMarkup(<LaPeliculaPage />);
    const videoTag = html.match(/<video\b[^>]*>/)?.[0] ?? '';

    expect(videoTag).not.toBe('');
    expect(videoTag).toContain('preload="none"');
    expect(videoTag).not.toMatch(/\ssrc=/);
  });

  it('mantiene el botón de reproducción enfocable', () => {
    const html = renderToStaticMarkup(<LaPeliculaPage />);
    const playButton =
      html.match(/<button\b[^>]*aria-label="Reproducir película"[^>]*>/)?.[0] ?? '';

    expect(playButton).not.toBe('');
    expect(playButton).toContain('aria-disabled="false"');
    expect(playButton).not.toMatch(/\sdisabled(?:\s|=|>)/);
  });

  it('no oculta los controles con visibility: hidden, para que se puedan alcanzar con el teclado', () => {
    const baseRule = css.match(/\.la-pelicula-page__controls \{[^}]*\}/)?.[0] ?? '';

    expect(baseRule).not.toBe('');
    expect(baseRule).not.toContain('visibility');
    expect(css).toContain('.la-pelicula-page__controls:has(:focus-visible)');
  });
});