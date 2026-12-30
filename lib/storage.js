const crypto = require('node:crypto');
const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = (process.env.SUPABASE_URL || '').trim();
const SUPABASE_KEY = (process.env.SUPABASE_KEY || '').trim();
const BUCKET_NAME = 'ads';

const supabase =
  SUPABASE_URL && SUPABASE_KEY ? createClient(SUPABASE_URL, SUPABASE_KEY) : null;

async function ensureAdsBucket() {
  if (!supabase) {
    throw new Error('SUPABASE_URL and SUPABASE_KEY are required for Supabase Storage.');
  }

  const { data: existing, error: getErr } = await supabase.storage.getBucket(BUCKET_NAME);
  if (existing && !getErr) {
    return existing;
  }

  const { data: created, error: createErr } = await supabase.storage.createBucket(BUCKET_NAME, {
    public: true,
    fileSizeLimit: 5 * 1024 * 1024,
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
  });

  if (createErr) {
    // If bucket already exists or key lacks bucket-admin rights, surface clear info
    if (String(createErr.message || '').toLowerCase().includes('already exists')) {
      return { name: BUCKET_NAME, public: true };
    }
    throw new Error(`Supabase Storage bucket "${BUCKET_NAME}" error: ${createErr.message}`);
  }

  return created;
}

async function uploadAdImage(file) {
  if (!supabase) {
    throw new Error('Supabase Storage is not configured.');
  }

  const extMap = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
  };
  const ext = extMap[file.mimetype] || 'jpg';
  const filePath = `creatives/${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${ext}`;

  const { error: uploadErr } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(filePath, file.buffer, {
      contentType: file.mimetype,
      upsert: false,
    });

  if (uploadErr) {
    throw new Error(`Supabase Storage upload failed: ${uploadErr.message}`);
  }

  const { data } = supabase.storage.from(BUCKET_NAME).getPublicUrl(filePath);
  return data.publicUrl;
}

module.exports = { ensureAdsBucket, uploadAdImage, BUCKET_NAME };
