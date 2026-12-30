import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Order } from '../types/order';
import { rupiah } from '../utils/currency';

type Props = {
  order: Order;
  onCancel: () => void;
};

export default function OrderCard({ order, onCancel }: Props) {
  const status = (order.status || '').replaceAll('_', ' ');

  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <Text style={styles.name}>{order.id}</Text>
        <Text style={styles.status}>{status}</Text>
      </View>

      <Text style={styles.muted}>
        {new Date(order.created_at).toLocaleString('id-ID')}
      </Text>

      {(order.items || []).map((item, index) => (
        <Text key={index} style={styles.muted}>
          {item.product_name} × {item.quantity}
        </Text>
      ))}

      <View style={styles.row}>
        <Text style={styles.name}>Total</Text>
        <Text style={styles.price}>{rupiah(order.total_amount)}</Text>
      </View>

      {['dibayar', 'diproses'].includes(order.status) && (
        <Pressable style={styles.cancelButton} onPress={onCancel}>
          <Text style={styles.cancelText}>Ajukan pembatalan</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 14,
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#111',
    borderRadius: 12,
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 5,
  },
  name: {
    fontSize: 13,
    fontWeight: '900',
    color: '#111',
  },
  status: {
    fontSize: 10,
    fontWeight: '900',
    backgroundColor: '#fde047',
    padding: 6,
    borderRadius: 6,
    textTransform: 'capitalize',
  },
  muted: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
  },
  price: {
    fontSize: 14,
    fontWeight: '900',
    color: '#db2777',
  },
  cancelButton: {
    alignSelf: 'flex-start',
    padding: 9,
    backgroundColor: '#fecaca',
    borderWidth: 2,
    borderColor: '#111',
    borderRadius: 8,
    marginTop: 8,
  },
  cancelText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#991b1b',
  },
});
