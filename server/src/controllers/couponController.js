const { dbGet, dbAll, dbRun } = require('../config/database');

const send = (res, status, message, data = null) =>
  res.status(status).json({ success: status < 400, message, data });

const makeCode = (prefix) =>
  prefix + '-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).slice(2, 6).toUpperCase();

const issueWelcomeCoupon = async (userId) => {
  const code = 'WELCOME-' + userId + '-' + Date.now().toString(36).toUpperCase();
  await dbRun(
    `INSERT INTO coupons (code,title,description,discount_type,discount_value,minimum_order,usage_limit,expires_at,is_active,assigned_user_id,source,max_discount)
     VALUES (?, 'Selamat Datang', 'Hadiah untuk pelanggan baru JSONut.', 'percentage', 10, 30000, 1, datetime('now','+30 days'), 1, ?, 'welcome', 15000)`,
    [code, userId]
  );
};

const issueLoyaltyCoupon = async (userId, completedCount) => {
  const code = 'LOYAL-' + userId + '-' + completedCount;
  const exists = await dbGet('SELECT id FROM coupons WHERE code = ?', [code]);
  if (exists) return;
  await dbRun(
    `INSERT INTO coupons (code,title,description,discount_type,discount_value,minimum_order,usage_limit,expires_at,is_active,assigned_user_id,source,max_discount)
     VALUES (?, 'Reward Loyalitas', 'Terima kasih sudah menyelesaikan 5 transaksi bersama JSONut.', 'fixed', 10000, 50000, 1, datetime('now','+60 days'), 1, ?, 'loyalty', 10000)`,
    [code, userId]
  );
};

const issueLoyaltyIfEligible = async (userId) => {
  if (!userId) return;
  const row = await dbGet(
    "SELECT COUNT(*) AS total FROM transactions WHERE user_id = ? AND status = 'selesai' AND order_type = 'online'",
    [userId]
  );
  const total = Number(row?.total || 0);
  if (total >= 5 && total % 5 === 0) await issueLoyaltyCoupon(userId, total);
};

const listMyCoupons = async (req, res) => {
  try {
    const coupons = await dbAll(
      `SELECT c.id,c.code,c.title,c.description,c.discount_type,c.discount_value,c.minimum_order,c.max_discount,c.expires_at,c.source,
        CASE WHEN r.id IS NULL THEN 0 ELSE 1 END AS is_used,\n        CASE WHEN c.usage_limit IS NOT NULL AND c.used_count >= c.usage_limit THEN 1 ELSE 0 END AS is_exhausted
       FROM coupons c
       LEFT JOIN coupon_redemptions r ON r.coupon_id = c.id AND r.user_id = ?
       WHERE c.is_active = 1 AND (c.assigned_user_id = ? OR c.assigned_user_id IS NULL)
       AND (c.expires_at IS NULL OR datetime(c.expires_at) > datetime('now'))
       AND (c.usage_limit IS NULL OR c.used_count < c.usage_limit)
       ORDER BY is_used ASC, c.created_at DESC`,
      [req.user.id, req.user.id]
    );
    return send(res, 200, 'Kupon pelanggan', coupons);
  } catch (error) {
    console.error('[listMyCoupons]', error);
    return send(res, 500, 'Gagal mengambil kupon.');
  }
};

const listCoupons = async (_req, res) => {
  try {
    const rows = await dbAll(
      `SELECT c.*, u.full_name AS customer_name,
        (SELECT COUNT(*) FROM coupon_redemptions r WHERE r.coupon_id = c.id) AS redemption_count
       FROM coupons c LEFT JOIN users u ON u.id = c.assigned_user_id
       ORDER BY c.created_at DESC`
    );
    return send(res, 200, 'Daftar kupon', rows);
  } catch (error) {
    console.error('[listCoupons]', error);
    return send(res, 500, 'Gagal mengambil kupon.');
  }
};

const createCoupon = async (req, res) => {
  const { code, title, description, discount_type, discount_value, minimum_order, max_discount, usage_limit, expires_at } = req.body || {};
  const normalizedCode = String(code || '').trim().toUpperCase();
  const value = Number(discount_value);
  const minimum = Number(minimum_order || 0);
  const cap = max_discount === '' || max_discount == null ? null : Number(max_discount);
  const limit = usage_limit === '' || usage_limit == null ? null : Number(usage_limit);
  if (!/^[A-Z0-9-]{4,32}$/.test(normalizedCode) || !String(title || '').trim()) return send(res, 400, 'Kode kupon dan nama promo wajib diisi. Kode hanya boleh berisi huruf, angka, dan tanda hubung.');
  if (!['percentage', 'fixed'].includes(discount_type) || !Number.isFinite(value) || value <= 0 || (discount_type === 'percentage' && value > 100)) return send(res, 400, 'Jenis atau nilai diskon tidak valid.');
  if (!Number.isFinite(minimum) || minimum < 0 || (cap !== null && (!Number.isFinite(cap) || cap <= 0)) || (limit !== null && (!Number.isInteger(limit) || limit < 1))) return send(res, 400, 'Minimum belanja, batas diskon, atau kuota tidak valid.');
  try {
    const result = await dbRun(
      `INSERT INTO coupons (code,title,description,discount_type,discount_value,minimum_order,max_discount,usage_limit,expires_at,is_active,source)
       VALUES (?,?,?,?,?,?,?, ?,datetime(?, '+1 day'),1,'promo')`,
      [normalizedCode, String(title).trim(), String(description || '').trim(), discount_type, value, minimum, cap, limit, expires_at || null]
    );
    const coupon = await dbGet('SELECT * FROM coupons WHERE id = ?', [result.lastID]);
    return send(res, 201, 'Kupon berhasil dibuat.', coupon);
  } catch (error) {
    if (error.message?.includes('UNIQUE constraint failed')) return send(res, 409, 'Kode kupon sudah digunakan.');
    console.error('[createCoupon]', error);
    return send(res, 500, 'Gagal membuat kupon.');
  }
};

