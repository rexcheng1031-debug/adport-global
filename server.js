require('dotenv').config();

const crypto = require('node:crypto');
const path = require('node:path');
const express = require('express');
const multer = require('multer');
const Stripe = require('stripe');
const { pool, initDatabase } = require('./database/db');
const { ensureAdsBucket, uploadAdImage } = require('./lib/storage');

const app = express();
app.set('trust proxy', 1);
const PORT = Number(process.env.PORT) || 4173;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
const SESSION_SECRET = process.env.SESSION_SECRET || 'adport-dev-session-secret-change-me';
const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY || '';
const STRIPE_WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET || '';

const stripe = STRIPE_SECRET_KEY ? new Stripe(STRIPE_SECRET_KEY) : null;

// Multer in-memory storage (files are uploaded directly to Supabase Storage)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) {
      return cb(new Error('Only JPG, PNG, or WebP images are supported.'));
    }
    cb(null, true);
  },
});

function addDaysToIsoDate(isoDate, daysToAdd) {
  const [year, month, day] = isoDate.split('-').map(Number);
  const d = new Date(Date.UTC(year, month - 1, day));
  d.setUTCDate(d.getUTCDate() + daysToAdd);
  return d.toISOString().slice(0, 10);
}

const COOKIE_NAME = 'adport_admin_session';

