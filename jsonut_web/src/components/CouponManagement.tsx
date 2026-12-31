import { type FormEvent, useCallback, useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';

type Coupon = { id:number; code:string; title:string; discount_type:'percentage'|'fixed'; discount_value:number; minimum_order:number; usage_limit:number|null; used_count:number; expires_at:string|null; is_active:number; };
const money=(v:number)=>new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(Number(v)||0);
export default function CouponManagement(){
 const [rows,setRows]=useState<Coupon[]>([]),[loading,setLoading]=useState(true),[saving,setSaving]=useState(false),[error,setError]=useState('');
 const [code,setCode]=useState(''),[title,setTitle]=useState(''),[type,setType]=useState<'percentage'|'fixed'>('percentage'),[value,setValue]=useState('10'),[minimum,setMinimum]=useState('0'),[limit,setLimit]=useState(''),[expiry,setExpiry]=useState('');
 const load=useCallback(async()=>{setLoading(true);try{const r=await axiosClient.get('/api/coupons');setRows(r.data?.data||[]);}catch(e:any){setError(e.response?.data?.message||'Gagal memuat kupon.');}finally{setLoading(false);}},[]);
 useEffect(()=>{void load();},[load]);
 const submit=async(e:FormEvent)=>{e.preventDefault();setError('');setSaving(true);try{await axiosClient.post('/api/coupons',{code,title,discount_type:type,discount_value:Number(value),minimum_order:Number(minimum),usage_limit:limit?Number(limit):null,expires_at:expiry||null});setCode('');setTitle('');setValue('10');setMinimum('0');setLimit('');setExpiry('');await load();}catch(e:any){setError(e.response?.data?.message||'Gagal menyimpan kupon.');}finally{setSaving(false);}};
 const deactivate=async(id:number)=>{try{await axiosClient.delete('/api/coupons/'+id);await load();}catch(e:any){setError(e.response?.data?.message||'Gagal menonaktifkan kupon.');}};
 return <section className="coupon-admin-panel">
  <header><div><h3>Kupon & Promo</h3><p>Buat kode diskon yang dapat digunakan pelanggan saat checkout.</p></div></header>
  {error&&<p className="coupon-error" role="alert">{error}</p>}
  <form className="coupon-form" onSubmit={submit}>
   <label>Kode kupon<input value={code} onChange={e=>setCode(e.target.value.toUpperCase())} placeholder="HEMAT10" maxLength={24} required /></label>
   <label>Nama promo<input value={title} onChange={e=>setTitle(e.target.value)} placeholder="Diskon pelanggan" required /></label>
   <label>Jenis diskon<select value={type} onChange={e=>setType(e.target.value as 'percentage'|'fixed')}><option value="percentage">Persentase (%)</option><option value="fixed">Potongan rupiah</option></select></label>
   <label>Nilai diskon<input type="number" min="1" max={type==='percentage'?100:undefined} value={value} onChange={e=>setValue(e.target.value)} required /></label>
   <label>Minimum belanja<input type="number" min="0" value={minimum} onChange={e=>setMinimum(e.target.value)} /></label>
   <label>Batas penggunaan<input type="number" min="1" value={limit} onChange={e=>setLimit(e.target.value)} placeholder="Tidak dibatasi" /></label>
   <label>Berlaku sampai<input type="date" value={expiry} onChange={e=>setExpiry(e.target.value)} /></label>
   <button type="submit" disabled={saving}>{saving?'Menyimpan...':'Buat Kupon'}</button>
  </form>
  <div className="coupon-list"><h4>Kupon aktif</h4>{loading?<p>Memuat kupon...</p>:rows.length===0?<p>Belum ada kupon aktif.</p>:rows.map(c=><article className="coupon-row" key={c.id}><div><strong>{c.code}</strong><span>{c.title}</span><small>{c.discount_type==='percentage'?c.discount_value+'%':'Potongan '+money(c.discount_value)} · Min. {money(c.minimum_order)} · Digunakan {c.used_count}{c.usage_limit?' / '+c.usage_limit:''}</small></div><button type="button" onClick={()=>void deactivate(c.id)}>Nonaktifkan</button></article>)}</div>
 </section>;
}
