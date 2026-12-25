import { loadEnv } from './env.js';
import { migrate } from './schema.js';

loadEnv();
await migrate();
console.log('Schema migrated');
