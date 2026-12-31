import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { CartLine } from '../types/product';
import { rupiah } from '../utils/currency';

type Props = { line: CartLine; onChange: (delta: number) => void };

export default function CartItem({ line, onChange }: Props) {
  return (
    <View style={styles.card}>
      <View style={styles.productInfo}>
        <Text style={styles.name}>{line.product.name}</Text>
        <Text style={styles.price}>{rupiah(line.product.price)}</Text>
      </View>
      <View style={styles.quantity}>
        <Pressable onPress={() => onChange(-1)} style={styles.quantityButton}>
          <Text style={styles.quantityText}>−</Text>
        </Pressable>
        <Text style={styles.count}>{line.quantity}</Text>
        <Pressable onPress={() => onChange(1)} style={styles.quantityButton}>
          <Text style={styles.quantityText}>+</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    backgroundColor: '#fffdf9',
    borderWidth: 1,
    borderColor: '#e7d9cd',
    borderRadius: 14,
  },
  productInfo: { flex: 1 },
  name: { fontSize: 13, fontWeight: '900', color: '#49332e' },
  price: { fontSize: 11, fontWeight: '700', color: '#8d776d', marginTop: 5 },
  quantity: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  quantityButton: {
    width: 29,
    height: 29,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 9,
    backgroundColor: '#f1e3df',
  },
  quantityText: { fontSize: 18, fontWeight: '800', color: '#71343b' },
  count: { minWidth: 14, textAlign: 'center', fontSize: 12, fontWeight: '900', color: '#49332e' },
});