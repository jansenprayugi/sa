const {db,dbGet,dbRun}=require('../config/database');
const { calculateCoupon } = require('./couponController');
const createOfflineTransaction=async(req,res)=>{
 const {items,payment_method,coupon_code}=req.body||{};
 if(!Array.isArray(items)||items.length===0) return res.status(400).json({success:false,message:'Minimal satu produk harus ditambahkan.'});
 if(!['tunai','transfer','qris','cash','transfer bank'].includes(String(payment_method||'').toLowerCase())) return res.status(400).json({success:false,message:'Metode pembayaran tidak valid.'});
 const normalized=new Map();
 for(const item of items){
  const productId=Number(item.product_id),quantity=Number(item.quantity);
  if(!Number.isInteger(productId)||productId<=0||!Number.isInteger(quantity)||quantity<=0) return res.status(400).json({success:false,message:'Produk dan jumlah harus valid.'});
  normalized.set(productId,(normalized.get(productId)||0)+quantity);
 }
 const id='TRX-'+Date.now()+'-'+Math.random().toString(36).slice(2,7).toUpperCase();
 try{
  const rows=[];
  let total=0;
  for(const [productId,quantity] of normalized){
   const p=await dbGet('SELECT id,name,price,stock FROM products WHERE id=?',[productId]);
   if(!p) return res.status(404).json({success:false,message:`Produk ID ${productId} tidak ditemukan.`});
   if(Number(p.stock)<quantity) return res.status(409).json({success:false,message:`Stok ${p.name} tidak mencukupi.`});
   const subtotal=Number(p.price)*quantity; total+=subtotal; rows.push({...p,quantity,subtotal});
  }
  const { coupon, discount } = await calculateCoupon(coupon_code, total);
  const finalTotal = Math.max(0, total - discount);
  await new Promise((resolve,reject)=>db.run('BEGIN IMMEDIATE',e=>e?reject(e):resolve()));
  try{
   await new Promise((resolve,reject)=>db.run("INSERT INTO transactions(id,user_id,total_amount,payment_method,status,order_type,coupon_code,discount_amount) VALUES(?,NULL,?,?,'diproses','offline',?,?)",[id,finalTotal,payment_method,coupon?.code || null,discount],e=>e?reject(e):resolve()));
   for(const item of rows){
    await new Promise((resolve,reject)=>db.run('UPDATE products SET stock=stock-?,updated_at=CURRENT_TIMESTAMP WHERE id=? AND stock>=?',[item.quantity,item.id,item.quantity],function(e){if(e)return reject(e);if(!this.changes)return reject(new Error('Stok berubah saat transaksi diproses.'));resolve();}));
    await new Promise((resolve,reject)=>db.run('INSERT INTO transaction_details(transaction_id,product_id,quantity,price_at_time,subtotal) VALUES(?,?,?,?,?)',[id,item.id,item.quantity,item.price,item.subtotal],e=>e?reject(e):resolve()));
   }
   await new Promise((resolve,reject)=>db.run('COMMIT',e=>e?reject(e):resolve()));
  }catch(e){await new Promise(resolve=>db.run('ROLLBACK',()=>resolve()));throw e;}
  if (coupon) await dbRun('UPDATE coupons SET used_count=used_count+1 WHERE id=?',[coupon.id]);
  return res.status(201).json({success:true,message:'Transaksi offline berhasil dibuat.',data:{id,total_amount:finalTotal,subtotal:total,discount_amount:discount,coupon_code:coupon?.code || null,payment_method,status:'diproses',order_type:'offline'}});
 }catch(e){console.error('[createOfflineTransaction]',e);return res.status(400).json({success:false,message:e.message||'Transaksi gagal diproses.'});}
};
module.exports={createOfflineTransaction};
