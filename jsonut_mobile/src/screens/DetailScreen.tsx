import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { imageUrl } from '../api/client';
import type { ScreenProps } from '../types/navigation';
import { rupiah } from '../utils/currency';

export default function DetailScreen({
  route,
  navigation,
}: ScreenProps<'Detail'>) {
  const { product } = route.params;
  const photo = imageUrl(product.image);

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      {photo ? (
        <Image source={{ uri: photo }} style={styles.image} />
      ) : (
        <View style={styles.placeholder}>
          <Text style={styles.emoji}>🍩</Text>
        </View>
      )}

      <Text style={styles.name}>{product.name}</Text>
      <Text style={styles.price}>{rupiah(product.price)}</Text>

      <View style={styles.card}>
        <Text style={styles.heading}>Informasi Produk</Text>

        <View style={styles.row}>
          <Text style={styles.label}>Nama produk</Text>
          <Text style={styles.value}>{product.name}</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Stok tersedia</Text>
          <Text style={styles.value}>{product.stock}</Text>
        </View>

        {product.description ? (
          <Text style={styles.description}>{product.description}</Text>
        ) : null}
      </View>

      <Pressable style={styles.button} onPress={() => navigation.goBack()}>
        <Text style={styles.buttonText}>Kembali ke katalog</Text>
      </Pressable>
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
  image: {
    width: '100%',
    height: 240,
    borderRadius: 16,
    backgroundColor: '#fff',
  },
  placeholder: {
    height: 240,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fef08a',
    borderRadius: 16,
  },
  emoji: {
    fontSize: 64,
  },
  name: {
    fontSize: 25,
    fontWeight: '900',
    color: '#111',
    marginTop: 18,
  },
  price: {
    fontSize: 19,
    fontWeight: '900',
    color: '#db2777',
    marginTop: 7,
  },
  card: {
    padding: 18,
    marginTop: 18,
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#111',
    borderRadius: 14,
  },
  heading: {
    fontSize: 16,
    fontWeight: '900',
    marginBottom: 12,
    color: '#111',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: '#eee',
  },
  label: {
    color: '#666',
  },
  value: {
    fontWeight: '800',
    color: '#111',
  },
  description: {
    marginTop: 12,
    color: '#555',
    lineHeight: 21,
  },
  button: {
    padding: 14,
    backgroundColor: '#fde047',
    borderWidth: 2,
    borderColor: '#111',
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 18,
  },
  buttonText: {
    fontWeight: '900',
    color: '#111',
  },
});
