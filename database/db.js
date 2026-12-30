const fs = require('node:fs');
const path = require('node:path');
const { Pool } = require('pg');

function normalizeDatabaseUrl(rawUrl) {
  const trimmed = String(rawUrl || '').trim();
  try {
    new URL(trimmed);
    return trimmed;
  } catch {
    const match = trimmed.match(/^(postgres(?:ql)?:\/\/)([^:]+):(.+)@([^@]+)$/);
    if (!match) return trimmed;
    const [, proto, user, pass, rest] = match;
    return `${proto}${encodeURIComponent(decodeURIComponent(user))}:${encodeURIComponent(pass)}@${rest}`;
  }
}

const rawConnectionString = process.env.DATABASE_URL;
if (!rawConnectionString) {
  throw new Error('DATABASE_URL environment variable is required for PostgreSQL connection.');
}

const connectionString = normalizeDatabaseUrl(rawConnectionString);
const isLocal =
  connectionString.includes('localhost') || connectionString.includes('127.0.0.1');

const pool = new Pool({
  connectionString,
  ssl: isLocal ? false : { rejectUnauthorized: false },
});

async function initDatabase() {
  const schemaSql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf-8');
  await pool.query(schemaSql);

  const upsertSlotSql = `
    INSERT INTO ad_slots (id, name, dimensions, width_px, height_px, daily_price, currency, description, is_active)
    VALUES ($1, $2, $3, $4, $5, $6, 'USD', $7, TRUE)
    ON CONFLICT (id) DO UPDATE SET
      name = EXCLUDED.name,
      dimensions = EXCLUDED.dimensions,
      width_px = EXCLUDED.width_px,
      height_px = EXCLUDED.height_px,
      daily_price = EXCLUDED.daily_price,
      currency = EXCLUDED.currency,
      description = EXCLUDED.description
  `;

  await pool.query(upsertSlotSql, [
    'hero-leaderboard',
    'Top Leaderboard 頂部橫幅',
    '728x90',
    728,
    90,
    15,
    'Prime above-the-fold placement at the top of the homepage.',
  ]);
  await pool.query(upsertSlotSql, [
    'sidebar-rect',
    'Sidebar Square 側邊欄方格',
    '300x250',
    300,
    250,
    10,
    'Positioned right beside core reading content for high CTR.',
  ]);
  await pool.query(upsertSlotSql, [
    'footer-banner',
    'Footer Banner 頁尾橫幅',
    '728x90',
    728,
    90,
    6,
    'Cost-effective site-wide footer placement.',
  ]);

  const { rows } = await pool.query('SELECT COUNT(*)::int AS count FROM ad_orders');
  if (rows[0].count === 0) {
    const insertSeedSql = `
      INSERT INTO ad_orders (
        id, slot_id, image_url, target_url, contact_email,
        duration_days, start_date, end_date, total_amount, currency,
        payment_status, review_status, is_published, reviewer_note
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
      ON CONFLICT (id) DO NOTHING
    `;

    await pool.query(insertSeedSql, [
      'ORD-2026-8412',
      'hero-leaderboard',
      '/assets/sample-ad-hero.jpg',
      'https://series04.example.com',
      'marketing@series04.io',
      14,
      '2026-12-30',
      '2027-01-12',
      210,
      'USD',
      'paid',
      'approved',
      1,
      'Creative approved and live.',
    ]);

    await pool.query(insertSeedSql, [
      'ORD-2026-8419',
      'sidebar-rect',
      '/assets/sample-ad-sidebar.jpg',
      'https://designconference.example.ch',
      'hello@designconf.ch',
      7,
      '2027-01-02',
      '2027-01-08',
      70,
      'USD',
      'paid',
      'pending',
      0,
      null,
    ]);
  }
}

module.exports = { pool, initDatabase };
