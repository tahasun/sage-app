import { timingSafeEqual } from 'node:crypto';
import { getConfiguredPin } from './env.js';

export class AuthError extends Error {
  readonly status = 401;

  constructor(message = 'PIN required') {
    super(message);
    this.name = 'AuthError';
  }
}

function pinsMatch(provided: string, expected: string): boolean {
  const left = Buffer.from(provided);
  const right = Buffer.from(expected);
  if (left.length !== right.length) {
    return false;
  }
  return timingSafeEqual(left, right);
}

export function readPin(request: Request): string {
  const headerPin = request.headers.get('x-sage-pin')?.trim();
  if (headerPin) return headerPin;

  const authorization = request.headers.get('authorization')?.trim() ?? '';
  if (authorization.toLowerCase().startsWith('bearer ')) {
    return authorization.slice(7).trim();
  }

  return '';
}

export function assertPin(pin: string): void {
  const expected = getConfiguredPin();
  if (!pin || !pinsMatch(pin, expected)) {
    throw new AuthError('Invalid PIN');
  }
}

export function requirePin(request: Request): void {
  assertPin(readPin(request));
}