function createSessionToken() {
  const payload = Buffer.from(
    JSON.stringify({ role: 'admin', exp: Date.now() + 24 * 60 * 60 * 1000 })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifySessionToken(token) {
  if (!token || !token.includes('.')) return false;
  const [payload, sig] = token.split('.');
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return false;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8'));
    return parsed.role === 'admin' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function parseCookies(req) {
  const header = req.headers.cookie || '';
  const cookies = {};
  header.split(';').forEach((part) => {
    const idx = part.indexOf('=');
    if (idx > 0) {
      const k = part.slice(0, idx).trim();
      const v = part.slice(idx + 1).trim();
      cookies[k] = decodeURIComponent(v);
    }
  });
  return cookies;
}

function requireAdmin(req, res, next) {
  const cookies = parseCookies(req);
  if (!verifySessionToken(cookies[COOKIE_NAME])) {
    return res.status(401).json({ error: 'UNAUTHORIZED', message: '請先登入管理員帳號' });
  }
  next();
}

function maskEmail(email) {
  const [local, domain] = String(email).split('@');
  if (!domain) return '***';
  return `${local.slice(0, 2)}***@${domain}`;
}

function formatDateField(val) {
  if (!val) return '';
  if (val instanceof Date) return val.toISOString().slice(0, 10);
  return String(val).slice(0, 10);
}

function serializeOrder(row) {
  return {
    ...row,
    start_date: formatDateField(row.start_date),
    end_date: formatDateField(row.end_date),
  };
}

// Stripe Webhook must receive raw body before express.json()
app.post('/api/stripe/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  if (!stripe) {
    return res.status(503).send('Stripe not configured');
  }

  let event;
  try {
    if (STRIPE_WEBHOOK_SECRET) {
      const sig = req.headers['stripe-signature'];
      event = stripe.webhooks.constructEvent(req.body, sig, STRIPE_WEBHOOK_SECRET);
    } else {
      event = JSON.parse(req.body.toString('utf-8'));
    }
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const orderId = session.metadata && session.metadata.orderId;
    if (orderId && session.payment_status === 'paid') {
      await pool.query(
        `UPDATE ad_orders SET payment_status = 'paid', stripe_session_id = $1, updated_at = NOW() WHERE id = $2`,
        [session.id, orderId]
      );
    }
  }

  res.json({ received: true });
});

app.use(express.json());
app.use('/assets', express.static(path.join(__dirname, 'assets')));
app.use(express.static(__dirname, { extensions: ['html'] }));

app.get('/healthz', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.status(200).json({ ok: true, service: 'adport-global', database: 'postgresql' });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Public: Get slots & currently published live ad for each slot
app.get('/api/slots', async (_req, res) => {
  try {
    const { rows: slots } = await pool.query(
      'SELECT * FROM ad_slots WHERE is_active = TRUE ORDER BY daily_price DESC'
    );
    const { rows: liveAds } = await pool.query(
      `SELECT id, slot_id, image_url, target_url, start_date, end_date
       FROM ad_orders
       WHERE payment_status = 'paid' AND review_status = 'approved' AND is_published = 1
       ORDER BY updated_at DESC`
    );

    const liveMap = {};
    for (const ad of liveAds) {
      if (!liveMap[ad.slot_id]) {
        liveMap[ad.slot_id] = serializeOrder(ad);
      }
    }

    const result = slots.map((slot) => ({
      ...slot,
      liveAd: liveMap[slot.id] || null,
    }));

    res.json({ slots: result, stripeEnabled: Boolean(stripe) });
  } catch (err) {
    res.status(500).json({ error: 'DB_ERROR', message: err.message });
  }
});

// Public: Recent orders list (masked email)
app.get('/api/orders/public', async (_req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT o.id, o.slot_id, o.image_url, o.target_url, o.contact_email,
              o.duration_days, o.start_date, o.end_date, o.total_amount, o.currency,
              o.payment_status, o.review_status, o.is_published, o.created_at,
              s.name AS slot_name, s.dimensions AS slot_dimensions
       FROM ad_orders o
       JOIN ad_slots s ON s.id = o.slot_id
       ORDER BY o.created_at DESC
       LIMIT 20`
    );

    const orders = rows.map((r) => ({
      ...serializeOrder(r),
      contact_email: maskEmail(r.contact_email),
    }));

    res.json({ orders });
  } catch (err) {
    res.status(500).json({ error: 'DB_ERROR', message: err.message });
  }
});

// Public: Upload creative to Supabase Storage, create order in PostgreSQL & Stripe Checkout Session
app.post('/api/orders/checkout', (req, res) => {
  upload.single('adImage')(req, res, async (uploadErr) => {
    if (uploadErr) {
      return res.status(400).json({ error: 'UPLOAD_ERROR', message: uploadErr.message });
    }

    try {
      const { slotId, startDate, durationDays, targetUrl, contactEmail } = req.body;

      if (!req.file) {
        return res.status(400).json({ error: 'MISSING_IMAGE', message: '請先上傳廣告圖片素材。' });
      }

      const { rows: slotRows } = await pool.query(
        'SELECT * FROM ad_slots WHERE id = $1 AND is_active = TRUE',
        [slotId]
      );
      const slot = slotRows[0];
      if (!slot) {
        return res.status(400).json({ error: 'INVALID_SLOT', message: '無效的廣告版位。' });
      }

      const days = parseInt(durationDays, 10);
      if (!Number.isInteger(days) || days < 1 || days > 365) {
        return res.status(400).json({ error: 'INVALID_DURATION', message: '投放天數須為 1 至 365 天。' });
      }

      if (!startDate || !/^\d{4}-\d{2}-\d{2}$/.test(startDate)) {
        return res.status(400).json({ error: 'INVALID_DATE', message: '請提供有效的開始投放日期。' });
      }

      if (!targetUrl || (!targetUrl.startsWith('http://') && !targetUrl.startsWith('https://'))) {
        return res.status(400).json({ error: 'INVALID_URL', message: '目標連結必須以 http:// 或 https:// 開頭。' });
      }

      if (!contactEmail || !contactEmail.includes('@')) {
        return res.status(400).json({ error: 'INVALID_EMAIL', message: '請輸入有效的聯絡電郵。' });
      }

      const imageUrl = await uploadAdImage(req.file);
      const endDate = addDaysToIsoDate(startDate, days - 1);
      const totalAmount = slot.daily_price * days;
      const orderId = `ORD-${new Date().getFullYear()}-${crypto.randomInt(1000, 9999)}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

      await pool.query(
        `INSERT INTO ad_orders (
          id, slot_id, image_url, target_url, contact_email,
          duration_days, start_date, end_date, total_amount, currency,
          payment_status, review_status, is_published
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'unpaid', 'pending', 0)`,
        [
          orderId,
          slot.id,
          imageUrl,
          targetUrl.trim(),
          contactEmail.trim(),
          days,
          startDate,
          endDate,
          totalAmount,
          slot.currency,
        ]
      );

      if (!stripe) {
        return res.status(503).json({
          error: 'STRIPE_NOT_CONFIGURED',
          message: 'Order saved, but STRIPE_SECRET_KEY is not configured.',
          orderId,
          totalAmount,
          imageUrl,
        });
      }

      const origin = `${req.protocol}://${req.get('host')}`;
      const session = await stripe.checkout.sessions.create({
        mode: 'payment',
        customer_email: contactEmail.trim(),
        line_items: [
          {
            price_data: {
              currency: slot.currency.toLowerCase(),
              product_data: {
                name: `${slot.name} (${slot.dimensions})`,
                description: `Schedule: ${startDate} to ${endDate} (${days} days)`,
              },
              unit_amount: slot.daily_price * 100,
            },
            quantity: days,
          },
        ],
        metadata: {
          orderId,
          slotId: slot.id,
        },
        success_url: `${origin}/?checkout=success&order_id=${encodeURIComponent(orderId)}&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${origin}/?checkout=cancelled&order_id=${encodeURIComponent(orderId)}`,
      });

      await pool.query(
        'UPDATE ad_orders SET stripe_session_id = $1, updated_at = NOW() WHERE id = $2',
        [session.id, orderId]
      );

      return res.json({
        orderId,
        checkoutUrl: session.url,
        totalAmount,
        imageUrl,
      });
    } catch (err) {
      return res.status(500).json({ error: 'CHECKOUT_FAILED', message: err.message || '建立結帳失敗' });
    }
  });
});

