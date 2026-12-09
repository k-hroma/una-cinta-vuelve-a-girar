/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Vitest no procesa los .css importados, así que leemos los archivos directamente.
const fonts = readFileSync(new URL('./fonts.css', import.meta.url), 'utf-8');
const index = readFileSync(new URL('./index.css', import.meta.url), 'utf-8');

function fontFace(family: string): string {
  return (
    fonts
      .match(/@font-face \{[^}]*\}/g)
      ?.find((block) => block.includes(`font-family: '${family}'`)) ?? ''
  );
}

describe('fuentes', () => {
  it('el respaldo de BootzyTM tiene las métricas ajustadas', () => {
    const fallback = fontFace('BootzyTM Fallback');

    expect(fallback).toContain("local('Arial')");
    for (const property of [
      'size-adjust',
      'ascent-override',
      'descent-override',
      'line-gap-override',
    ]) {
      expect(fallback).toContain(`${property}:`);
    }
  });

  it('los signos ¿ ¡ « » que BootzyTM no tiene se dibujan con Arial sin achicar', () => {
    const signs = fontFace('BootzyTM Signos');

    expect(signs).toContain('unicode-range: U+00A1, U+00AB, U+00BB, U+00BF');
    expect(signs).not.toContain('size-adjust');
  });

  it('la familia de BootzyTM prueba la fuente, los signos y el respaldo, en ese orden', () => {
    expect(index).toContain(
      "--font-bootzyTM: 'BootzyTM', 'BootzyTM Signos', 'BootzyTM Fallback', sans-serif;",
    );
  });
});