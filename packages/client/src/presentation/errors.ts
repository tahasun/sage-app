import { t } from '@i18n';
import { ApiError } from '@infrastructure/http/client';

export function toUserError(err: unknown, fallback: string): string {
  if (err instanceof ApiError) {
    if (err.status === 401) return t.auth.invalidPin;
    if (err.status === 404) return t.errors.notFound;
    if (err.status === 409) return t.errors.conflict;
  }
  if (err instanceof Error && err.message && !err.message.startsWith('Request failed')) {
    return fallback;
  }
  return fallback;
}
