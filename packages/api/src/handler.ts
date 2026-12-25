import { AuthError, assertPin, requirePin } from './auth.js';
import { loadEnv } from './env.js';
import { ensureReady } from './ready.js';
import * as store from './store.js';
import { resolveDhakaDay } from './timezone.js';
import {
  ValidationError,
  optionalDate,
  optionalFlag,
  optionalSection,
  parseBundleWrite,
  parseOfferWrite,
  parsePinBody,
  parseSaleItems,
  parseSaleWrite,
  parseServiceWrite,
  parseStaffWrite,
  requireId,
} from './validate.js';

loadEnv();

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'access-control-allow-origin': '*',
      'access-control-allow-methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
      'access-control-allow-headers': 'Content-Type, Authorization, X-Sage-Pin',
    },
  });
}

function error(message: string, status = 400): Response {
  return json({ error: message }, status);
}

async function readBody(request: Request): Promise<unknown> {
  if (request.method === 'GET' || request.method === 'HEAD') {
    return {};
  }
  const text = await request.text();
  if (!text) return {};
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new ValidationError('body must be valid JSON');
  }
}

function match(pathname: string, pattern: string): Record<string, string> | null {
  const pathParts = pathname.split('/').filter(Boolean);
  const patternParts = pattern.split('/').filter(Boolean);
  if (pathParts.length !== patternParts.length) return null;

  const params: Record<string, string> = {};
  for (let i = 0; i < patternParts.length; i += 1) {
    const expected = patternParts[i];
    const actual = pathParts[i];
    if (expected.startsWith(':')) {
      params[expected.slice(1)] = decodeURIComponent(actual);
    } else if (expected !== actual) {
      return null;
    }
  }
  return params;
}

function isPublicRoute(method: string, pathname: string): boolean {
  return (
    (method === 'GET' && pathname === '/api/health') ||
    (method === 'POST' && (pathname === '/api/auth/login' || pathname === '/api/auth/pin'))
  );
}

