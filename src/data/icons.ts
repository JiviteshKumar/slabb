import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { path } from './site';

/**
 * Address of an icon in /public, ending in a mark made from the file itself.
 * Browsers keep a tab icon for weeks under the same address, so a changed icon
 * needs a changed address to show up.
 */
export const icon = (file: string) =>
  `${path(file)}?v=${createHash('sha256').update(readFileSync(join(process.cwd(), 'public', file))).digest('hex').slice(0, 8)}`;
