import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import OrderCard from '../components/OrderCard';
import type { ScreenProps } from '../types/navigation';
import type { Order } from '../types/order';

type Props = ScreenProps<'Orders'> & {
  orders: Order[];
  onRefresh: () => void;
  onCancel: (id: string) => void;
};

export default function OrdersScreen({ orders, onRefresh, onCancel }: Props) {
  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View>
          <Text style={styles.eyebrow}>AKTIVITAS PEMESANAN</Text>
          <Text style={styles.title}>Pesanan Saya</Text>
        </View>
        <Pressable onPress={onRefresh} style={styles.refresh}>
          <Text style={styles.link}>Muat ulang</Text>
        </Pressable>
      </View>
      {orders.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>Belum ada riwayat pesanan</Text>
          <Text style={styles.emptyText}>Pesanan yang sudah kamu buat akan tampil di sini.</Text>
        </View>
      ) : (
        orders.map((order) => (
          <OrderCard key={order.id} order={order} onCancel={() => onCancel(order.id)} />
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#fff7fb' },
  content: { padding: 17, paddingBottom: 30 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  eyebrow: { fontSize: 9, fontWeight: '900', letterSpacing: 1.4, color: '#c64f8c' },
  title: { fontSize: 23, fontWeight: '900', color: '#4c3041', marginTop: 5 },
  refresh: { paddingHorizontal: 12, paddingVertical: 9, backgroundColor: '#f8e2ed', borderRadius: 10 },
  link: { fontSize: 10, fontWeight: '900', color: '#da5391' },
  empty: { padding: 28, alignItems: 'center', backgroundColor: '#fffafd', borderRadius: 16, borderWidth: 1, borderColor: '#f1d6e4' },
  emptyTitle: { fontSize: 13, fontWeight: '900', color: '#58384b', textAlign: 'center' },
  emptyText: { fontSize: 10, lineHeight: 16, color: '#987b8c', textAlign: 'center', marginTop: 6 },
});
