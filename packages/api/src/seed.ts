import { seedServices, seedBundles } from '../../client/src/seed/catalog';
import { seedStaff } from '../../client/src/seed/staff';
import { seedOffers } from '../../client/src/seed/offers';
import { getDb } from './db.js';

async function setCounter(name: string, value: number): Promise<void> {
  await getDb().execute({
    sql: `INSERT INTO counters (name, value) VALUES (?, ?)
          ON CONFLICT(name) DO UPDATE SET value = excluded.value`,
    args: [name, value],
  });
}

export async function seedIfEmpty(): Promise<void> {
  const db = getDb();
  const existing = await db.execute('SELECT COUNT(*) AS count FROM services');
  const count = Number(existing.rows[0]?.count ?? 0);
  if (count > 0) {
    return;
  }

  for (const service of seedServices) {
    await db.execute({
      sql: `INSERT INTO services (
        id, title, title_bn, section, price_type, price, price_min, price_max,
        variants_json, description, description_bn, is_deleted
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`,
      args: [
        service.id,
        service.title,
        service.titleBn,
        service.section,
        service.priceType,
        service.price ?? null,
        service.priceMin ?? null,
        service.priceMax ?? null,
        service.variants ? JSON.stringify(service.variants) : null,
        service.description ?? null,
        service.descriptionBn ?? null,
      ],
    });
  }

  for (const bundle of seedBundles) {
    await db.execute({
      sql: `INSERT INTO bundles (
        id, name, name_bn, description, description_bn, included_service_ids_json,
        price, original_price, valid_from, valid_to, is_deleted
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`,
      args: [
        bundle.id,
        bundle.name,
        bundle.nameBn,
        bundle.description,
        bundle.descriptionBn,
        JSON.stringify(bundle.includedServiceIds),
        bundle.priceSchedule.price,
        bundle.priceSchedule.originalPrice,
        bundle.priceSchedule.validFrom?.toISOString() ?? null,
        bundle.priceSchedule.validTo?.toISOString() ?? null,
      ],
    });
  }

  for (const staff of seedStaff) {
    await db.execute({
      sql: `INSERT INTO staff (id, name, name_bn, is_active, is_deleted) VALUES (?, ?, ?, ?, 0)`,
      args: [staff.id, staff.name, staff.nameBn, staff.isActive ? 1 : 0],
    });
  }

  for (const offer of seedOffers) {
    await db.execute({
      sql: `INSERT INTO offers (id, name, name_bn, type, value, is_active, is_deleted)
            VALUES (?, ?, ?, ?, ?, ?, 0)`,
      args: [
        offer.id,
        offer.name,
        offer.nameBn,
        offer.type,
        offer.value,
        offer.isActive ? 1 : 0,
      ],
    });
  }

  await setCounter('service', seedServices.length);
  await setCounter('bundle', seedBundles.length);
  await setCounter('staff', seedStaff.length);
  await setCounter('offer', seedOffers.length);
  await setCounter('invoice', 47);
}
