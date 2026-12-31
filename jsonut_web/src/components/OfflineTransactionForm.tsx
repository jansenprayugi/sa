import { useEffect, useMemo, useState } from 'react';
import axiosClient from '../api/axiosClient';
import type { Product } from '../types/data_type';
type Line = { product_id: number; quantity: number };
export default function OfflineTransactionForm({ onCreated }: { onCreated: () => void }) {
 const [open,setOpen]=useState(false),[products,setProducts]=useState<Product[]>([]),[items,setItems]=useState<Line[]>([]);
 const [payment,setPayment]=useState('tunai'),[coupon,setCoupon]=useState(''),[loading,setLoading]=useState(false),[error,setError]=useState(''),[success,setSuccess]=useState('');
 useEffect(()=>{if(open)axiosClient.get('/api/products').then(r=>setProducts(r.data.data||[])).catch(()=>setError('Gagal memuat produk.'));},[open]);
 const total=useMemo(()=>items.reduce((sum,line)=>{const p=products.find(x=>x.id===line.product_id);return sum+(p?Number(p.price)*line.quantity:0);},0),[items,products]);
 const add=()=>{const p=products.find(x=>!items.some(i=>i.product_id===x.id));if(p)setItems(old=>[...old,{product_id:p.id,quantity:1}]);};
 const update=(index:number,patch:Partial<Line>)=>setItems(old=>old.map((x,i)=>i===index?{...x,...patch}:x));
 const submit=async()=>{setError('');setSuccess('');if(!items.length){setError('Tambahkan minimal satu produk.');return;}setLoading(true);try{const r=await axiosClient.post('/api/transactions/offline',{items,payment_method:payment,coupon_code:coupon.trim()||null});setSuccess('Transaksi '+r.data.data.id+' berhasil dibuat.');setItems([]);onCreated();}catch(e:any){setError(e.response?.data?.message||'Transaksi gagal dibuat.');}finally{setLoading(false);}};
 return <section className="offline-transaction-panel">
  <div className="offline-transaction-heading"><div><h3>Transaksi Offline</h3><p>Input transaksi langsung dari Web Admin.</p></div><button type="button" onClick={()=>{setOpen(v=>!v);setError('');setSuccess('');}}>{open?'Tutup':'Tambah Transaksi'}</button></div>
  {open&&<div className="offline-transaction-form">
   {items.map((line,index)=><div className="offline-transaction-line" key={index}>
    <select value={line.product_id} onChange={e=>update(index,{product_id:Number(e.target.value)})}>{products.map(p=><option key={p.id} value={p.id}>{p.name} — Rp {Number(p.price).toLocaleString('id-ID')} (Stok {p.stock})</option>)}</select>
    <input aria-label="Jumlah" type="number" min="1" max={products.find(p=>p.id===line.product_id)?.stock||1} value={line.quantity} onChange={e=>update(index,{quantity:Math.max(1,Number(e.target.value))})}/>
    <button type="button" onClick={()=>setItems(old=>old.filter((_,i)=>i!==index))}>Hapus</button>
   </div>)}
   <button type="button" onClick={add} disabled={!products.length||items.length>=products.length}>Tambah Produk</button>
   <label>Kode Kupon <input value={coupon} onChange={e=>setCoupon(e.target.value.toUpperCase())} placeholder="Kode kupon (opsional)" /></label>
   <label>Metode Pembayaran <select value={payment} onChange={e=>setPayment(e.target.value)}><option value="tunai">Tunai</option><option value="transfer">Transfer</option><option value="qris">QRIS</option></select></label>
   <p><strong>Total: Rp {total.toLocaleString('id-ID')}</strong></p>
   {error&&<p role="alert">{error}</p>}{success&&<p role="status">{success}</p>}
   <button type="button" disabled={loading||!items.length} onClick={submit}>{loading?'Menyimpan...':'Simpan Transaksi'}</button>
  </div>}
 </section>;
}
