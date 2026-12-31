import React, { useMemo, useState } from 'react';
import { Alert, BackHandler, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useIsFocused } from '@react-navigation/native';
import type { ScreenProps } from '../types/navigation';
import type { Product } from '../types/product';
import ProductCard from '../components/ProductCard';
import OrderCard from '../components/OrderCard';
import type { Order } from '../types/order';
import type { Coupon } from '../types/coupon';

type Tab = 'home' | 'menu' | 'orders' | 'account' | 'coupons';
type Props = ScreenProps<'Home'> & {
  products: Product[];
  orders: Order[];
  coupons: Coupon[];
  onCouponsRefresh: () => void;
  cartCount: number;
  onRefresh: () => void;
  onLogout: () => void;
  onCart: () => void;
  onCancel: (id: string) => void;
};

export default function HomeScreen({ navigation, products, orders, coupons, onCouponsRefresh, cartCount, onRefresh, onLogout, onCart, onCancel }: Props) {
  const [tab, setTab] = useState<Tab>('home');
  const [search, setSearch] = useState('');
  const isFocused = useIsFocused();
  const filteredProducts = useMemo(
    () => products.filter((product) => product.name.toLowerCase().includes(search.trim().toLowerCase())),
    [products, search]
  );
  const featured = products.slice(0, 2);

  React.useEffect(() => {
    if (!isFocused) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (tab !== 'home') {
        setTab('home');
        return true;
      }
      Alert.alert('Keluar dari JSONut?', 'Kamu akan kembali ke layar aplikasi sebelumnya.', [
        { text: 'Tetap di sini', style: 'cancel' },
        { text: 'Keluar', style: 'destructive', onPress: () => BackHandler.exitApp() },
      ]);
      return true;
    });
    return () => subscription.remove();
  }, [tab, isFocused]);

  function openProduct(product: Product) {
    navigation.navigate('Detail', { product });
  }

  function ProductGrid() {
    if (!filteredProducts.length) {
      return <View style={styles.empty}><View style={styles.emptyMark}><Text style={styles.emptyMarkText}>JSONUT</Text></View><Text style={styles.emptyTitle}>Menu belum ditemukan</Text><Text style={styles.muted}>Coba kata kunci lainnya.</Text></View>;
    }
    const rows: Product[][] = [];
    for (let index = 0; index < filteredProducts.length; index += 2) rows.push(filteredProducts.slice(index, index + 2));
    return <View>{rows.map((row, index) => (
      <View key={index} style={styles.productRow}>
        {row.map((product) => <ProductCard key={product.id} product={product} onPress={() => openProduct(product)} />)}
        {row.length === 1 && <View style={{ flex: 1, margin: 5 }} />}
      </View>
    ))}</View>;
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={styles.page}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          <View style={styles.header}>
            <View style={styles.brandRow}>
              <View style={styles.logoMark}><Text style={styles.logoIcon}>J</Text></View>
              <View><Text style={styles.logo}>JSONUT</Text><Text style={styles.tagline}>Donat segar untuk setiap cerita</Text></View>
            </View>
            <Pressable onPress={onCart} style={styles.cartButton}>
              
              <Text style={styles.cartLabel}>Keranjang{cartCount ? ' · ' + cartCount : ''}</Text>
            </Pressable>
          </View>

          {tab === 'home' && <>
            <View style={styles.greeting}>
              <Text style={styles.eyebrow}>SELAMAT DATANG</Text>
              <Text style={styles.greetingTitle}>Hari ini mau donat apa?</Text>
              <Text style={styles.muted}>Temukan pilihan manis yang dibuat untuk menemani harimu.</Text>
            </View>
            <Pressable style={styles.hero} onPress={() => setTab('menu')}>
              <View style={styles.heroCopy}>
                <Text style={styles.heroEyebrow}>FRESH FROM JSONUT</Text>
                <Text style={styles.heroTitle}>Manisnya hari dimulai dari sini.</Text>
                <Text style={styles.heroDescription}>Lihat pilihan donat favorit dan temukan yang kamu suka.</Text>
                <Text style={styles.heroLink}>Lihat menu  ›</Text>
              </View>
              <View style={styles.heroStamp}><Text style={styles.heroStampText}>FRESH</Text><Text style={styles.heroStampSub}>DAILY</Text></View>
            </Pressable>
            <View style={styles.sectionHeader}>
              <View><Text style={styles.sectionEyebrow}>PILIHAN JSONUT</Text><Text style={styles.sectionTitle}>Favorit hari ini</Text></View>
              <Pressable onPress={() => setTab('menu')}><Text style={styles.seeAll}>Lihat semua ›</Text></Pressable>
            </View>
            {featured.length ? <View style={styles.productRow}>{featured.map((product) => <ProductCard key={product.id} product={product} onPress={() => openProduct(product)} />)}</View> : <View style={styles.empty}><Text style={styles.muted}>Menu sedang disiapkan.</Text></View>}
            <View style={styles.bottomNote}><Text style={styles.noteTitle}>Dibuat dengan sepenuh hati</Text><Text style={styles.noteText}>Pilih donat, nikmati setiap gigitan, dan bagikan momen manismu bersama JSONut.</Text></View>
          </>}

          {tab === 'menu' && <>
            <View style={styles.pageIntro}><Text style={styles.eyebrow}>PILIHAN DONAT</Text><Text style={styles.pageTitle}>Menu JSONut</Text><Text style={styles.muted}>Pilih produk untuk melihat detail dan menambahkannya ke keranjang.</Text></View>
            <TextInput value={search} onChangeText={setSearch} placeholder="Cari nama donat..." placeholderTextColor="#ad8da0" style={styles.search} />
            <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>Semua menu</Text><Pressable onPress={onRefresh}><Text style={styles.seeAll}>Muat ulang</Text></Pressable></View>
            <ProductGrid />
          </>}

          {tab === 'orders' && <>
            <View style={styles.pageIntro}><Text style={styles.eyebrow}>AKTIVITAS PEMESANAN</Text><Text style={styles.pageTitle}>Pesanan Saya</Text><Text style={styles.muted}>Pantau pesanan dan lihat riwayat pembelianmu.</Text></View>
            <View style={styles.orderRefresh}><Text style={styles.orderCount}>{orders.length} pesanan</Text><Pressable onPress={onRefresh}><Text style={styles.seeAll}>Muat ulang</Text></Pressable></View>
            {orders.length ? orders.map((order) => <OrderCard key={order.id} order={order} onCancel={() => onCancel(order.id)} />) : <View style={styles.empty}><View style={styles.emptyMark}><Text style={styles.emptyMarkText}>PESANAN</Text></View><Text style={styles.emptyTitle}>Belum ada pesanan</Text><Text style={styles.muted}>Pesananmu akan muncul di sini.</Text></View>}
          </>}

          {tab === 'coupons' && <>
            <View style={styles.pageIntro}><Text style={styles.eyebrow}>HADIAH UNTUKMU</Text><Text style={styles.pageTitle}>Kupon Saya</Text><Text style={styles.muted}>Gunakan kupon yang tersedia untuk mendapatkan potongan harga saat checkout.</Text></View>
            <View style={styles.orderRefresh}><Text style={styles.orderCount}>{coupons.filter(c => !c.is_used && !c.is_exhausted).length} kupon tersedia</Text><Pressable onPress={onCouponsRefresh}><Text style={styles.seeAll}>Muat ulang</Text></Pressable></View>
            {coupons.length ? coupons.map((coupon) => (
              <View key={coupon.id} style={[styles.couponCard, !!coupon.is_used && styles.couponUsed]}>
                <View style={styles.couponTop}><Text style={styles.couponTag}>{coupon.source === 'welcome' ? 'WELCOME GIFT' : coupon.source === 'loyalty' ? 'LOYALTY REWARD' : 'PROMO JSONUT'}</Text><Text style={styles.couponValue}>{coupon.discount_type === 'percentage' ? coupon.discount_value + '%' : 'Rp ' + Number(coupon.discount_value).toLocaleString('id-ID')}</Text></View>
                <Text style={styles.couponName}>{coupon.title}</Text>
                <Text style={styles.couponDescription}>{coupon.description || 'Gunakan kupon ini saat checkout.'}</Text>
                <View style={styles.couponCodeRow}><Text style={styles.couponCode}>{coupon.code}</Text><Text style={styles.couponStatus}>{coupon.is_used ? 'Sudah digunakan' : coupon.is_exhausted ? 'Kuota habis' : 'Tersedia'}</Text></View>
                <Text style={styles.couponFine}>Min. belanja Rp {Number(coupon.minimum_order).toLocaleString('id-ID')}{coupon.expires_at ? ' · Berlaku hingga ' + new Date(coupon.expires_at).toLocaleDateString('id-ID') : ''}</Text>
              </View>
            )) : <View style={styles.empty}><View style={styles.emptyMark}><Text style={styles.emptyMarkText}>REWARD</Text></View><Text style={styles.emptyTitle}>Belum ada kupon</Text><Text style={styles.muted}>Kupon sambutan akan muncul setelah registrasi.</Text></View>}
          </>}

          {tab === 'account' && <>
            <View style={styles.pageIntro}><Text style={styles.eyebrow}>PENGATURAN</Text><Text style={styles.pageTitle}>Akun Saya</Text><Text style={styles.muted}>Kelola akun dan aktivitas pemesananmu.</Text></View>
            <View style={styles.accountCard}>
              <View style={styles.accountMark}><Text style={styles.accountMarkText}>J</Text></View>
              <View style={{ flex: 1 }}><Text style={styles.accountName}>Pelanggan JSONut</Text><Text style={styles.muted}>Senang bisa menemanimu hari ini.</Text></View>
            </View>
            <Pressable style={styles.accountRow} onPress={() => setTab('orders')}><Text style={styles.accountIcon}>▤</Text><Text style={styles.accountRowText}>Riwayat pesanan</Text><Text style={styles.arrow}>›</Text></Pressable>
            <Pressable style={styles.accountRow} onPress={() => { onCouponsRefresh(); setTab('coupons'); }}><Text style={styles.accountIcon}>％</Text><Text style={styles.accountRowText}>Kupon Saya</Text><Text style={styles.arrow}>›</Text></Pressable>
            <Pressable style={styles.accountRow} onPress={onCart}><Text style={styles.accountIcon}>＋</Text><Text style={styles.accountRowText}>Keranjang belanja</Text><Text style={styles.arrow}>›</Text></Pressable>
            <Pressable style={styles.logout} onPress={() => Alert.alert('Keluar akun', 'Yakin ingin keluar dari akun JSONut?', [{ text: 'Batal', style: 'cancel' }, { text: 'Keluar', style: 'destructive', onPress: onLogout }])}><Text style={styles.logoutText}>Keluar dari akun</Text></Pressable>
          </>}

          <View style={styles.footer}><Text style={styles.footerBrand}>JSONUT</Text><Text style={styles.footerText}>Donat segar, momen yang berkesan.</Text></View>
        </ScrollView>
        <View style={styles.tabBar}>
          <Pressable onPress={() => setTab('home')} style={styles.tabItem}><Text style={[styles.tabIcon, tab === 'home' && styles.tabActive]}>⌂</Text><Text style={[styles.tabLabel, tab === 'home' && styles.tabLabelActive]}>Home</Text></Pressable>
          <Pressable onPress={() => setTab('menu')} style={styles.tabItem}><Text style={[styles.tabIcon, tab === 'menu' && styles.tabActive]}>M</Text><Text style={[styles.tabLabel, tab === 'menu' && styles.tabLabelActive]}>Menu</Text></Pressable>
          <Pressable onPress={() => setTab('orders')} style={styles.tabItem}><Text style={[styles.tabIcon, tab === 'orders' && styles.tabActive]}>▤</Text><Text style={[styles.tabLabel, tab === 'orders' && styles.tabLabelActive]}>Pesanan</Text></Pressable>
          <Pressable onPress={() => setTab('account')} style={styles.tabItem}><Text style={[styles.tabIcon, tab === 'account' && styles.tabActive]}>●</Text><Text style={[styles.tabLabel, tab === 'account' && styles.tabLabelActive]}>Akun</Text></Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#fff7fb' },
  page: { flex: 1, backgroundColor: '#fff7fb' },
  content: { paddingBottom: 24 },
  header: { paddingHorizontal: 19, paddingTop: 8, paddingBottom: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logoMark: { width: 43, height: 43, borderRadius: 14, backgroundColor: '#f8dce9', alignItems: 'center', justifyContent: 'center' },
  logoIcon: { fontSize: 23, fontWeight: '900', color: '#da5391' },
  logo: { fontSize: 19, fontWeight: '900', letterSpacing: 1.5, color: '#da5391' },
  tagline: { fontSize: 9, color: '#8c7168', marginTop: 3 },
  cartButton: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 10, borderRadius: 22, backgroundColor: '#f8e2ed' },
  cartIcon: { fontSize: 15 },
  cartLabel: { fontSize: 10, fontWeight: '800', color: '#da5391' },
  greeting: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 17 },
  eyebrow: { fontSize: 9, fontWeight: '900', letterSpacing: 1.5, color: '#c64f8c' },
  greetingTitle: { fontSize: 25, lineHeight: 31, fontWeight: '900', color: '#4c3041', marginTop: 6 },
  muted: { fontSize: 11, lineHeight: 18, color: '#987b8c', marginTop: 5 },
  hero: { marginHorizontal: 16, minHeight: 180, borderRadius: 23, backgroundColor: '#da5391', padding: 19, flexDirection: 'row', alignItems: 'center', overflow: 'hidden' },
  heroCopy: { flex: 1, zIndex: 1 },
  heroEyebrow: { alignSelf: 'flex-start', color: '#da5391', backgroundColor: '#ead4ad', borderRadius: 15, paddingHorizontal: 9, paddingVertical: 5, fontSize: 8, fontWeight: '900', letterSpacing: 1 },
  heroTitle: { maxWidth: 210, fontSize: 23, lineHeight: 28, fontWeight: '900', color: '#fffafd', marginTop: 11 },
  heroDescription: { maxWidth: 190, fontSize: 10, lineHeight: 16, color: '#f0dfd6', marginTop: 6 },
  heroLink: { fontSize: 10, fontWeight: '900', color: '#f1d8a9', marginTop: 13 },
  heroStamp: { width: 86, height: 86, marginLeft: 4, borderWidth: 2, borderColor: '#f1d8a9', borderRadius: 43, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-12deg' }] },
  heroStampText: { fontSize: 17, fontWeight: '900', letterSpacing: 1, color: '#f1d8a9' },
  heroStampSub: { fontSize: 8, fontWeight: '900', letterSpacing: 2, color: '#fffafd', marginTop: 2 },
  sectionHeader: { paddingHorizontal: 19, marginTop: 24, marginBottom: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  sectionEyebrow: { fontSize: 8, fontWeight: '900', letterSpacing: 1.4, color: '#c64f8c' },
  sectionTitle: { fontSize: 19, fontWeight: '900', color: '#4c3041', marginTop: 4 },
  seeAll: { fontSize: 10, fontWeight: '900', color: '#c64f8c', paddingBottom: 3 },
  productRow: { flexDirection: 'row', paddingHorizontal: 11 },
  orderRefresh: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginHorizontal: 18, marginBottom: 10 },
  orderCount: { fontSize: 11, fontWeight: '800', color: '#715b52' },
  pageIntro: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12 },
  pageTitle: { fontSize: 26, fontWeight: '900', color: '#4c3041', marginTop: 5 },
  search: { marginHorizontal: 16, marginTop: 5, marginBottom: 8, paddingHorizontal: 14, paddingVertical: 12, borderRadius: 13, borderWidth: 1, borderColor: '#e6d8ca', backgroundColor: '#fffafd', color: '#4c3041', fontSize: 12 },
  empty: { alignItems: 'center', padding: 34 },
  emptyMark: { minWidth: 74, height: 42, paddingHorizontal: 12, borderRadius: 12, backgroundColor: '#f8e2ed', alignItems: 'center', justifyContent: 'center' },
  emptyMarkText: { fontSize: 9, fontWeight: '900', letterSpacing: 1.2, color: '#da5391' },
  emptyTitle: { fontSize: 14, fontWeight: '900', color: '#58384b', marginTop: 8 },
  bottomNote: { marginHorizontal: 16, marginTop: 24, padding: 17, borderRadius: 16, backgroundColor: '#f8e2ed' },
  noteTitle: { fontSize: 13, fontWeight: '900', color: '#da5391' },
  noteText: { fontSize: 10, lineHeight: 17, color: '#826c62', marginTop: 5 },
  couponCard: { marginHorizontal: 17, marginBottom: 12, padding: 16, borderRadius: 16, borderWidth: 1, borderColor: '#f1d6e4', backgroundColor: '#fffafd' },
  couponUsed: { opacity: 0.55 },
  couponTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  couponTag: { fontSize: 8, fontWeight: '900', letterSpacing: 1, color: '#c64f8c' },
  couponValue: { fontSize: 19, fontWeight: '900', color: '#da5391' },
  couponName: { fontSize: 14, fontWeight: '900', color: '#4c3041', marginTop: 8 },
  couponDescription: { fontSize: 10, lineHeight: 15, color: '#987b8c', marginTop: 4 },
  couponCodeRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, padding: 10, borderRadius: 9, backgroundColor: '#f8e2ed' },
  couponCode: { fontSize: 11, fontWeight: '900', letterSpacing: 1, color: '#a83c73' },
  couponStatus: { fontSize: 9, fontWeight: '900', color: '#8b6579' },
  couponFine: { fontSize: 9, color: '#987b8c', marginTop: 8 },
  accountCard: { flexDirection: 'row', alignItems: 'center', gap: 12, marginHorizontal: 16, marginTop: 10, marginBottom: 16, padding: 16, borderRadius: 17, backgroundColor: '#f8e2ed' },
  accountMark: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center', backgroundColor: '#da5391' },
  accountMarkText: { fontSize: 20, fontWeight: '900', color: '#fffafd' },
  accountName: { fontSize: 14, fontWeight: '900', color: '#58384b' },
  accountRow: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 16, padding: 16, borderBottomWidth: 1, borderBottomColor: '#e9ddd2', gap: 12 },
  accountIcon: { fontSize: 18, color: '#c64f8c' },
  accountRowText: { flex: 1, fontSize: 12, fontWeight: '800', color: '#503a34' },
  arrow: { fontSize: 21, color: '#c64f8c' },
  logout: { margin: 16, padding: 14, borderRadius: 13, alignItems: 'center', backgroundColor: '#f0dfe0' },
  logoutText: { fontSize: 11, fontWeight: '900', color: '#943f4b' },
  footer: { alignItems: 'center', paddingTop: 24, paddingBottom: 10 },
  footerBrand: { fontSize: 12, fontWeight: '900', letterSpacing: 2, color: '#c64f8c' },
  footerText: { fontSize: 9, color: '#a28b7f', marginTop: 4 },
  tabBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', paddingTop: 8, paddingBottom: 7, paddingHorizontal: 5, backgroundColor: '#fffafd', borderTopWidth: 1, borderTopColor: '#e9ddd2' },
  tabItem: { flex: 1, minHeight: 46, alignItems: 'center', justifyContent: 'center', gap: 2 },
  tabIcon: { fontSize: 18, color: '#a28f84' },
  tabActive: { color: '#c64f8c' },
  tabLabel: { fontSize: 9, color: '#a28f84', fontWeight: '700' },
  tabLabelActive: { color: '#c64f8c', fontWeight: '900' },
});
