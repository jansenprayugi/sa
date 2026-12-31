import React, { useMemo, useState } from 'react';
import { ScrollView, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import type { ScreenProps } from '../types/navigation';
import type { Product } from '../types/product';
import ProductCard from '../components/ProductCard';
import { rupiah } from '../utils/currency';

type Coupon = {
  id: number;
  code: string;
  title: string;
  description?: string | null;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  minimum_order: number;
  expires_at?: string | null;
};
type Tab = 'home' | 'menu' | 'promo' | 'orders' | 'account';
type Props = ScreenProps<'Home'> & {
  products: Product[];
  coupons: Coupon[];
  loading: boolean;
  cartCount: number;
  onRefresh: () => void;
  onLogout: () => void;
  onCart: () => void;
  onOrders: () => void;
  onUseCoupon: (code: string) => void;
  onCamera: () => void;
};

const tabs: { key: Tab; label: string; icon: string }[] = [
  { key: 'home', label: 'Home', icon: '⌂' },
  { key: 'menu', label: 'Menu', icon: '🍩' },
  { key: 'promo', label: 'Promo', icon: '🎟' },
  { key: 'orders', label: 'Pesanan', icon: '▤' },
  { key: 'account', label: 'Akun', icon: '●' },
];

export default function HomeScreen({
  navigation, products, coupons, loading, cartCount, onRefresh, onLogout, onCart, onOrders, onUseCoupon, onCamera,
}: Props) {
  const [tab, setTab] = useState<Tab>('home');
  const [search, setSearch] = useState('');
  const filteredProducts = useMemo(
    () => products.filter((p) => p.name.toLowerCase().includes(search.trim().toLowerCase())),
    [products, search]
  );
  const featured = products.slice(0, 4);

  function selectTab(next: Tab) {
    if (next === 'orders') {
      onOrders();
      return;
    }
    setTab(next);
  }

  const CouponCard = ({ coupon, compact = false }: { coupon: Coupon; compact?: boolean }) => (
    <View style={[styles.couponCard, compact && styles.couponFull]}>
      <View style={styles.couponHead}>
        <Text style={styles.couponEyebrow}>JSONUT SPECIAL</Text>
        <Text style={styles.couponTicket}>✦</Text>
      </View>
      <Text style={styles.couponValue}>
        {coupon.discount_type === 'percentage'
          ? `${coupon.discount_value}% OFF`
          : `HEMAT ${rupiah(coupon.discount_value)}`}
      </Text>
      <Text style={styles.couponTitle}>{coupon.title}</Text>
      {!!coupon.description && <Text style={styles.couponDescription}>{coupon.description}</Text>}
      <View style={styles.couponFooter}>
        <View style={{ flex: 1 }}>
          <Text style={styles.couponCode}>{coupon.code}</Text>
          <Text style={styles.couponMin}>Min. belanja {rupiah(Number(coupon.minimum_order || 0))}</Text>
        </View>
        <Pressable onPress={() => onUseCoupon(coupon.code)} style={styles.useCoupon}>
          <Text style={styles.useCouponText}>Pakai</Text>
        </Pressable>
      </View>
    </View>
  );

  function ProductGrid() {
    if (!filteredProducts.length) {
      return <View style={styles.empty}><Text style={styles.emptyEmoji}>🍩</Text><Text style={styles.emptyTitle}>Menu belum ditemukan</Text><Text style={styles.muted}>Coba kata kunci lainnya.</Text></View>;
    }
    const rows: Product[][] = [];
    for (let i = 0; i < filteredProducts.length; i += 2) rows.push(filteredProducts.slice(i, i + 2));
    return <View>{rows.map((row, index) => (
      <View key={index} style={styles.productRow}>
        {row.map((product) => (
          <ProductCard key={product.id} product={product} onPress={() => navigation.navigate('Detail', { product })} />
        ))}
        {row.length === 1 && <View style={{ flex: 1, margin: 5 }} />}
      </View>
    ))}</View>;
  }

  function Header() {
    return (
      <View style={styles.header}>
        <View style={styles.brandRow}>
          <View style={styles.logoMark}><Text style={styles.logoEmoji}>🍩</Text></View>
          <View><Text style={styles.logo}>JSONUT</Text><Text style={styles.tagline}>A little joy in every bite</Text></View>
        </View>
        <Pressable onPress={onCamera} style={styles.cartButton}><Text style={styles.cartIcon}>📷</Text></Pressable>
        <Pressable onPress={onCart} style={styles.cartButton}>
          <Text style={styles.cartIcon}>🛍</Text>
          <Text style={styles.cartLabel}>Keranjang{cartCount > 0 ? ` · ${cartCount}` : ''}</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.page}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <Header />
        {tab === 'home' && <>
          <View style={styles.welcome}>
            <Text style={styles.eyebrow}>SELAMAT DATANG DI JSONUT</Text>
            <Text style={styles.welcomeTitle}>Lagi ingin yang manis?</Text>
            <Text style={styles.muted}>Temukan donat favorit dan nikmati penawaran spesial hari ini.</Text>
          </View>
          <Pressable style={styles.hero} onPress={() => setTab('promo')}>
            <View style={styles.heroCopy}>
              <Text style={styles.heroTag}>FRESHLY MADE, JUST FOR YOU</Text>
              <Text style={styles.heroTitle}>Maniskan harimu dengan JSONut!</Text>
              <Text style={styles.heroSub}>Lihat promo dan temukan favoritmu.</Text>
              <Text style={styles.heroLink}>Lihat promo  ›</Text>
            </View>
            <Text style={styles.heroDonut}>🍩</Text>
          </Pressable>
          <View style={styles.quickRow}>
            <Pressable style={styles.quickCard} onPress={() => setTab('menu')}><Text style={styles.quickIcon}>🍩</Text><Text style={styles.quickTitle}>Jelajahi Menu</Text><Text style={styles.quickSub}>Temukan favorit</Text></Pressable>
            <Pressable style={styles.quickCard} onPress={() => setTab('promo')}><Text style={styles.quickIcon}>🎟</Text><Text style={styles.quickTitle}>Kupon Saya</Text><Text style={styles.quickSub}>{coupons.length} kupon tersedia</Text></Pressable>
            <Pressable style={styles.quickCard} onPress={onOrders}><Text style={styles.quickIcon}>🧾</Text><Text style={styles.quickTitle}>Pesanan</Text><Text style={styles.quickSub}>Lihat status</Text></Pressable>
          </View>
          <View style={styles.sectionHeader}>
            <View><Text style={styles.sectionEyebrow}>PENAWARAN PILIHAN</Text><Text style={styles.sectionTitle}>Promo untukmu</Text></View>
            <Pressable onPress={() => setTab('promo')}><Text style={styles.seeAll}>Lihat semua</Text></Pressable>
          </View>
          {coupons.length ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.couponRail}>
              {coupons.slice(0, 4).map((coupon) => <CouponCard key={coupon.id} coupon={coupon} />)}
            </ScrollView>
          ) : <View style={styles.emptyPromo}><Text style={styles.muted}>Belum ada kupon aktif. Nantikan penawaran terbaru dari JSONut.</Text></View>}
          <View style={styles.sectionHeader}>
            <View><Text style={styles.sectionEyebrow}>PILIHAN HARI INI</Text><Text style={styles.sectionTitle}>Menu favorit</Text></View>
            <Pressable onPress={() => setTab('menu')}><Text style={styles.seeAll}>Jelajahi menu</Text></Pressable>
          </View>
          {featured.length ? <View style={styles.productRow}>{featured.slice(0, 2).map((product) => <ProductCard key={product.id} product={product} onPress={() => navigation.navigate('Detail', { product })} />)}</View> : <View style={styles.empty}><Text style={styles.muted}>Menu sedang disiapkan.</Text></View>}
          <View style={styles.memberCard}>
            <Text style={styles.memberEyebrow}>JSONUT MEMBER</Text>
            <Text style={styles.memberTitle}>Selalu ada alasan untuk kembali.</Text>
            <Text style={styles.memberText}>Temukan kupon dan penawaran pelanggan di halaman Promo.</Text>
            <Pressable onPress={() => setTab('promo')}><Text style={styles.memberLink}>Lihat penawaran  ›</Text></Pressable>
          </View>
        </>}

        {tab === 'menu' && <>
          <View style={styles.pageIntro}><Text style={styles.eyebrow}>TEMUKAN FAVORITMU</Text><Text style={styles.pageTitle}>Menu JSONut</Text><Text style={styles.muted}>Pilih donat, lihat detail, lalu tambahkan ke keranjang.</Text></View>
          <TextInput value={search} onChangeText={setSearch} placeholder="Cari nama donat..." placeholderTextColor="#a18b7e" style={styles.search} />
          <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>Semua menu</Text><Pressable onPress={onRefresh}><Text style={styles.seeAll}>Muat ulang</Text></Pressable></View>
          <ProductGrid />
        </>}

        {tab === 'promo' && <>
          <View style={styles.pageIntro}><Text style={styles.eyebrow}>PENAWARAN KHUSUS MEMBER</Text><Text style={styles.pageTitle}>Promo & Kupon</Text><Text style={styles.muted}>Gunakan kupon yang tersedia untuk mendapatkan potongan saat checkout.</Text></View>
          <View style={styles.promoInfo}><Text style={styles.promoInfoIcon}>🎁</Text><View style={{ flex: 1 }}><Text style={styles.promoInfoTitle}>Penawaran JSONut</Text><Text style={styles.muted}>Pilih kupon, lalu gunakan di keranjang sebelum membuat pesanan.</Text></View></View>
          {coupons.length ? coupons.map((coupon) => <CouponCard key={coupon.id} coupon={coupon} compact />) : <View style={styles.empty}><Text style={styles.emptyEmoji}>🎟</Text><Text style={styles.emptyTitle}>Belum ada kupon aktif</Text><Text style={styles.muted}>Kupon baru akan muncul di halaman ini.</Text></View>}
        </>}

        {tab === 'account' && <>
          <View style={styles.pageIntro}><Text style={styles.eyebrow}>AKUN PELANGGAN</Text><Text style={styles.pageTitle}>Akun Saya</Text><Text style={styles.muted}>Kelola akses dan aktivitas pemesanan JSONut.</Text></View>
          <View style={styles.accountCard}><View style={styles.avatar}><Text style={styles.avatarText}>J</Text></View><View style={{ flex: 1 }}><Text style={styles.accountName}>Member JSONut</Text><Text style={styles.muted}>Terima kasih sudah menjadi pelanggan kami.</Text></View></View>
          <Pressable style={styles.accountRow} onPress={onOrders}><Text style={styles.accountIcon}>🧾</Text><Text style={styles.accountRowText}>Riwayat pesanan</Text><Text style={styles.arrow}>›</Text></Pressable>
          <Pressable style={styles.accountRow} onPress={onCart}><Text style={styles.accountIcon}>🛍</Text><Text style={styles.accountRowText}>Keranjang belanja</Text><Text style={styles.arrow}>›</Text></Pressable>
          <Pressable style={styles.accountRow} onPress={() => setTab('promo')}><Text style={styles.accountIcon}>🎟</Text><Text style={styles.accountRowText}>Promo dan kupon</Text><Text style={styles.arrow}>›</Text></Pressable>
          <Pressable style={styles.accountRow} onPress={onCamera}><Text style={styles.accountIcon}>📷</Text><Text style={styles.accountRowText}>Buka kamera</Text><Text style={styles.arrow}>›</Text></Pressable>
          <Pressable style={styles.logout} onPress={onLogout}><Text style={styles.logoutText}>Keluar dari akun</Text></Pressable>
        </>}
        <View style={styles.footer}><Text style={styles.footerLogo}>JSONUT 🍩</Text><Text style={styles.footerText}>Made fresh. Shared with joy.</Text></View>
      </ScrollView>
      <View style={styles.tabBar}>
        {tabs.map((item) => (
          <Pressable key={item.key} onPress={() => selectTab(item.key)} style={styles.tabItem}>
            <Text style={[styles.tabIcon, tab === item.key && styles.tabIconActive]}>{item.icon}</Text>
            <Text style={[styles.tabLabel, tab === item.key && styles.tabLabelActive]}>{item.label}</Text>
            {tab === item.key && <View style={styles.activeDot} />}
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#fffaf4' },
  content: { paddingBottom: 22 },
  header: { paddingHorizontal: 19, paddingTop: 15, paddingBottom: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  logoMark: { width: 42, height: 42, borderRadius: 14, backgroundColor: '#f4dfc6', alignItems: 'center', justifyContent: 'center' },
  logoEmoji: { fontSize: 24 },
  logo: { fontSize: 19, fontWeight: '900', letterSpacing: 1.3, color: '#702b25' },
  tagline: { fontSize: 9, color: '#96736a', marginTop: 2 },
  cartButton: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 11, paddingVertical: 9, borderRadius: 22, backgroundColor: '#f7e9df' },
  cartIcon: { fontSize: 15 },
  cartLabel: { fontSize: 10, fontWeight: '900', color: '#793b37' },
  welcome: { paddingHorizontal: 19, paddingTop: 10, paddingBottom: 17 },
  eyebrow: { fontSize: 9, fontWeight: '900', letterSpacing: 1.5, color: '#b34a51' },
  welcomeTitle: { fontSize: 25, fontWeight: '900', color: '#39251f', marginTop: 5 },
  muted: { fontSize: 11, lineHeight: 17, color: '#8b756a', marginTop: 5 },
  hero: { marginHorizontal: 16, minHeight: 178, borderRadius: 22, backgroundColor: '#702b32', padding: 18, flexDirection: 'row', alignItems: 'center', overflow: 'hidden' },
  heroCopy: { flex: 1, zIndex: 1 },
  heroTag: { alignSelf: 'flex-start', color: '#63302c', backgroundColor: '#f7d99e', borderRadius: 20, paddingHorizontal: 9, paddingVertical: 5, fontSize: 8, fontWeight: '900', letterSpacing: 1 },
  heroTitle: { maxWidth: 205, fontSize: 22, lineHeight: 26, fontWeight: '900', color: '#fff8ec', marginTop: 10 },
  heroSub: { maxWidth: 180, fontSize: 10, lineHeight: 15, color: '#f0d8ce', marginTop: 5 },
  heroLink: { fontSize: 10, fontWeight: '900', color: '#f7d99e', marginTop: 13 },
  heroDonut: { fontSize: 78, marginLeft: -5, transform: [{ rotate: '-18deg' }] },
  quickRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, marginTop: 13 },
  quickCard: { flex: 1, padding: 11, borderRadius: 15, backgroundColor: '#fff', borderWidth: 1, borderColor: '#f0e5da' },
  quickIcon: { fontSize: 20 },
  quickTitle: { fontSize: 10, fontWeight: '900', color: '#4b302a', marginTop: 7 },
  quickSub: { fontSize: 8, color: '#947e72', marginTop: 3 },
  sectionHeader: { paddingHorizontal: 18, marginTop: 23, marginBottom: 9, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  sectionEyebrow: { fontSize: 8, fontWeight: '900', letterSpacing: 1.4, color: '#b34a51' },
  sectionTitle: { fontSize: 19, fontWeight: '900', color: '#39251f', marginTop: 3 },
  seeAll: { fontSize: 10, fontWeight: '900', color: '#a3454c', paddingBottom: 3 },
  couponRail: { paddingHorizontal: 16, gap: 10 },
  couponCard: { width: 245, minHeight: 154, padding: 14, borderRadius: 17, backgroundColor: '#f5dce0', justifyContent: 'space-between', marginBottom: 5 },
  couponFull: { width: undefined, marginHorizontal: 16, marginBottom: 10, backgroundColor: '#f7e7d2' },
  couponHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  couponEyebrow: { fontSize: 8, fontWeight: '900', letterSpacing: 1.2, color: '#87504a' },
  couponTicket: { fontSize: 17, color: '#a3454c' },
  couponValue: { fontSize: 20, fontWeight: '900', color: '#762d39', marginTop: 9 },
  couponTitle: { fontSize: 12, fontWeight: '900', color: '#55352e', marginTop: 3 },
  couponDescription: { fontSize: 10, color: '#86685d', marginTop: 4 },
  couponFooter: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 11 },
  couponCode: { fontSize: 10, fontWeight: '900', letterSpacing: 1, color: '#a3454c' },
  couponMin: { fontSize: 9, color: '#8a7065', marginTop: 3 },
  useCoupon: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 18, backgroundColor: '#762d39' },
  useCouponText: { fontSize: 10, fontWeight: '900', color: '#fff8ec' },
  emptyPromo: { marginHorizontal: 16, padding: 15, borderRadius: 14, backgroundColor: '#f6eee7' },
  productRow: { flexDirection: 'row', paddingHorizontal: 11 },
  pageIntro: { paddingHorizontal: 19, paddingTop: 13, paddingBottom: 12 },
  pageTitle: { fontSize: 25, fontWeight: '900', color: '#39251f', marginTop: 5 },
  search: { marginHorizontal: 16, marginTop: 5, marginBottom: 5, paddingHorizontal: 14, paddingVertical: 12, borderRadius: 13, borderWidth: 1, borderColor: '#eaded2', backgroundColor: '#fff', color: '#39251f', fontSize: 12 },
  promoInfo: { flexDirection: 'row', gap: 11, marginHorizontal: 16, marginTop: 8, marginBottom: 14, padding: 14, borderRadius: 15, backgroundColor: '#f6e6d7' },
  promoInfoIcon: { fontSize: 27 },
  promoInfoTitle: { fontSize: 12, fontWeight: '900', color: '#57362e' },
  empty: { alignItems: 'center', padding: 34 },
  emptyEmoji: { fontSize: 40 },
  emptyTitle: { fontSize: 14, fontWeight: '900', color: '#49312b', marginTop: 8 },
  memberCard: { marginHorizontal: 16, marginTop: 20, padding: 17, borderRadius: 17, backgroundColor: '#f1e2d2' },
  memberEyebrow: { fontSize: 8, fontWeight: '900', letterSpacing: 1.4, color: '#a3454c' },
  memberTitle: { fontSize: 17, fontWeight: '900', color: '#51332c', marginTop: 6 },
  memberText: { fontSize: 10, lineHeight: 16, color: '#856d61', marginTop: 4 },
  memberLink: { fontSize: 10, fontWeight: '900', color: '#a3454c', marginTop: 10 },
  accountCard: { flexDirection: 'row', alignItems: 'center', gap: 12, marginHorizontal: 16, marginTop: 8, marginBottom: 16, padding: 15, borderRadius: 16, backgroundColor: '#f4e5d7' },
  avatar: { width: 45, height: 45, borderRadius: 23, alignItems: 'center', justifyContent: 'center', backgroundColor: '#762d39' },
  avatarText: { fontSize: 20, fontWeight: '900', color: '#fff' },
  accountName: { fontSize: 14, fontWeight: '900', color: '#49312b' },
  accountRow: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 16, padding: 15, borderBottomWidth: 1, borderBottomColor: '#eee3d9', gap: 11 },
  accountIcon: { fontSize: 18 },
  accountRowText: { flex: 1, fontSize: 12, fontWeight: '800', color: '#50352e' },
  arrow: { fontSize: 21, color: '#a3454c' },
  logout: { margin: 16, padding: 14, borderRadius: 13, alignItems: 'center', backgroundColor: '#f5dce0' },
  logoutText: { fontSize: 11, fontWeight: '900', color: '#9d3442' },
  footer: { alignItems: 'center', paddingTop: 22, paddingBottom: 12 },
  footerLogo: { fontSize: 12, fontWeight: '900', letterSpacing: 1.5, color: '#9c3b43' },
  footerText: { fontSize: 9, color: '#a58f83', marginTop: 4 },
  tabBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', paddingTop: 9, paddingBottom: 9, paddingHorizontal: 5, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#eee4da' },
  tabItem: { flex: 1, minHeight: 43, alignItems: 'center', justifyContent: 'center', gap: 2 },
  tabIcon: { fontSize: 18, color: '#a28e82' },
  tabIconActive: { color: '#9c3b43' },
  tabLabel: { fontSize: 9, color: '#a28e82', fontWeight: '700' },
  tabLabelActive: { color: '#9c3b43', fontWeight: '900' },
  activeDot: { position: 'absolute', top: -9, width: 18, height: 2, borderRadius: 2, backgroundColor: '#9c3b43' },
});