const updateCoupon = async (req, res) => {
  const { is_active } = req.body || {};
  if (![0, 1, true, false].includes(is_active)) return send(res, 400, 'Status kupon tidak valid.');
  try {
    const result = await dbRun("UPDATE coupons SET is_active = ? WHERE id = ? AND source = 'promo'", [is_active ? 1 : 0, req.params.id]);
    return result.changes ? send(res, 200, 'Status kupon diperbarui.') : send(res, 404, 'Kupon promosi tidak ditemukan.');
  } catch (error) {
    console.error('[updateCoupon]', error);
    return send(res, 500, 'Gagal memperbarui kupon.');
  }
};

const validateCoupon = async (userId, code, subtotal) => {
  if (!code) return { coupon: null, discount: 0 };
  const coupon = await dbGet('SELECT * FROM coupons WHERE code = ? COLLATE NOCASE', [String(code).trim()]);
  if (!coupon || !coupon.is_active) throw new Error('Kode kupon tidak ditemukan atau tidak aktif.');
  if (coupon.assigned_user_id && Number(coupon.assigned_user_id) !== Number(userId)) throw new Error('Kupon ini bukan milik akunmu.');
  if (coupon.expires_at && new Date(coupon.expires_at).getTime() <= Date.now()) throw new Error('Masa berlaku kupon sudah habis.');
  if (Number(coupon.used_count) >= Number(coupon.usage_limit ?? Number.MAX_SAFE_INTEGER)) throw new Error('Kuota kupon sudah habis.');
  if (Number(subtotal) < Number(coupon.minimum_order || 0)) throw new Error('Minimum belanja untuk kupon ini belum tercapai.');
  const redeemed = await dbGet('SELECT id FROM coupon_redemptions WHERE coupon_id = ? AND user_id = ?', [coupon.id, userId]);
  if (redeemed) throw new Error('Kupon ini sudah pernah digunakan oleh akunmu.');
  let discount = coupon.discount_type === 'percentage'
    ? Number(subtotal) * Number(coupon.discount_value) / 100
    : Number(coupon.discount_value);
  if (coupon.max_discount != null) discount = Math.min(discount, Number(coupon.max_discount));
  discount = Math.min(Number(subtotal), Math.max(0, Math.round(discount)));
  return { coupon, discount };
};

const redeemCoupon = async (userId, code, orderId, discount) => {
  if (!code) return;
  const coupon = await dbGet('SELECT * FROM coupons WHERE code = ? COLLATE NOCASE', [code]);
  if (!coupon || !coupon.is_active) throw new Error('Kupon tidak aktif atau tidak ditemukan.');
  if (coupon.assigned_user_id && Number(coupon.assigned_user_id) !== Number(userId)) throw new Error('Kupon ini bukan milik akunmu.');
  if (coupon.expires_at && new Date(coupon.expires_at).getTime() <= Date.now()) throw new Error('Masa berlaku kupon sudah habis.');
  const redeemed = await dbGet('SELECT id FROM coupon_redemptions WHERE coupon_id = ? AND user_id = ?', [coupon.id, userId]);
  if (redeemed) throw new Error('Kupon ini sudah pernah digunakan.');
  if (coupon.usage_limit != null && Number(coupon.used_count) >= Number(coupon.usage_limit)) throw new Error('Kuota kupon sudah habis.');
  await dbRun('INSERT INTO coupon_redemptions (coupon_id,user_id,order_id,discount_amount) VALUES (?,?,?,?)', [coupon.id, userId, orderId, discount]);
  const update = await dbRun('UPDATE coupons SET used_count = used_count + 1 WHERE id = ? AND (usage_limit IS NULL OR used_count < usage_limit)', [coupon.id]);
  if (!update.changes) throw new Error('Kuota kupon sudah habis.');
};

module.exports = { listMyCoupons, listCoupons, createCoupon, updateCoupon, validateCoupon, redeemCoupon, issueWelcomeCoupon, issueLoyaltyIfEligible };