export async function handleFetch(request: Request): Promise<Response> {
  if (request.method === 'OPTIONS') {
    return json({ ok: true });
  }

  try {
    await ensureReady();

    const url = new URL(request.url);
    const pathname = url.pathname.replace(/\/$/, '') || '/';
    const method = request.method.toUpperCase();
    const query = url.searchParams;

    if (method === 'GET' && pathname === '/api/health') {
      return json({ ok: true, storage: process.env.SAGE_TURSO_DATABASE_URL ? 'turso' : 'local-file' });
    }

    if (method === 'POST' && (pathname === '/api/auth/login' || pathname === '/api/auth/pin')) {
      const pin = parsePinBody(await readBody(request));
      assertPin(pin);
      return json({ ok: true });
    }

    if (!isPublicRoute(method, pathname)) {
      requirePin(request);
    }

    if (method === 'GET' && pathname === '/api/services') {
      const services = await store.listServices({
        activeOnly: optionalFlag(query.get('active'), 'active'),
        section: optionalSection(query.get('section')),
      });
      return json(services);
    }

    let params = match(pathname, '/api/services/:id');
    if (params && method === 'GET') {
      const service = await store.getServiceById(requireId(params.id));
      return service ? json(service) : error('Service not found', 404);
    }

    if (method === 'POST' && pathname === '/api/services') {
      const body = parseServiceWrite(await readBody(request));
      if (!body.nameBn || !body.section || !body.priceType) {
        throw new ValidationError('service fields are required');
      }
      return json(
        await store.createService({
          nameBn: body.nameBn,
          section: body.section,
          priceType: body.priceType,
          price: body.price,
          priceMin: body.priceMin,
          priceMax: body.priceMax,
          variants: body.variants,
        }),
        201
      );
    }

    if (params && method === 'PUT') {
      return json(
        await store.updateService(requireId(params.id), parseServiceWrite(await readBody(request), true))
      );
    }

    if (params && method === 'DELETE') {
      await store.deleteService(requireId(params.id));
      return json({ status: 'success' });
    }

    if (method === 'GET' && pathname === '/api/bundles') {
      return json(
        await store.listBundles({
          activeOnly: optionalFlag(query.get('active'), 'active') || optionalFlag(query.get('valid'), 'valid'),
          validOnly: optionalFlag(query.get('valid'), 'valid'),
        })
      );
    }

    params = match(pathname, '/api/bundles/:id');
    if (params && method === 'GET') {
      const bundle = await store.getBundleById(requireId(params.id));
      return bundle ? json(bundle) : error('Bundle not found', 404);
    }

    if (method === 'POST' && pathname === '/api/bundles') {
      const body = parseBundleWrite(await readBody(request));
      if (!body.nameBn || !body.includedServiceIds || body.price === undefined) {
        throw new ValidationError('bundle fields are required');
      }
      return json(
        await store.createBundle({
          nameBn: body.nameBn,
          includedServiceIds: body.includedServiceIds,
          price: body.price,
        }),
        201
      );
    }

    if (params && method === 'PUT') {
      return json(await store.updateBundle(requireId(params.id), parseBundleWrite(await readBody(request), true)));
    }

    if (params && method === 'DELETE') {
      await store.deleteBundle(requireId(params.id));
      return json({ status: 'success' });
    }

    if (method === 'GET' && pathname === '/api/sections') {
      if (optionalFlag(query.get('counts'), 'counts')) {
        return json(await store.listSectionsWithCounts());
      }
      return json(store.listSections());
    }

    if (method === 'GET' && pathname === '/api/staff') {
      return json(await store.listStaff(optionalFlag(query.get('active'), 'active')));
    }

    params = match(pathname, '/api/staff/:id');
    if (params && method === 'GET') {
      const staff = await store.getStaffById(requireId(params.id));
      return staff && !staff.isDeleted ? json(staff) : error('Staff not found', 404);
    }

    if (method === 'POST' && pathname === '/api/staff') {
      return json(await store.createStaff(parseStaffWrite(await readBody(request))), 201);
    }

    if (params && method === 'DELETE') {
      await store.deleteStaff(requireId(params.id));
      return json({ status: 'success' });
    }

    if (method === 'GET' && pathname === '/api/offers') {
      return json(await store.listOffers(optionalFlag(query.get('active'), 'active')));
    }

    params = match(pathname, '/api/offers/:id');
    if (params && method === 'GET') {
      const offer = await store.getOfferById(requireId(params.id));
      return offer && !offer.isDeleted ? json(offer) : error('Offer not found', 404);
    }

    if (method === 'POST' && pathname === '/api/offers') {
      const body = parseOfferWrite(await readBody(request));
      if (!body.nameBn || !body.type || body.value === undefined) {
        throw new ValidationError('offer fields are required');
      }
      return json(
        await store.createOffer({
          nameBn: body.nameBn,
          type: body.type,
          value: body.value,
        }),
        201
      );
    }

    if (params && method === 'PUT') {
      return json(await store.updateOffer(requireId(params.id), parseOfferWrite(await readBody(request), true)));
    }

    if (params && method === 'DELETE') {
      await store.deleteOffer(requireId(params.id));
      return json({ status: 'success' });
    }

    if (method === 'GET' && pathname === '/api/sales/next-invoice-number') {
      return json({ invoiceNumber: await store.generateInvoiceNumber() });
    }

    if (method === 'GET' && pathname === '/api/sales') {
      const date = optionalDate(query.get('date'), 'date');
      let start = optionalDate(query.get('start'), 'start');
      let end = optionalDate(query.get('end'), 'end');
      if (date) {
        const bounds = resolveDhakaDay(date);
        start = bounds.start;
        end = bounds.end;
      }
      return json(await store.listSales({ start, end }));
    }

    params = match(pathname, '/api/sales/:id');
    if (params && method === 'GET') {
      const sale = await store.getSaleById(requireId(params.id));
      return sale ? json(sale) : error('Sale not found', 404);
    }

    if (method === 'POST' && pathname === '/api/sales') {
      return json(await store.createSale(parseSaleWrite(await readBody(request))), 201);
    }

    if (params && method === 'PUT') {
      return json(await store.updateSale(requireId(params.id), parseSaleItems(await readBody(request))));
    }

    params = match(pathname, '/api/sales/:id/cancel');
    if (params && method === 'POST') {
      return json(await store.cancelSale(requireId(params.id)));
    }

    return error('not found', 404);
  } catch (err) {
    if (err instanceof AuthError || err instanceof ValidationError) {
      return error(err.message, err.status);
    }
    const message = err instanceof Error ? err.message : 'Internal server error';
    if (message.includes('UNIQUE constraint failed')) {
      return error('Invoice number already exists', 409);
    }
    const status = message.includes('not found') ? 404 : message.includes('Only an active') ? 409 : 500;
    return error(message, status);
  }
}
