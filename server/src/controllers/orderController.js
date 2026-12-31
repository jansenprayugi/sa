const {db,dbGet,dbAll,dbRun}=require('../config/database');
const response=(res,status,message,data=null)=>res.status(status).json({success:status<400,message,data});
const { calculateCoupon } = require('./couponController');
const createOrder=async(req,res)=>{
 const items=req.body?.items;
 const orderType = req.body?.order_type === 'pickup' ? 'pickup' : 'delivery';
 const pickupLocation = orderType === 'pickup' ? String(req.body?.pickup_location || 'Toko JSONut').trim() : null;
 if(!Array.isArray(items)||!items.length)return response(res,400,'Pesanan harus memiliki minimal satu produk.');
 const quantities=new Map();
 for(const item of items){const pid=Number(item.product_id),qty=Number(item.quantity);if(!Number.isInteger(pid)||pid<1||!Number.isInteger(qty)||qty<1)return response(res,400,'ID produk dan jumlah tidak valid.');quantities.set(pid,(quantities.get(pid)||0)+qty);}
 try{
  const orderItems=[];let total=0;
  for(const [pid,qty] of quantities){const p=await dbGet('SELECT id,name,price,stock FROM products WHERE id=?',[pid]);if(!p)return response(res,404,`Produk ID ${pid} tidak ditemukan.`);if(Number(p.stock)<qty)return response(res,409,`Stok ${p.name} tidak mencukupi.`);const subtotal=Number(p.price)*qty;total+=subtotal;orderItems.push({...p,quantity:qty,subtotal});}
  const { coupon, discount } = await calculateCoupon(req.body?.coupon_code, total);
  const finalTotal = Math.max(0, total - discount);
  const id='ORD-'+Date.now()+'-'+Math.random().toString(36).slice(2,7).toUpperCase();
  await dbRun("INSERT INTO customer_orders(id,user_id,total_amount,status,order_type,pickup_location,coupon_code,discount_amount) VALUES(?,?,?,'menunggu_pembayaran',?,?,?,?)",[id,req.user.id,finalTotal,orderType,pickupLocation,coupon?.code || null,discount]);
  if (coupon) await dbRun('UPDATE coupons SET used_count=used_count+1 WHERE id=?',[coupon.id]);
  for(const item of orderItems)await dbRun('INSERT INTO customer_order_items(order_id,product_id,product_name,quantity,price_at_time,subtotal) VALUES(?,?,?,?,?,?)',[id,item.id,item.name,item.quantity,item.price,item.subtotal]);
  return response(res,201,'Pesanan berhasil dikirim.',{id,total_amount:finalTotal,subtotal:total,discount_amount:discount,coupon_code:coupon?.code || null,order_type:orderType,pickup_location:pickupLocation,status:'menunggu_pembayaran',items:orderItems});
 }catch(e){console.error(e);return response(res,400,e.message || 'Gagal membuat pesanan.');}
};
const getOrders=async(req,res)=>{try{const rows=await dbAll(`SELECT o.*,u.full_name,u.email FROM customer_orders o JOIN users u ON u.id=o.user_id ORDER BY o.created_at DESC`);for(const o of rows)o.items=await dbAll('SELECT * FROM customer_order_items WHERE order_id=?',[o.id]);return response(res,200,'Daftar pesanan',rows);}catch(e){console.error(e);return response(res,500,'Gagal mengambil pesanan.');}};
const getMyOrders=async(req,res)=>{try{const rows=await dbAll('SELECT * FROM customer_orders WHERE user_id=? ORDER BY created_at DESC',[req.user.id]);for(const o of rows)o.items=await dbAll('SELECT * FROM customer_order_items WHERE order_id=?',[o.id]);return response(res,200,'Riwayat pesanan',rows);}catch(e){console.error(e);return response(res,500,'Gagal mengambil riwayat pesanan.');}};
const convertOrder=async(req,res)=>{
 const order=await dbGet('SELECT * FROM customer_orders WHERE id=?',[req.params.id]);
 if(!order)return response(res,404,'Pesanan tidak ditemukan.');
 if(order.transaction_id)return response(res,409,'Pesanan sudah diproses menjadi transaksi.',{transaction_id:order.transaction_id});
 if(order.status!=='dibayar')return response(res,409,'Pesanan harus sudah dibayar sebelum diproses.');
 const items=await dbAll('SELECT * FROM customer_order_items WHERE order_id=?',[order.id]);
 if(!items.length)return response(res,400,'Pesanan tidak memiliki item.');
 const transactionId='TRX-'+Date.now()+'-'+Math.random().toString(36).slice(2,7).toUpperCase();
 try{
  await new Promise((resolve,reject)=>db.run('BEGIN IMMEDIATE',e=>e?reject(e):resolve()));
  try{
   await new Promise((resolve,reject)=>db.run("INSERT INTO transactions(id,user_id,total_amount,payment_method,status,order_type,coupon_code,discount_amount) VALUES(?,?,?,NULL,'selesai','online',?,?)",[transactionId,order.user_id,order.total_amount,order.coupon_code || null,order.discount_amount || 0],e=>e?reject(e):resolve()));
   for(const item of items){
    await new Promise((resolve,reject)=>db.run('UPDATE products SET stock=stock-?,updated_at=CURRENT_TIMESTAMP WHERE id=? AND stock>=?',[item.quantity,item.product_id,item.quantity],function(e){if(e)return reject(e);if(!this.changes)return reject(new Error('Stok produk tidak mencukupi.'));resolve();}));
    await new Promise((resolve,reject)=>db.run('INSERT INTO transaction_details(transaction_id,product_id,quantity,price_at_time,subtotal) VALUES(?,?,?,?,?)',[transactionId,item.product_id,item.quantity,item.price_at_time,item.subtotal],e=>e?reject(e):resolve()));
   }
   await new Promise((resolve,reject)=>db.run("UPDATE customer_orders SET status='diproses',transaction_id=?,updated_at=CURRENT_TIMESTAMP WHERE id=? AND transaction_id IS NULL",[transactionId,order.id],function(e){if(e)return reject(e);if(!this.changes)return reject(new Error('Pesanan telah diproses sebelumnya.'));resolve();}));
   await new Promise((resolve,reject)=>db.run('COMMIT',e=>e?reject(e):resolve()));
  }catch(e){await new Promise(resolve=>db.run('ROLLBACK',()=>resolve()));throw e;}
  return response(res,201,'Pesanan berhasil dikonversi menjadi transaksi.',{transaction_id:transactionId,payment_method:null,status:'selesai',order_type:'online'});
 }catch(e){console.error(e);return response(res,409,e.message||'Gagal mengonversi pesanan.');}
};
const markOrderPaid=async(req,res)=>{try{const result=await dbRun("UPDATE customer_orders SET status='dibayar',updated_at=CURRENT_TIMESTAMP WHERE id=? AND user_id=? AND status='menunggu_pembayaran' AND transaction_id IS NULL",[req.params.id,req.user.id]);return result.changes?response(res,200,'Pembayaran berhasil.',{status:'dibayar'}):response(res,409,'Pesanan tidak ditemukan atau tidak menunggu pembayaran.');}catch(e){console.error(e);return response(res,500,'Gagal memperbarui pembayaran.');}};
const cancelOrder=async(req,res)=>{try{const result=await dbRun("UPDATE customer_orders SET status='menunggu_konfirmasi_pembatalan',updated_at=CURRENT_TIMESTAMP WHERE id=? AND user_id=? AND status IN ('dibayar','diproses') AND transaction_id IS NULL",[req.params.id,req.user.id]);return result.changes?response(res,200,'Permintaan pembatalan dikirim.',{status:'menunggu_konfirmasi_pembatalan'}):response(res,409,'Pesanan tidak dapat dibatalkan.');}catch(e){console.error(e);return response(res,500,'Gagal mengirim permintaan pembatalan.');}};
const reviewCancellation=async(req,res)=>{const {decision}=req.body||{};if(!['setujui','tolak'].includes(decision))return response(res,400,'Keputusan tidak valid.');try{const status=decision==='setujui'?'dibatalkan':'dibayar';const result=await dbRun("UPDATE customer_orders SET status=?,updated_at=CURRENT_TIMESTAMP WHERE id=? AND status='menunggu_konfirmasi_pembatalan' AND transaction_id IS NULL",[status,req.params.id]);return result.changes?response(res,200,decision==='setujui'?'Pembatalan disetujui.':'Pembatalan ditolak.',{status}):response(res,409,'Permintaan pembatalan tidak ditemukan atau sudah ditinjau.');}catch(e){console.error(e);return response(res,500,'Gagal memproses pembatalan.');}};
module.exports={createOrder,getOrders,getMyOrders,convertOrder,cancelOrder,markOrderPaid,reviewCancellation};
