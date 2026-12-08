import { join } from 'node:path';
import { createLifeAtlasHandler } from '../lib/lifeatlas.mjs';

export default createLifeAtlasHandler({
  contentDirectory: join(process.cwd(), 'content', 'lifeatlas'),
});