// Public: Verify Stripe Checkout Session on redirect
app.get('/api/checkout/verify', async (req, res) => {
  const { session_id: sessionId, order_id: orderId } = req.query;
  if (!stripe) {
    return res.status(503).json({ error: 'STRIPE_NOT_CONFIGURED', message: 'Stripe 尚未設定' });
  }
  if (!sessionId || !orderId) {
    return res.status(400).json({ error: 'MISSING_PARAMS', message: '缺少結帳驗證參數' });
  }

  try {
    const session = await stripe.checkout.sessions.retrieve(String(sessionId));
    if (session.payment_status === 'paid' && session.metadata?.orderId === orderId) {
      await pool.query(
        `UPDATE ad_orders SET payment_status = 'paid', stripe_session_id = $1, updated_at = NOW() WHERE id = $2`,
        [session.id, orderId]
      );
      return res.json({ verified: true, orderId, paymentStatus: 'paid' });
    }
    return res.json({ verified: false, orderId, paymentStatus: session.payment_status });
  } catch (err) {
    return res.status(400).json({ error: 'VERIFY_FAILED', message: err.message });
  }
});

// Admin Auth
app.post('/api/admin/login', (req, res) => {
  if (!ADMIN_PASSWORD) {
    return res.status(500).json({ error: 'ADMIN_PASSWORD_NOT_SET', message: '尚未設定 ADMIN_PASSWORD 環境變數，無法登入。' });
  }
  const { password } = req.body || {};
  const inputBuf = Buffer.from(String(password || ''));
  const targetBuf = Buffer.from(String(ADMIN_PASSWORD));

  if (inputBuf.length !== targetBuf.length || !crypto.timingSafeEqual(inputBuf, targetBuf)) {
    return res.status(401).json({ error: 'INVALID_PASSWORD', message: '管理員密碼錯誤' });
  }

  const token = createSessionToken();
  res.setHeader(
    'Set-Cookie',
    `${COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; Path=/; SameSite=Lax; Max-Age=86400`
  );
  res.json({ authenticated: true });
});

