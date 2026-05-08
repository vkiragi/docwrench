import 'server-only';
import { pool } from './pool';
import type { Vehicle } from '@/lib/types';

type VehicleRow = {
  id: string;
  owner_id: number;
  year: number;
  make: string;
  model: string;
  trim: string | null;
  body_style: string | null;
  engine: string | null;
  platform: string | null;
  vin: string | null;
  nickname: string | null;
  current_mileage: number | null;
  mod_notes: string[];
  created_at: Date;
  updated_at: Date;
};

function rowToVehicle(row: VehicleRow): Vehicle {
  return {
    id: row.id,
    ownerId: String(row.owner_id),
    year: row.year,
    make: row.make,
    model: row.model,
    trim: row.trim,
    bodyStyle: row.body_style,
    engine: row.engine,
    platform: row.platform,
    vin: row.vin,
    nickname: row.nickname,
    currentMileage: row.current_mileage,
    modNotes: row.mod_notes ?? [],
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}

export async function getVehicleForUser(userId: string): Promise<Vehicle | null> {
  const { rows } = await pool.query<VehicleRow>(
    `SELECT * FROM vehicles WHERE owner_id = $1 LIMIT 1`,
    [userId],
  );
  return rows[0] ? rowToVehicle(rows[0]) : null;
}

export type VehicleInput = {
  year: number;
  make: string;
  model: string;
  trim?: string | null;
  bodyStyle?: string | null;
  engine?: string | null;
  platform?: string | null;
  vin?: string | null;
  nickname?: string | null;
  currentMileage?: number | null;
  modNotes?: string[];
};

export async function createVehicle(
  userId: string,
  input: VehicleInput,
): Promise<Vehicle> {
  const { rows } = await pool.query<VehicleRow>(
    `INSERT INTO vehicles (
      owner_id, year, make, model, trim, body_style, engine, platform,
      vin, nickname, current_mileage, mod_notes
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
    RETURNING *`,
    [
      userId,
      input.year,
      input.make,
      input.model,
      input.trim ?? null,
      input.bodyStyle ?? null,
      input.engine ?? null,
      input.platform ?? null,
      input.vin ?? null,
      input.nickname ?? null,
      input.currentMileage ?? null,
      JSON.stringify(input.modNotes ?? []),
    ],
  );
  return rowToVehicle(rows[0]);
}

export async function updateVehicle(
  userId: string,
  id: string,
  patch: Partial<VehicleInput>,
): Promise<Vehicle | null> {
  // Only set keys actually present in the patch — partial updates without
  // accidentally NULL-ing untouched columns.
  const fields: string[] = [];
  const values: unknown[] = [];
  let i = 1;
  const map: Array<[keyof VehicleInput, string]> = [
    ['year', 'year'],
    ['make', 'make'],
    ['model', 'model'],
    ['trim', 'trim'],
    ['bodyStyle', 'body_style'],
    ['engine', 'engine'],
    ['platform', 'platform'],
    ['vin', 'vin'],
    ['nickname', 'nickname'],
    ['currentMileage', 'current_mileage'],
  ];
  for (const [key, col] of map) {
    if (key in patch) {
      fields.push(`${col} = $${i++}`);
      values.push(patch[key] ?? null);
    }
  }
  if ('modNotes' in patch) {
    fields.push(`mod_notes = $${i++}`);
    values.push(JSON.stringify(patch.modNotes ?? []));
  }
  if (fields.length === 0) {
    return getVehicleForUser(userId);
  }
  fields.push(`updated_at = now()`);
  values.push(id, userId);
  const { rows } = await pool.query<VehicleRow>(
    `UPDATE vehicles SET ${fields.join(', ')}
     WHERE id = $${i++} AND owner_id = $${i}
     RETURNING *`,
    values,
  );
  return rows[0] ? rowToVehicle(rows[0]) : null;
}
