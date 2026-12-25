import { loadEnv } from './env.js';
import { migrate } from './schema.js';

let ready: Promise<void> | null = null;

export function ensureReady(): Promise<void> {
  if (!ready) {
    ready = (async () => {
      loadEnv();
      await migrate();
    })();
  }
  return ready;
}
