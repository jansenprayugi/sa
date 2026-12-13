import { useCallback,useEffect,useState } from 'react';
import axiosClient from '../api/axiosClient';
type OrderItem={product_name:string;quantity:number;price_at_time:number;subtotal:number};
type Order={id:string;full_name:string;email:string;total_amount:number;status:string;transaction_id:string|null;created_at:string;items:OrderItem[]};
export default function OrderManagement(){
 const [orders,setOrders]=useState<Order[]>([]),[loading,setLoading]=useState(true),[busy,setBusy]=useState(''),[error,setError]=useState(''),[payment,setPayment]=useState('qris');
 const load=useCallback(async()=>{setLoading(true);setError('');try{const r=await axiosClient.get('/api/orders');setOrders(r.data.data||[]);}catch(e:any){setError(e.response?.data?.message||'Gagal mengambil daftar pesanan.');}finally{setLoading(false);}},[]);
 useEffect(()=>{load();},[load]);
 const convert=async(id:string)=>{setBusy(id);setError('');try{await axiosClient.post('/api/orders/'+encodeURIComponent(id)+'/convert',{payment_method:payment});await load();}catch(e:any){setError(e.response?.data?.message||'Pesanan gagal diproses.');}finally{setBusy('');}};
 const money=(n:number)=>'Rp '+Number(n).toLocaleString('id-ID');
 return <section className="order-management-panel">
  <div className="offline-transaction-heading"><div><h3>Pesanan Online</h3><p>Pesanan pelanggan yang masuk dari aplikasi mobile.</p></div><button type="button" onClick={load} disabled={loading}>Muat Ulang</button></div>
  {error&&<p role="alert">{error}</p>}<label>Metode pembayaran <select value={payment} onChange={e=>setPayment(e.target.value)}><option value="tunai">Tunai</option><option value="transfer">Transfer</option><option value="qris">QRIS</option></select></label>
  {loading?<p>Memuat pesanan...</p>:orders.length===0?<p>Belum ada pesanan pelanggan.</p>:<div style={{overflowX:'auto'}}><table className="transaction-table"><thead><tr><th>ID Pesanan</th><th>Pelanggan</th><th>Produk</th><th>Total</th><th>Status</th><th>Aksi</th></tr></thead><tbody>{orders.map(o=><tr key={o.id}><td>{o.id}</td><td>{o.full_name}<br/>{o.email}</td><td>{o.items.map((i,n)=><div key={n}>{i.product_name} × {i.quantity}</div>)}</td><td>{money(o.total_amount)}</td><td>{o.status}</td><td>{o.status==='diproses'&&!o.transaction_id?<button type="button" disabled={busy===o.id} onClick={()=>convert(o.id)}>{busy===o.id?'Memproses...':'Proses jadi transaksi'}</button>:o.transaction_id?'Transaksi '+o.transaction_id:'-'}</td></tr>)}</tbody></table></div>}
 </section>;
}
