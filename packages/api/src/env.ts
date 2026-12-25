import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));

function applyEnvFile(filePath: string): void {
  if (!existsSync(filePath)) return;

  const text = readFileSync(filePath, 'utf8');
  for (const rawLine of text.split('\n')) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const separator = line.indexOf('=');
    if (separator <= 0) continue;
    const key = line.slice(0, separator).trim();
    const value = line.slice(separator + 1).trim().replace(/^['"]|['"]$/g, '');
    if (process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

export function loadEnv(): void {
  applyEnvFile(resolve(here, '../../../.env'));
  applyEnvFile(resolve(process.cwd(), '.env'));
}

export function isLocalStorage(): boolean {
  const url = process.env.SAGE_TURSO_DATABASE_URL?.trim();
  return !url || url.startsWith('file:');
}

export function getConfiguredPin(): string {
  const pin = process.env.SAGE_PIN?.trim();
  if (pin) return pin;
  if (isLocalStorage()) return '1234';
  throw new Error('SAGE_PIN is not configured');
}
