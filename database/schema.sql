-- AdPort Global PostgreSQL Schema (Supabase Compatible)

CREATE TABLE IF NOT EXISTS ad_slots (
    id              VARCHAR(32) PRIMARY KEY,
    name            VARCHAR(100) NOT NULL,
    dimensions      VARCHAR(32) NOT NULL,
    width_px        INTEGER NOT NULL,
    height_px       INTEGER NOT NULL,
    daily_price     INTEGER NOT NULL,
    currency        VARCHAR(8) NOT NULL DEFAULT 'USD',
    description     TEXT,
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ad_orders (
    id                VARCHAR(36) PRIMARY KEY,
    slot_id           VARCHAR(32) NOT NULL REFERENCES ad_slots(id),
    image_url         TEXT NOT NULL,
    target_url        TEXT NOT NULL,
    contact_email     VARCHAR(255) NOT NULL,
    duration_days     INTEGER NOT NULL CHECK (duration_days > 0),
    start_date        DATE NOT NULL,
    end_date          DATE NOT NULL,
    total_amount      INTEGER NOT NULL,
    currency          VARCHAR(8) NOT NULL DEFAULT 'USD',
    payment_status    VARCHAR(20) NOT NULL DEFAULT 'unpaid'
                      CHECK (payment_status IN ('unpaid', 'paid', 'refunded')),
    review_status     VARCHAR(20) NOT NULL DEFAULT 'pending'
                      CHECK (review_status IN ('pending', 'approved', 'rejected')),
    is_published      INTEGER NOT NULL DEFAULT 0 CHECK (is_published IN (0, 1)),
    stripe_session_id TEXT,
    reviewer_note     TEXT,
    created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ad_orders_slot_dates ON ad_orders (slot_id, start_date, end_date);
CREATE INDEX IF NOT EXISTS idx_ad_orders_status ON ad_orders (payment_status, review_status, is_published);
