import { useCallback, useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';

type OrderItem = {
  product_name: string;
  quantity: number;
  price_at_time: number;
  subtotal: number;
};

type Order = {
  id: string;
  full_name: string;
  email: string;
  total_amount: number;
  coupon_code?: string | null;
  discount_amount?: number;
  status: string;
  transaction_id: string | null;
  order_type?: 'delivery' | 'pickup';
  pickup_location?: string | null;
  recipient_name?: string | null;
  recipient_phone?: string | null;
  delivery_address?: string | null;
  delivery_latitude?: number | null;
  delivery_longitude?: number | null;
  created_at: string;
  items: OrderItem[];
};

const formatRupiah = (value: number) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const formatDate = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? '-'
    : date.toLocaleString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
};

export default function OrderManagement() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await axiosClient.get('/api/orders');
      setOrders(Array.isArray(response.data?.data) ? response.data.data : []);
    } catch (requestError: any) {
      setError(
        requestError.response?.data?.message ||
          'Gagal mengambil daftar pesanan online.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  useEffect(() => {
    const pendingCancellation = orders.find((order) => order.status === 'menunggu_konfirmasi_pembatalan');
    if (pendingCancellation && !selectedOrder) setSelectedOrder(pendingCancellation);
  }, [orders, selectedOrder]);

  const processOrder = async (order: Order) => {
    if (busyId) return;
    setBusyId(order.id);
    setError('');
    setNotice('');
    try {
      const response = await axiosClient.post(
        '/api/orders/' + encodeURIComponent(order.id) + '/convert'
      );
      setNotice(
        response.data?.message ||
          'Pesanan berhasil diproses menjadi transaksi.'
      );
      setSelectedOrder(null);
      await loadOrders();
    } catch (requestError: any) {
      setError(
        requestError.response?.data?.message ||
          'Pesanan gagal diproses menjadi transaksi.'
      );
    } finally {
      setBusyId('');
    }
  };

  const incomingOrders = orders.filter(
    (order) => !order.transaction_id && order.status !== 'dibatalkan' && order.status !== 'menunggu_pembayaran'
  );

  const reviewCancellation = async (order: Order, decision: 'setujui' | 'tolak') => {
    if (busyId) return;
    setBusyId(order.id);
    setError('');
    setNotice('');
    try {
      const response = await axiosClient.patch('/api/orders/' + encodeURIComponent(order.id) + '/cancellation', { decision });
      setNotice(response.data?.message || 'Permintaan pembatalan diperbarui.');
      setSelectedOrder(null);
      await loadOrders();
    } catch (requestError: any) {
      setError(requestError.response?.data?.message || 'Gagal memproses pembatalan.');
    } finally {
      setBusyId('');
    }
  };

  return (
    <section className="order-management-panel">
      <div className="order-panel-heading">
        <div>
          
          <h3>Pesanan Online Masuk</h3>
          
        </div>
        <div className="order-panel-heading-actions">
          <span className="order-count">{incomingOrders.length} pesanan</span>
          <button
            type="button"
            className="order-refresh-button"
            onClick={loadOrders}
            disabled={loading}
          >
            {loading ? 'Memuat...' : 'Muat Ulang'}
          </button>
        </div>
      </div>

      {error && <div className="order-feedback order-feedback-error" role="alert">{error}</div>}
      {notice && <div className="order-feedback order-feedback-success" role="status">{notice}</div>}

      {loading ? (
        <div className="order-empty-state">Memuat pesanan online...</div>
      ) : incomingOrders.length === 0 ? (
        <div className="order-empty-state">
          <strong>Belum ada pesanan masuk</strong>
          
        </div>
      ) : (
        <div className="order-table-wrapper">
          <table className="transaction-table order-table">
            <thead>
              <tr>
                <th>ID Pesanan</th>
                <th>Pelanggan</th>
                <th>Jenis Pesanan</th>
                <th>Ringkasan Produk</th>
                <th>Total</th>
                <th>Tanggal</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {incomingOrders.map((order) => (
                <tr key={order.id}>
                  <td className="transaction-id">{order.id}</td>
                  <td>
                    <strong>{order.full_name}</strong>
                    <span className="order-customer-email">{order.email}</span>
                  </td>
                  <td><span className="order-status-pill">{order.order_type === 'pickup' ? 'Ambil sendiri' : 'Delivery'}</span></td>
                  <td>
                    <div className="order-product-summary">
                      {order.items.slice(0, 2).map((item, index) => (
                        <span key={index}>{item.product_name} × {item.quantity}</span>
                      ))}
                      {order.items.length > 2 && (
                        <small>+{order.items.length - 2} produk lainnya</small>
                      )}
                    </div>
                  </td>
                  <td className="transaction-amount">{formatRupiah(order.total_amount)}</td>
                  <td>{formatDate(order.created_at)}</td>
                  <td><span className={`order-status-pill ${order.status === 'menunggu_konfirmasi_pembatalan' ? 'order-status-cancellation' : ''}`}>{order.status === 'menunggu_konfirmasi_pembatalan' ? 'Menunggu Konfirmasi Pembatalan' : order.status === 'dibayar' ? 'Dibayar' : 'Diproses'}</span></td>
                  <td>
                    <div className="order-row-actions">
                      <button
                        type="button"
                        className="order-detail-button"
                        onClick={() => setSelectedOrder(order)}
                      >
                        Detail
                      </button>
                      {order.status === 'menunggu_konfirmasi_pembatalan' ? (
                        <>
                          <button type="button" className="order-process-button" disabled={!!busyId} onClick={() => void reviewCancellation(order, 'setujui')}>Setujui</button>
                          <button type="button" className="order-detail-button" disabled={!!busyId} onClick={() => void reviewCancellation(order, 'tolak')}>Tolak</button>
                        </>
                      ) : order.status === 'dibayar' ? (
                        <button type="button" className="order-process-button" disabled={!!busyId} onClick={() => void processOrder(order)}>
                          {busyId === order.id ? 'Memproses...' : 'Proses Pesanan'}
                        </button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedOrder && (
        <div className="order-detail-overlay" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setSelectedOrder(null);
        }}>
          <section className="order-detail-dialog" role="dialog" aria-modal="true" aria-labelledby="order-detail-title">
            <header className="order-detail-header">
              <div>
                <span className="order-panel-eyebrow">RINCIAN PESANAN</span>
                <h3 id="order-detail-title">{selectedOrder.id}</h3>
              </div>
              <button type="button" className="order-detail-close" onClick={() => setSelectedOrder(null)} aria-label="Tutup">×</button>
            </header>
            <div className="order-detail-customer">
              <div><span>Pelanggan</span><strong>{selectedOrder.full_name}</strong></div>
              <div><span>Email</span><strong>{selectedOrder.email}</strong></div>
              <div><span>Tanggal pesanan</span><strong>{formatDate(selectedOrder.created_at)}</strong></div>
              <div><span>Jenis pesanan</span><strong>{selectedOrder.order_type === 'pickup' ? 'Ambil sendiri' : 'Delivery'}</strong></div>
              {selectedOrder.order_type === 'pickup' ? (
                <div><span>Lokasi pengambilan</span><strong>{selectedOrder.pickup_location || 'Toko JSONut'}</strong></div>
              ) : (
                <>
                  <div><span>Nama penerima</span><strong>{selectedOrder.recipient_name || selectedOrder.full_name}</strong></div>
                  <div><span>Nomor WhatsApp</span><strong>{selectedOrder.recipient_phone || 'Tidak tersedia pada pesanan lama'}</strong></div>
                  <div><span>Alamat pengantaran</span><strong>{selectedOrder.delivery_address || 'Alamat belum tersedia pada pesanan lama'}</strong></div>
                  {selectedOrder.delivery_latitude != null && selectedOrder.delivery_longitude != null ? (
                    <div><span>Koordinat lokasi</span><strong>{selectedOrder.delivery_latitude}, {selectedOrder.delivery_longitude}</strong></div>
                  ) : null}
                </>
              )}
              {selectedOrder.coupon_code ? <div><span>Kupon digunakan</span><strong>{selectedOrder.coupon_code}</strong></div> : null}\n              {Number(selectedOrder.discount_amount || 0) > 0 ? <div><span>Diskon kupon</span><strong>{formatRupiah(Number(selectedOrder.discount_amount || 0))}</strong></div> : null}\n              <div><span>Status pesanan</span><strong>{selectedOrder.status}</strong></div>
            </div>
            <div className="order-detail-items">
              <h4>Produk yang dipesan</h4>
              {selectedOrder.items.map((item, index) => (
                <div className="order-detail-item" key={index}>
                  <div><strong>{item.product_name}</strong><span>{item.quantity} × {formatRupiah(item.price_at_time)}</span></div>
                  <strong>{formatRupiah(item.subtotal)}</strong>
                </div>
              ))}
            </div>
            <div className="order-detail-total">
              <span>Total pesanan</span>
              <strong>{formatRupiah(selectedOrder.total_amount)}</strong>
            </div>
            <footer className="order-detail-footer">
              <button type="button" className="order-detail-cancel" onClick={() => setSelectedOrder(null)}>Tutup</button>
              {selectedOrder.status === 'menunggu_konfirmasi_pembatalan' ? (
                <>
                  <button type="button" className="order-process-button" disabled={!!busyId} onClick={() => void reviewCancellation(selectedOrder, 'setujui')}>Setujui Pembatalan</button>
                  <button type="button" className="order-detail-button" disabled={!!busyId} onClick={() => void reviewCancellation(selectedOrder, 'tolak')}>Tolak</button>
                </>
              ) : selectedOrder.status === 'dibayar' ? (
                <button type="button" className="order-process-button" disabled={!!busyId} onClick={() => void processOrder(selectedOrder)}>
                  {busyId === selectedOrder.id ? 'Memproses...' : 'Proses menjadi Transaksi'}
                </button>
              ) : null}
            </footer>
          </section>
        </div>
      )}
    </section>
  );
}
