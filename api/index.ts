import { handleFetch } from '../packages/api/src/handler.js';

export default async function handler(
  req: {
    method?: string;
    url?: string;
    headers: Record<string, string | string[] | undefined>;
    body?: unknown;
  },
  res: {
    status: (code: number) => { json: (body: unknown) => void; send: (body: string) => void };
    setHeader: (key: string, value: string) => void;
  }
) {
  const host = typeof req.headers.host === 'string' ? req.headers.host : 'localhost';
  const url = `https://${host}${req.url || '/'}`;
  const headers = new Headers();

  for (const [key, value] of Object.entries(req.headers)) {
    if (typeof value === 'string') headers.set(key, value);
    else if (Array.isArray(value)) headers.set(key, value.join(', '));
  }

  const method = req.method || 'GET';
  const hasBody = method !== 'GET' && method !== 'HEAD' && req.body !== undefined;
  const request = new Request(url, {
    method,
    headers,
    body: hasBody ? (typeof req.body === 'string' ? req.body : JSON.stringify(req.body)) : undefined,
  });

  const response = await handleFetch(request);
  response.headers.forEach((value, key) => {
    res.setHeader(key, value);
  });

  const text = await response.text();
  res.status(response.status).send(text);
}