app.post('/api/admin/logout', (_req, res) => {
  res.setHeader('Set-Cookie', `${COOKIE_NAME}=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0`);
  res.json({ authenticated: false });
});

app.get('/api/admin/me', (req, res) => {
  const cookies = parseCookies(req);
  res.json({ authenticated: verifySessionToken(cookies[COOKIE_NAME]) });
});

// Admin Orders Management
app.get('/api/admin/orders', requireAdmin, async (req, res) => {
  try {
    const { payment_status: paymentStatus, review_status: reviewStatus } = req.query;
    const conditions = [];
    const params = [];

    if (paymentStatus && paymentStatus !== 'all') {
      params.push(paymentStatus);
      conditions.push(`o.payment_status = $${params.length}`);
    }
    if (reviewStatus && reviewStatus !== 'all') {
      params.push(reviewStatus);
      conditions.push(`o.review_status = $${params.length}`);
    }

    const whereSql = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const { rows } = await pool.query(
      `SELECT o.*, s.name AS slot_name, s.dimensions AS slot_dimensions
       FROM ad_orders o
       JOIN ad_slots s ON s.id = o.slot_id
       ${whereSql}
       ORDER BY o.created_at DESC`,
      params
    );

    res.json({ orders: rows.map(serializeOrder) });
  } catch (err) {
    res.status(500).json({ error: 'DB_ERROR', message: err.message });
  }
});

app.patch('/api/admin/orders/:id', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { rows: existingRows } = await pool.query('SELECT * FROM ad_orders WHERE id = $1', [id]);
    const existing = existingRows[0];
    if (!existing) {
      return res.status(404).json({ error: 'NOT_FOUND', message: '找不到該筆訂單' });
    }

    const nextReview = req.body.review_status ?? existing.review_status;
    const nextPublished =
      req.body.is_published !== undefined ? (req.body.is_published ? 1 : 0) : existing.is_published;
    const nextNote = req.body.reviewer_note !== undefined ? req.body.reviewer_note : existing.reviewer_note;

    if (!['pending', 'approved', 'rejected'].includes(nextReview)) {
      return res.status(400).json({ error: 'INVALID_REVIEW_STATUS', message: '無效的審核狀態' });
    }

    if (nextPublished === 1) {
      if (existing.payment_status !== 'paid') {
        return res.status(400).json({ error: 'UNPAID_ORDER', message: '僅「已付款」的廣告訂單才可上架展示。' });
      }
      if (nextReview !== 'approved') {
        return res.status(400).json({ error: 'UNAPPROVED_ORDER', message: '請先將廣告審核為「已核准」，再切換為上架狀態。' });
      }
    }

    const finalPublished = nextReview === 'rejected' ? 0 : nextPublished;

    await pool.query(
      `UPDATE ad_orders
       SET review_status = $1, is_published = $2, reviewer_note = $3, updated_at = NOW()
       WHERE id = $4`,
      [nextReview, finalPublished, nextNote, id]
    );

    const { rows: updatedRows } = await pool.query(
      `SELECT o.*, s.name AS slot_name, s.dimensions AS slot_dimensions
       FROM ad_orders o
       JOIN ad_slots s ON s.id = o.slot_id
       WHERE o.id = $1`,
      [id]
    );

    res.json({ order: serializeOrder(updatedRows[0]) });
  } catch (err) {
    res.status(500).json({ error: 'DB_ERROR', message: err.message });
  }
});

async function startServer() {
  await initDatabase();
  console.log('Connected to Supabase PostgreSQL & verified schema/slots.');

  try {
    await ensureAdsBucket();
    console.log('Verified Supabase Storage bucket "ads" (public).');
  } catch (err) {
    console.warn('Supabase Storage bucket check warning:', err.message);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AdPort Global server listening on http://127.0.0.1:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
