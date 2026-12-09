import { describe, expect, it } from 'vitest';

import { links } from './root';

describe('root', () => {
  it('precarga BootzyTM, la fuente de casi todo el texto', () => {
    const preload = links().find(
      (link) => 'rel' in link && link.rel === 'preload' && link.as === 'font',
    );

    expect(preload).toMatchObject({
      type: 'font/otf',
      crossOrigin: 'anonymous',
    });
    expect(preload && 'href' in preload ? preload.href : '').toContain('BootzyTM');
  });
});