import { loadEnv } from './env.js';
import { migrate } from './schema.js';
import { seedIfEmpty } from './seed.js';

loadEnv();
await migrate();
await seedIfEmpty();
console.log('Database ready');
