import React, { useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';

type Coupon = {
  id: number; code: string; title: string; description: string | null;
  discount_type: 'percentage' | 'fixed'; discount_value: number;
  minimum_order: number; max_discount: number | null; usage_limit: number | null;
  used_count: number; expires_at: string | null; is_active: number;
  source: string; customer_name?: string | null; redemption_count?: number;
};

const money = (value: number) => 'Rp ' + Number(value || 0).toLocaleString('id-ID');

export default function CouponManagement() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    code: '', title: '', description: '', discount_type: 'percentage',
    discount_value: '10', minimum_order: '30000', max_discount: '15000',
    usage_limit: '100', expires_at: '',
  });

  const load = async () => {
    setLoading(true); setError('');
    try {
      const response = await axiosClient.get('/api/coupons');
      setCoupons(response.data?.data || []);
    } catch (e: any) {
      setError(e.response?.data?.message || 'Gagal memuat kupon.');
    } finally { setLoading(false); }
  };

  useEffect(() => { void load(); }, []);

  const update = (key: string, value: string) => setForm(old => ({ ...old, [key]: value }));

  const submit = async (event: React.FormEvent) => {
    event.preventDefault(); setSaving(true); setError('');
    try {
      await axiosClient.post('/api/coupons', {
        ...form,
        code: form.code.trim().toUpperCase(),
        discount_value: Number(form.discount_value),
        minimum_order: Number(form.minimum_order),
        max_discount: form.max_discount ? Number(form.max_discount) : null,
        usage_limit: form.usage_limit ? Number(form.usage_limit) : null,
        expires_at: form.expires_at || null,
      });
      setForm({ code: '', title: '', description: '', discount_type: 'percentage', discount_value: '10', minimum_order: '30000', max_discount: '15000', usage_limit: '100', expires_at: '' });
      await load();
    } catch (e: any) {
      setError(e.response?.data?.message || 'Kupon gagal dibuat.');
    } finally { setSaving(false); }
  };

  const toggle = async (coupon: Coupon) => {
    try {
      await axiosClient.patch('/api/coupons/' + coupon.id, { is_active: !coupon.is_active });
      await load();
    } catch (e: any) { setError(e.response?.data?.message || 'Status kupon gagal diperbarui.'); }
  };

  return <section className="coupon-admin-panel">
    <header><h3>Program Kupon & Loyalitas</h3><p>Buat promo untuk pelanggan dan pantau penggunaan kupon. Kupon sambutan serta reward loyalitas diterbitkan otomatis oleh sistem.</p></header>
    <form className="coupon-form" onSubmit={submit}>
      <label>Kode kupon<input required maxLength={32} value={form.code} onChange={e => update('code', e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, ''))} placeholder="CONTOH: HEMAT10" /></label>
      <label>Nama promo<input required value={form.title} onChange={e => update('title', e.target.value)} placeholder="Promo akhir tahun" /></label>
      <label>Jenis diskon<select value={form.discount_type} onChange={e => update('discount_type', e.target.value)}><option value="percentage">Persentase (%)</option><option value="fixed">Nominal (Rp)</option></select></label>
      <label>Nilai diskon<input required type="number" min="1" max={form.discount_type === 'percentage' ? 100 : undefined} value={form.discount_value} onChange={e => update('discount_value', e.target.value)} /></label>
      <label>Minimum belanja (Rp)<input type="number" min="0" value={form.minimum_order} onChange={e => update('minimum_order', e.target.value)} /></label>
      <label>Maksimum diskon (Rp)<input type="number" min="0" value={form.max_discount} onChange={e => update('max_discount', e.target.value)} placeholder="Kosongkan tanpa batas" /></label>
      <label>Kuota penggunaan<input type="number" min="1" value={form.usage_limit} onChange={e => update('usage_limit', e.target.value)} placeholder="Kosongkan tanpa batas" /></label>
      <label>Berlaku sampai<input type="date" value={form.expires_at} onChange={e => update('expires_at', e.target.value)} /></label>
      <label className="coupon-description-field">Deskripsi<input value={form.description} onChange={e => update('description', e.target.value)} placeholder="Keterangan promo untuk pelanggan" /></label>
      <button type="submit" disabled={saving}>{saving ? 'Menyimpan...' : 'Buat Kupon'}</button>
    </form>
    {error && <p className="coupon-error" role="alert">{error}</p>}
    <div className="coupon-list"><h4>Daftar Kupon</h4>
      {loading ? <p>Memuat kupon...</p> : coupons.length ? coupons.map(coupon => (
        <article className="coupon-row" key={coupon.id}>
          <div><strong>{coupon.code} · {coupon.title}</strong><span>{coupon.source === 'promo' ? 'Promosi Admin' : coupon.source === 'welcome' ? 'Kupon pelanggan baru' : 'Reward loyalitas'}{coupon.customer_name ? ' · ' + coupon.customer_name : ''}</span><small>{coupon.discount_type === 'percentage' ? coupon.discount_value + '%' : money(coupon.discount_value)} · Min. {money(coupon.minimum_order)} · Digunakan {coupon.used_count}{coupon.usage_limit ? '/' + coupon.usage_limit : ''}</small></div>
          <button type="button" onClick={() => void toggle(coupon)} disabled={coupon.source !== 'promo'}>{coupon.source !== 'promo' ? 'Otomatis' : coupon.is_active ? 'Nonaktifkan' : 'Aktifkan'}</button>
        </article>
      )) : <p>Belum ada kupon.</p>}
    </div>
  </section>;
}
