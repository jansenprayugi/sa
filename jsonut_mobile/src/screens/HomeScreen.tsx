import React from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { ScreenProps } from '../types/navigation';
import type { Product } from '../types/product';
import ProductCard from '../components/ProductCard';

type Props = ScreenProps<'Home'> & {
  products: Product[];
  loading: boolean;
  cartCount: number;
  onRefresh: () => void;
  onAdd: (product: Product) => void;
  onLogout: () => void;
  onCart: () => void;
  onOrders: () => void;
};

export default function HomeScreen({
  navigation,
  products,
  loading,
  cartCount,
  onRefresh,
  onAdd,
  onLogout,
  onCart,
  onOrders,
}: Props) {
  return (
    <View style={styles.page}>
      <View style={styles.header}>
        <View>
          <Text style={styles.logo}>JSONut 🍩</Text>
          <Text style={styles.muted}>Fresh donuts, happy days</Text>
        </View>

        <Pressable onPress={onLogout}>
          <Text style={styles.link}>Keluar</Text>
        </Pressable>
      </View>

      <View style={styles.tabs}>
        <Pressable style={styles.tab} onPress={onCart}>
          <Text style={styles.tabText}>Keranjang ({cartCount})</Text>
        </Pressable>

        <Pressable style={styles.tab} onPress={onOrders}>
          <Text style={styles.tabText}>Pesanan</Text>
        </Pressable>
      </View>

      {loading && products.length === 0 ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#db2777" />
        </View>
      ) : (
        <FlatList
          data={products}
          numColumns={2}
          keyExtractor={(product) => String(product.id)}
          contentContainerStyle={styles.grid}
          refreshing={loading}
          onRefresh={onRefresh}
          ListHeaderComponent={
            <View style={styles.hero}>
              <Text style={styles.eyebrow}>DIBUAT SEGAR SETIAP HARI</Text>
              <Text style={styles.heroTitle}>
                Manisnya hari dimulai dari sini.
              </Text>
              <Text style={styles.muted}>
                Pilih donat favoritmu dan pesan langsung dari JSONut.
              </Text>
            </View>
          }
          ListEmptyComponent={
            <Text style={styles.empty}>Belum ada produk tersedia.</Text>
          }
          renderItem={({ item }) => (
            <ProductCard
              product={item}
              onPress={() => navigation.navigate('Detail', { product: item })}
              onAdd={() => onAdd(item)}
            />
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: '#fffbeb',
    paddingTop: 12,
  },
  header: {
    padding: 17,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logo: {
    fontSize: 24,
    fontWeight: '900',
    color: '#db2777',
  },
  muted: {
    fontSize: 12,
    color: '#555',
    marginTop: 5,
  },
  link: {
    color: '#9333ea',
    fontWeight: '900',
  },
  tabs: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 14,
    paddingBottom: 10,
  },
  tab: {
    flex: 1,
    padding: 11,
    backgroundColor: '#fde047',
    borderWidth: 2,
    borderColor: '#111',
    borderRadius: 9,
    alignItems: 'center',
  },
  tabText: {
    fontSize: 12,
    fontWeight: '900',
  },
  grid: {
    paddingHorizontal: 9,
    paddingBottom: 18,
  },
  hero: {
    padding: 17,
    margin: 4,
    marginBottom: 12,
    backgroundColor: '#fbcfe8',
    borderWidth: 3,
    borderColor: '#111',
    borderRadius: 15,
  },
  eyebrow: {
    fontSize: 9,
    fontWeight: '900',
    color: '#9d174d',
    letterSpacing: 1,
  },
  heroTitle: {
    fontSize: 25,
    fontWeight: '900',
    marginVertical: 7,
    color: '#111',
  },
  empty: {
    padding: 30,
    textAlign: 'center',
    color: '#666',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
