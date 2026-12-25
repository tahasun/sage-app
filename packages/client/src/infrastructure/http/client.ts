const API_BASE = import.meta.env.VITE_API_URL ?? '';
const PIN_STORAGE_KEY = 'sage-pin';

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export function getStoredPin(): string {
  try {
    return sessionStorage.getItem(PIN_STORAGE_KEY)?.trim() ?? '';
  } catch {
    return '';
  }
}

export function setStoredPin(pin: string): void {
  sessionStorage.setItem(PIN_STORAGE_KEY, pin);
}

export function clearStoredPin(): void {
  sessionStorage.removeItem(PIN_STORAGE_KEY);
}

export async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const pin = getStoredPin();
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(pin ? { 'X-Sage-Pin': pin } : {}),
      ...(init?.headers ?? {}),
    },
  });

  const text = await response.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text) as unknown;
    } catch {
      data = { error: text };
    }
  }

  if (!response.ok) {
    const message =
      data && typeof data === 'object' && 'error' in data
        ? String((data as { error: unknown }).error)
        : `Request failed: ${response.status}`;
    throw new ApiError(message, response.status);
  }

  return data as T;
}

export async function checkHealth(): Promise<void> {
  await apiRequest('/api/health');
}

export async function verifyPin(pin: string): Promise<void> {
  await apiRequest('/api/auth/pin', {
    method: 'POST',
    body: JSON.stringify({ pin }),
  });
}
