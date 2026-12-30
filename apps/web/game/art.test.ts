import { things } from '@pelangi/content';
import { expect, it } from 'vitest';
import { artSvg, hasArt } from './art.ts';

it('has a drawing for every thing in the content', () => {
  for (const id of Object.keys(things)) { expect(hasArt(id), id).toBe(true); expect(artSvg(id)).not.toContain('undefined'); }
});
