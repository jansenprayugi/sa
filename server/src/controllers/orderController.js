const { db, dbGet, dbAll, dbRun } = require('../config/database');
const { validateCoupon, redeemCoupon } = require('./couponController');

const response = (res, status, message, data = null) =>
  res.status(status).json({ success: status < 400, message, data });

const createOrder = async (req, res) => {
  const items = req.body?.items;
  const requestedOrderType = req.body?.order_type ?? 'delivery';
  if (!['delivery', 'pickup'].includes(requestedOrderType)) {
    return response(res, 400, 'Jenis pesanan tidak valid.');
  }
  const orderType = requestedOrderType;
  const pickupLocation =
    orderType === 'pickup'
      ? String(req.body?.pickup_location || 'Toko JSONut').trim()
      : null;
  const recipientName = orderType === 'delivery' ? String(req.body?.recipient_name || '').trim() : null;
  const recipientPhone = orderType === 'delivery' ? String(req.body?.recipient_phone || '').trim() : null;
  const deliveryAddress =
    orderType === 'delivery'
      ? String(req.body?.delivery_address || '').trim()
      : null;
  const latitude =
    orderType === 'delivery' && req.body?.delivery_latitude !== null &&
    req.body?.delivery_latitude !== undefined
      ? Number(req.body.delivery_latitude)
      : null;
  const longitude =
    orderType === 'delivery' && req.body?.delivery_longitude !== null &&
    req.body?.delivery_longitude !== undefined
      ? Number(req.body.delivery_longitude)
      : null;

  if (!Array.isArray(items) || !items.length) {
    return response(res, 400, 'Pesanan harus memiliki minimal satu produk.');
  }
  if (orderType === 'delivery' && (!recipientName || !/^\+?[0-9]{9,15}$/.test(recipientPhone.replace(/[\s-]/g, '')) || !deliveryAddress)) {
    return response(res, 400, 'Nama penerima, nomor WhatsApp yang valid, dan alamat pengantaran wajib diisi.');
  }
  if (
    (latitude !== null && (!Number.isFinite(latitude) || latitude < -90 || latitude > 90)) ||
    (longitude !== null && (!Number.isFinite(longitude) || longitude < -180 || longitude > 180)) ||
    ((latitude === null) !== (longitude === null))
  ) {
    return response(res, 400, 'Koordinat lokasi tidak valid.');
  }

  const quantities = new Map();
  for (const item of items) {
    const productId = Number(item.product_id);
    const quantity = Number(item.quantity);
    if (!Number.isInteger(productId) || productId < 1 || !Number.isInteger(quantity) || quantity < 1) {
      return response(res, 400, 'ID produk dan jumlah tidak valid.');
    }
    quantities.set(productId, (quantities.get(productId) || 0) + quantity);
  }

  try {
    const orderItems = [];
    let subtotal = 0;
    for (const [productId, quantity] of quantities) {
      const product = await dbGet(
        'SELECT id, name, price, stock FROM products WHERE id = ?',
        [productId]
      );
      if (!product) return response(res, 404, `Produk ID ${productId} tidak ditemukan.`);
      if (Number(product.stock) < quantity) {
        return response(res, 409, `Stok ${product.name} tidak mencukupi.`);
      }
      const lineTotal = Number(product.price) * quantity;
      subtotal += lineTotal;
      orderItems.push({ ...product, quantity, subtotal: lineTotal });
    }

    const couponCode = String(req.body?.coupon_code || '').trim().toUpperCase() || null;
    const { discount } = await validateCoupon(req.user.id, couponCode, subtotal);
    const totalAmount = Math.max(0, subtotal - discount);
    const id = 'ORD-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7).toUpperCase();

    await new Promise((resolve, reject) =>
      db.run('BEGIN IMMEDIATE', (error) => error ? reject(error) : resolve())
    );
    try {
      await dbRun(
        `INSERT INTO customer_orders
          (id, user_id, total_amount, status, order_type, pickup_location,
           recipient_name, recipient_phone, delivery_address, delivery_latitude, delivery_longitude, coupon_code, discount_amount)
         VALUES (?, ?, ?, 'menunggu_pembayaran', ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          id, req.user.id, totalAmount, orderType, pickupLocation,
          recipientName, recipientPhone, deliveryAddress, latitude, longitude, couponCode, discount,
        ]
      );
      for (const item of orderItems) {
        await dbRun(
          `INSERT INTO customer_order_items
            (order_id, product_id, product_name, quantity, price_at_time, subtotal)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [id, item.id, item.name, item.quantity, item.price, item.subtotal]
        );
      }
      await new Promise((resolve, reject) =>
        db.run('COMMIT', (error) => error ? reject(error) : resolve())
      );
    } catch (error) {
      await new Promise((resolve) => db.run('ROLLBACK', () => resolve()));
      throw error;
    }

    return response(res, 201, 'Pesanan berhasil dibuat. Selesaikan konfirmasi pembayaran.', {
      id,
      total_amount: totalAmount,
      subtotal,
      coupon_code: couponCode,
      discount_amount: discount,
      order_type: orderType,
      pickup_location: pickupLocation,
      recipient_name: recipientName,
      recipient_phone: recipientPhone,
      delivery_address: deliveryAddress,
      delivery_latitude: latitude,
      delivery_longitude: longitude,
      status: 'menunggu_pembayaran',
      items: orderItems,
    });
  } catch (error) {
    console.error('[createOrder]', error);
    return response(res, 400, error.message || 'Gagal membuat pesanan.');
  }
};

