import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Order } from '../types/order';
import { rupiah } from '../utils/currency';

type Props = { order: Order; onCancel: () => void };

const statusInfo: Record<string, { label: string; color: string; description: string }> = {
  menunggu_pembayaran: { label: 'Menunggu pembayaran', color: '#fff1d8', description: 'Selesaikan konfirmasi pembayaran agar pesanan diteruskan.' },
  dibayar: { label: 'Pembayaran dikonfirmasi', color: '#e5f1e7', description: 'Pesanan diterima dan menunggu diproses oleh JSONut.' },
  diproses: { label: 'Sedang disiapkan', color: '#f2e8df', description: 'Pesanan sedang disiapkan oleh tim JSONut.' },
  menunggu_konfirmasi_pembatalan: { label: 'Menunggu konfirmasi pembatalan', color: '#fff1d8', description: 'Permintaan pembatalan sedang ditinjau admin.' },
  dibatalkan: { label: 'Pesanan dibatalkan', color: '#f9e5e2', description: 'Pesanan ini telah dibatalkan.' },
  selesai: { label: 'Pesanan selesai', color: '#e5f1e7', description: 'Terima kasih sudah memesan di JSONut.' },
};

export default function OrderCard({ order, onCancel }: Props) {
  const info = statusInfo[order.status] || {
    label: (order.status || '').replaceAll('_', ' '),
    color: '#f3eee8',
    description: 'Status pesanan diperbarui.',
  };
  const canCancel = !order.transaction_id &&
    ['dibayar', 'diproses'].includes(order.status);

  return (
    <View style={styles.card}>
      <View style={styles.topline}>
        <View style={styles.titleGroup}>
          <Text style={styles.orderTitle}>Pesanan JSONut</Text>
          <Text style={styles.orderId}>{order.id}</Text>
        </View>
        <Text style={styles.date}>
          {new Date(order.created_at).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
        </Text>
      </View>

      <View style={[styles.statusPanel, { backgroundColor: info.color }]}>
        <Text style={styles.status}>{info.label}</Text>
        <Text style={styles.statusDescription}>{info.description}</Text>
      </View>

      <View style={styles.orderMeta}>
        <Text style={styles.metaLabel}>Metode penerimaan</Text>
        <Text style={styles.metaValue}>{order.order_type === 'pickup' ? 'Ambil sendiri di toko' : 'Diantar ke alamat'}</Text>
        {order.order_type !== 'pickup' && order.delivery_address ? (
          <>
            <Text style={styles.metaLabel}>Alamat pengantaran</Text>
            <Text style={styles.address}>{order.delivery_address}</Text>
            {order.recipient_name ? <Text style={styles.metaValue}>Penerima: {order.recipient_name}</Text> : null}
            {order.recipient_phone ? <Text style={styles.metaValue}>WhatsApp: {order.recipient_phone}</Text> : null}
          </>
        ) : null}
      </View>

      <View style={styles.items}>
        {(order.items || []).map((item, index) => (
          <View key={index} style={styles.item}>
            <Text style={styles.itemName} numberOfLines={2}>{item.product_name}</Text>
            <Text style={styles.quantity}>× {item.quantity}</Text>
          </View>
        ))}
      </View>

      <View style={styles.bottom}>
        <View>
          <Text style={styles.totalLabel}>Total pesanan</Text>
          <Text style={styles.price}>{rupiah(order.total_amount)}</Text>
        </View>
        {canCancel ? (
          <Pressable style={styles.cancelButton} onPress={onCancel}>
            <Text style={styles.cancelText}>Ajukan pembatalan</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { padding: 15, backgroundColor: '#fffdf9', borderWidth: 1, borderColor: '#e7d9cd', borderRadius: 17, marginBottom: 13 },
  topline: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  titleGroup: { flex: 1 },
  orderTitle: { fontSize: 12, fontWeight: '900', color: '#3c2822' },
  orderId: { fontSize: 9, color: '#a08b80', marginTop: 3 },
  date: { fontSize: 9, color: '#a08b80' },
  statusPanel: { padding: 11, borderRadius: 11, marginTop: 13 },
  status: { fontSize: 11, fontWeight: '900', color: '#50362c' },
  statusDescription: { fontSize: 10, lineHeight: 15, color: '#765f54', marginTop: 5 },
  orderMeta: { paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: '#f2ebe4' },
  metaLabel: { fontSize: 9, color: '#a08b80', marginTop: 5 },
  metaValue: { fontSize: 10, fontWeight: '800', color: '#59443b', marginTop: 3 },
  address: { fontSize: 10, lineHeight: 15, color: '#765f54', marginTop: 3 },
  items: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#f2ebe4' },
  item: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8, paddingVertical: 4 },
  itemName: { flex: 1, fontSize: 11, color: '#5c4940' },
  quantity: { fontSize: 10, fontWeight: '800', color: '#806b60' },
  bottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8, paddingTop: 11 },
  totalLabel: { fontSize: 9, color: '#a08b80' },
  price: { fontSize: 15, fontWeight: '900', color: '#984650', marginTop: 3 },
  cancelButton: { paddingHorizontal: 11, paddingVertical: 9, borderRadius: 10, borderWidth: 1, borderColor: '#e9c6c2', backgroundColor: '#fff7f5' },
  cancelText: { fontSize: 10, fontWeight: '800', color: '#a23b3b' },
});
