import { createServer } from 'node:http';
import { isLocalStorage, loadEnv } from './env.js';
import { handleFetch } from './handler.js';
import { migrate } from './schema.js';
import { seedIfEmpty } from './seed.js';

loadEnv();
await migrate();
if (isLocalStorage()) {
  await seedIfEmpty();
}

const port = Number(process.env.API_PORT || 3001);

const server = createServer(async (req, res) => {
  try {
    const host = req.headers.host || `localhost:${port}`;
    const url = `http://${host}${req.url || '/'}`;
    const chunks: Buffer[] = [];

    for await (const chunk of req) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }

    const body = Buffer.concat(chunks);
    const headers = new Headers();
    for (const [key, value] of Object.entries(req.headers)) {
      if (typeof value === 'string') headers.set(key, value);
      else if (Array.isArray(value)) headers.set(key, value.join(', '));
    }

    const request = new Request(url, {
      method: req.method,
      headers,
      body: body.length > 0 && req.method !== 'GET' && req.method !== 'HEAD' ? body : undefined,
    });

    const response = await handleFetch(request);
    res.statusCode = response.status;
    response.headers.forEach((value, key) => {
      res.setHeader(key, value);
    });
    const buffer = Buffer.from(await response.arrayBuffer());
    res.end(buffer);
  } catch (err) {
    res.statusCode = 500;
    res.setHeader('content-type', 'application/json');
    res.end(JSON.stringify({ error: err instanceof Error ? err.message : 'Internal server error' }));
  }
});

server.listen(port, () => {
  console.log(`Sage API listening on http://localhost:${port}`);
});