const getOrders = async (req, res) => {
  try {
    const rows = await dbAll(
      "SELECT o.*, u.full_name, u.email FROM customer_orders o JOIN users u ON u.id = o.user_id WHERE o.status <> 'menunggu_pembayaran' ORDER BY o.created_at DESC"
    );
    for (const order of rows) {
      order.items = await dbAll('SELECT * FROM customer_order_items WHERE order_id = ?', [order.id]);
    }
    return response(res, 200, 'Daftar pesanan', rows);
  } catch (error) {
    console.error('[getOrders]', error);
    return response(res, 500, 'Gagal mengambil pesanan.');
  }
};

const getMyOrders = async (req, res) => {
  try {
    const rows = await dbAll(
      'SELECT * FROM customer_orders WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );
    for (const order of rows) {
      order.items = await dbAll('SELECT * FROM customer_order_items WHERE order_id = ?', [order.id]);
    }
    return response(res, 200, 'Riwayat pesanan', rows);
  } catch (error) {
    console.error('[getMyOrders]', error);
    return response(res, 500, 'Gagal mengambil riwayat pesanan.');
  }
};

const convertOrder = async (req, res) => {
  const order = await dbGet('SELECT * FROM customer_orders WHERE id = ?', [req.params.id]);
  if (!order) return response(res, 404, 'Pesanan tidak ditemukan.');
  if (order.transaction_id) {
    return response(res, 409, 'Pesanan sudah diproses menjadi transaksi.', {
      transaction_id: order.transaction_id,
    });
  }
  if (order.status !== 'dibayar') {
    return response(res, 409, 'Pesanan harus sudah dikonfirmasi pembayarannya sebelum diproses.');
  }

  const items = await dbAll('SELECT * FROM customer_order_items WHERE order_id = ?', [order.id]);
  if (!items.length) return response(res, 400, 'Pesanan tidak memiliki item.');
  const transactionId = 'TRX-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7).toUpperCase();

  try {
    await new Promise((resolve, reject) =>
      db.run('BEGIN IMMEDIATE', (error) => error ? reject(error) : resolve())
    );
    try {
      await new Promise((resolve, reject) =>
        db.run(
          `INSERT INTO transactions
            (id, user_id, total_amount, payment_method, status, order_type, coupon_code, discount_amount)
           VALUES (?, ?, ?, 'konfirmasi_internal', 'diproses', 'online', ?, ?)`,
          [transactionId, order.user_id, order.total_amount, order.coupon_code || null, order.discount_amount || 0],
          (error) => error ? reject(error) : resolve()
        )
      );
      for (const item of items) {
        await new Promise((resolve, reject) =>
          db.run(
            'UPDATE products SET stock = stock - ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND stock >= ?',
            [item.quantity, item.product_id, item.quantity],
            function (error) {
              if (error) return reject(error);
              if (!this.changes) return reject(new Error('Stok produk tidak mencukupi.'));
              resolve();
            }
          )
        );
        await new Promise((resolve, reject) =>
          db.run(
            'INSERT INTO transaction_details (transaction_id, product_id, quantity, price_at_time, subtotal) VALUES (?, ?, ?, ?, ?)',
            [transactionId, item.product_id, item.quantity, item.price_at_time, item.subtotal],
            (error) => error ? reject(error) : resolve()
          )
        );
      }
      await new Promise((resolve, reject) =>
        db.run(
          "UPDATE customer_orders SET status = 'diproses', transaction_id = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND status = 'dibayar' AND transaction_id IS NULL",
          [transactionId, order.id],
          function (error) {
            if (error) return reject(error);
            if (!this.changes) return reject(new Error('Pesanan telah berubah atau diproses sebelumnya.'));
            resolve();
          }
        )
      );
      await new Promise((resolve, reject) =>
        db.run('COMMIT', (error) => error ? reject(error) : resolve())
      );
    } catch (error) {
      await new Promise((resolve) => db.run('ROLLBACK', () => resolve()));
      throw error;
    }
    return response(res, 201, 'Pesanan berhasil diproses menjadi transaksi.', {
      transaction_id: transactionId,
      payment_method: 'konfirmasi_internal',
      status: 'diproses',
      order_type: 'online',
    });
  } catch (error) {
    console.error('[convertOrder]', error);
    return response(res, 409, error.message || 'Gagal memproses pesanan.');
  }
};

const markOrderPaid = async (req, res) => {
  try {
    await new Promise((resolve, reject) => db.run('BEGIN IMMEDIATE', error => error ? reject(error) : resolve()));
    try {
      const order = await dbGet(
        "SELECT * FROM customer_orders WHERE id = ? AND user_id = ? AND status = 'menunggu_pembayaran' AND transaction_id IS NULL",
        [req.params.id, req.user.id]
      );
      if (!order) throw new Error('Pesanan tidak ditemukan atau tidak menunggu pembayaran.');
      if (order.coupon_code) {
        await redeemCoupon(req.user.id, order.coupon_code, order.id, Number(order.discount_amount || 0));
      }
      const result = await dbRun(
        "UPDATE customer_orders SET status = 'dibayar', updated_at = CURRENT_TIMESTAMP WHERE id = ? AND user_id = ? AND status = 'menunggu_pembayaran' AND transaction_id IS NULL",
        [req.params.id, req.user.id]
      );
      if (!result.changes) throw new Error('Pesanan sudah berubah atau telah dikonfirmasi.');
      await new Promise((resolve, reject) => db.run('COMMIT', error => error ? reject(error) : resolve()));
      return response(res, 200, 'Konfirmasi pembayaran berhasil.', { status: 'dibayar' });
    } catch (error) {
      await new Promise(resolve => db.run('ROLLBACK', () => resolve()));
      if (error.message?.includes('UNIQUE constraint failed')) return response(res, 409, 'Kupon sudah digunakan pada pesanan lain.');
      return response(res, 409, error.message || 'Pesanan tidak dapat dikonfirmasi.');
    }
  } catch (error) {
    console.error('[markOrderPaid]', error);
    return response(res, 500, 'Gagal memperbarui konfirmasi pembayaran.');
  }
};

const cancelOrder = async (req, res) => {
  try {
    const result = await dbRun(
      "UPDATE customer_orders SET status = 'menunggu_konfirmasi_pembatalan', updated_at = CURRENT_TIMESTAMP WHERE id = ? AND user_id = ? AND status IN ('dibayar', 'diproses') AND transaction_id IS NULL",
      [req.params.id, req.user.id]
    );
    return result.changes
      ? response(res, 200, 'Permintaan pembatalan dikirim.', { status: 'menunggu_konfirmasi_pembatalan' })
      : response(res, 409, 'Pesanan tidak dapat dibatalkan.');
  } catch (error) {
    console.error('[cancelOrder]', error);
    return response(res, 500, 'Gagal mengirim permintaan pembatalan.');
  }
};

const reviewCancellation = async (req, res) => {
  const { decision } = req.body || {};
  if (!['setujui', 'tolak'].includes(decision)) {
    return response(res, 400, 'Keputusan pembatalan tidak valid.');
  }
  try {
    await new Promise((resolve, reject) => db.run('BEGIN IMMEDIATE', error => error ? reject(error) : resolve()));
    try {
      const order = await dbGet(
        "SELECT * FROM customer_orders WHERE id = ? AND status = 'menunggu_konfirmasi_pembatalan' AND transaction_id IS NULL",
        [req.params.id]
      );
      if (!order) throw new Error('Permintaan pembatalan tidak ditemukan atau sudah ditinjau.');
      const status = decision === 'setujui' ? 'dibatalkan' : 'dibayar';
      const result = await dbRun(
        "UPDATE customer_orders SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND status = 'menunggu_konfirmasi_pembatalan' AND transaction_id IS NULL",
        [status, req.params.id]
      );
      if (!result.changes) throw new Error('Permintaan pembatalan sudah berubah.');
      if (decision === 'setujui' && order.coupon_code) {
        const coupon = await dbGet('SELECT id FROM coupons WHERE code = ? COLLATE NOCASE', [order.coupon_code]);
        if (coupon) {
          const redemption = await dbRun('DELETE FROM coupon_redemptions WHERE coupon_id = ? AND user_id = ? AND order_id = ?', [coupon.id, order.user_id, order.id]);
          if (redemption.changes) {
            await dbRun('UPDATE coupons SET used_count = MAX(0, used_count - 1) WHERE id = ?', [coupon.id]);
          }
        }
      }
      await new Promise((resolve, reject) => db.run('COMMIT', error => error ? reject(error) : resolve()));
      return response(res, 200, decision === 'setujui' ? 'Pembatalan disetujui dan kupon dikembalikan.' : 'Pembatalan ditolak.', { status });
    } catch (error) {
      await new Promise(resolve => db.run('ROLLBACK', () => resolve()));
      return response(res, 409, error.message || 'Gagal meninjau pembatalan.');
    }
  } catch (error) {
    console.error('[reviewCancellation]', error);
    return response(res, 500, 'Gagal memproses pembatalan.');
  }
};

module.exports = {
  createOrder,
  getOrders,
  getMyOrders,
  convertOrder,
  cancelOrder,
  markOrderPaid,
  reviewCancellation,
};
