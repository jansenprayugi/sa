import React from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { imageUrl } from '../api/client';
import type { Product } from '../types/product';
import { rupiah } from '../utils/currency';

type Props = {
  product: Product;
  onPress: () => void;
  onAdd: () => void;
};

export default function ProductCard({ product, onPress, onAdd }: Props) {
  const photo = imageUrl(product.image);

  return (
    <Pressable style={styles.card} onPress={onPress}>
      {photo ? (
        <Image source={{ uri: photo }} style={styles.image} />
      ) : (
        <View style={styles.placeholder}>
          <Text style={styles.emoji}>🍩</Text>
        </View>
      )}

      <Text style={styles.name} numberOfLines={2}>
        {product.name}
      </Text>

      <Text style={styles.price}>{rupiah(product.price)}</Text>
      <Text style={styles.stock}>Stok: {product.stock}</Text>

      <Pressable
        disabled={!product.stock}
        style={[styles.addButton, !product.stock && styles.disabled]}
        onPress={onAdd}
      >
        <Text style={styles.addText}>
          {product.stock ? 'Tambah' : 'Habis'}
        </Text>
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    margin: 5,
    padding: 10,
    borderWidth: 2,
    borderColor: '#111',
    borderRadius: 13,
    backgroundColor: '#fff',
  },
  image: {
    height: 112,
    width: '100%',
    borderRadius: 8,
    backgroundColor: '#fef3c7',
  },
  placeholder: {
    height: 112,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fef08a',
    borderRadius: 8,
  },
  emoji: {
    fontSize: 40,
  },
  name: {
    fontSize: 13,
    fontWeight: '900',
    color: '#111',
    marginTop: 8,
    minHeight: 34,
  },
  price: {
    fontSize: 14,
    fontWeight: '900',
    color: '#db2777',
    marginTop: 5,
  },
  stock: {
    fontSize: 11,
    color: '#666',
    marginTop: 4,
  },
  addButton: {
    padding: 9,
    alignItems: 'center',
    backgroundColor: '#6ee7b7',
    borderWidth: 2,
    borderColor: '#111',
    borderRadius: 8,
    marginTop: 9,
  },
  disabled: {
    opacity: 0.45,
  },
  addText: {
    fontWeight: '900',
    color: '#111',
  },
});
