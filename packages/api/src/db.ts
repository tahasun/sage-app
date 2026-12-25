import { createClient, type Client } from '@libsql/client';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const defaultFileUrl = `file:${resolve(here, '../data/sage.db')}`;

let client: Client | null = null;

function resolveDatabaseUrl(): string {
  const configured = process.env.SAGE_TURSO_DATABASE_URL?.trim();
  if (!configured) {
    return defaultFileUrl;
  }

  if (configured.startsWith('file:')) {
    const filePath = configured.slice('file:'.length);
    const absolute = filePath.startsWith('/')
      ? filePath
      : resolve(process.cwd(), filePath);
    mkdirSync(dirname(absolute), { recursive: true });
    return `file:${absolute}`;
  }

  return configured;
}

export function getDb(): Client {
  if (client) {
    return client;
  }

  const url = resolveDatabaseUrl();
  if (url.startsWith('file:')) {
    mkdirSync(dirname(url.slice('file:'.length)), { recursive: true });
  }

  client = createClient({
    url,
    authToken: process.env.SAGE_TURSO_AUTH_TOKEN || undefined,
  });

  return client;
}
