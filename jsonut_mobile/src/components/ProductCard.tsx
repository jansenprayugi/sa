import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { imageUrl } from '../api/client';
import type { Product } from '../types/product';
import { rupiah } from '../utils/currency';

type Props = { product: Product; onPress: () => void };

export default function ProductCard({ product, onPress }: Props) {
  const photo = imageUrl(product.image);

  return (
    <Pressable onPress={onPress} style={styles.card}>
      {photo ? (
        <Image source={{ uri: photo }} style={styles.image} />
      ) : (
        <View style={styles.placeholder}><Text style={styles.placeholderText}>FOTO PRODUK</Text></View>
      )}
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={2}>{product.name}</Text>
        <Text style={styles.price}>{rupiah(product.price)}</Text>
        <View style={styles.bottom}>
          <Text style={styles.stock}>{product.stock > 0 ? 'Tersedia' : 'Stok habis'}</Text>
          <View style={styles.detailButton}><Text style={styles.detailText}>Lihat detail</Text></View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, minWidth: 0, margin: 5, overflow: 'hidden', borderRadius: 17, backgroundColor: '#fffafd', borderWidth: 1, borderColor: '#f1d6e4' },
  image: { height: 125, width: '100%', backgroundColor: '#f8dce9' },
  placeholder: { height: 125, alignItems: 'center', justifyContent: 'center', backgroundColor: '#f8dce9' },
  placeholderText: { fontSize: 9, fontWeight: '900', letterSpacing: 1.5, color: '#b77a9a' },
  info: { padding: 11 },
  name: { minHeight: 34, fontSize: 12, fontWeight: '900', color: '#4c3041' },
  price: { fontSize: 14, fontWeight: '900', color: '#c64f8c', marginTop: 5 },
  bottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 9, gap: 4 },
  stock: { fontSize: 9, color: '#987b8c' },
  detailButton: { paddingHorizontal: 9, paddingVertical: 6, borderRadius: 12, backgroundColor: '#f9dfeb' },
  detailText: { fontSize: 9, fontWeight: '900', color: '#c64f8c' },
});
