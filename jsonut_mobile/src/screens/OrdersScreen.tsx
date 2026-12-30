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
        <Text style={styles.title}>Pesanan Saya</Text>

        <Pressable onPress={onRefresh}>
          <Text style={styles.link}>Muat ulang</Text>
        </Pressable>
      </View>

      {orders.length === 0 ? (
        <Text style={styles.empty}>Belum ada riwayat pesanan.</Text>
      ) : (
        orders.map((order) => (
          <OrderCard
            key={order.id}
            order={order}
            onCancel={() => onCancel(order.id)}
          />
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: '#fffbeb',
  },
  content: {
    padding: 17,
    paddingBottom: 30,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 23,
    fontWeight: '900',
    color: '#111',
  },
  link: {
    fontWeight: '900',
    color: '#9333ea',
  },
  empty: {
    padding: 30,
    textAlign: 'center',
    color: '#666',
  },
});
