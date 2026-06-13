import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = dirname(fileURLToPath(import.meta.url));
const banner = readFileSync(join(scriptDir, 'banner.txt'), 'utf8');

console.log(banner);
console.log('');
