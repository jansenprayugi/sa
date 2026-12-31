import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Order } from '../types/order';
import { rupiah } from '../utils/currency';

type Props = { order: Order; onCancel: () => void };

const statusInfo: Record<string, { label: string; color: string; description: string }> = {
  menunggu_pembayaran: { label: 'Menunggu pembayaran', color: '#fff0f6', description: 'Selesaikan konfirmasi pembayaran agar pesanan diteruskan.' },
  dibayar: { label: 'Pembayaran dikonfirmasi', color: '#e8f4ec', description: 'Pesanan diterima dan menunggu diproses oleh JSONut.' },
  diproses: { label: 'Sedang disiapkan', color: '#f9e8f0', description: 'Pesanan sedang disiapkan oleh tim JSONut.' },
  menunggu_konfirmasi_pembatalan: { label: 'Menunggu konfirmasi pembatalan', color: '#fff0f6', description: 'Permintaan pembatalan sedang ditinjau admin.' },
  dibatalkan: { label: 'Pesanan dibatalkan', color: '#fce8ef', description: 'Pesanan ini telah dibatalkan.' },
  selesai: { label: 'Pesanan selesai', color: '#e8f4ec', description: 'Terima kasih sudah memesan di JSONut.' },
};

export default function OrderCard({ order, onCancel }: Props) {
  const info = statusInfo[order.status] || {
    label: (order.status || '').replaceAll('_', ' '),
    color: '#f8eaf1',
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
  card: { padding: 15, backgroundColor: '#fffafd', borderWidth: 1, borderColor: '#f1d6e4', borderRadius: 17, marginBottom: 13 },
  topline: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  titleGroup: { flex: 1 },
  orderTitle: { fontSize: 12, fontWeight: '900', color: '#4c3041' },
  orderId: { fontSize: 9, color: '#a78a9b', marginTop: 3 },
  date: { fontSize: 9, color: '#a78a9b' },
  statusPanel: { padding: 11, borderRadius: 11, marginTop: 13 },
  status: { fontSize: 11, fontWeight: '900', color: '#65465a' },
  statusDescription: { fontSize: 10, lineHeight: 15, color: '#92778a', marginTop: 5 },
  orderMeta: { paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: '#f5e6ee' },
  metaLabel: { fontSize: 9, color: '#a78a9b', marginTop: 5 },
  metaValue: { fontSize: 10, fontWeight: '800', color: '#65465a', marginTop: 3 },
  address: { fontSize: 10, lineHeight: 15, color: '#92778a', marginTop: 3 },
  items: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#f5e6ee' },
  item: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8, paddingVertical: 4 },
  itemName: { flex: 1, fontSize: 11, color: '#65465a' },
  quantity: { fontSize: 10, fontWeight: '800', color: '#92778a' },
  bottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8, paddingTop: 11 },
  totalLabel: { fontSize: 9, color: '#a78a9b' },
  price: { fontSize: 15, fontWeight: '900', color: '#c64f8c', marginTop: 3 },
  cancelButton: { paddingHorizontal: 11, paddingVertical: 9, borderRadius: 10, borderWidth: 1, borderColor: '#efc8dc', backgroundColor: '#fff8fb' },
  cancelText: { fontSize: 10, fontWeight: '800', color: '#b84c83' },
});
