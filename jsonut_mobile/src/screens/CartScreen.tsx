import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { ScreenProps } from '../types/navigation';
import type { CartLine } from '../types/product';
import type { Coupon } from '../types/coupon';
import CartItem from '../components/CartItem';
import { rupiah } from '../utils/currency';

type Props = ScreenProps<'Cart'> & {
  cart: CartLine[];
  total: number;
  discount: number;
  coupons: Coupon[];
  selectedCouponCode: string | null;
  onSelectCoupon: (code: string | null) => void;
  address: string;
  recipientName: string;
  recipientPhone: string;
  busy: boolean;
  orderType: 'delivery' | 'pickup';
  onOrderType: (value: 'delivery' | 'pickup') => void;
  onAddressChange: (value: string) => void;
  onRecipientNameChange: (value: string) => void;
  onRecipientPhoneChange: (value: string) => void;
  onQty: (id: number, delta: number) => void;
  onLocation: () => void;
  onCheckout: () => void;
};

export default function CartScreen({
  cart, total, discount, coupons, selectedCouponCode, onSelectCoupon, address, recipientName, recipientPhone, busy, orderType,
  onOrderType, onAddressChange, onRecipientNameChange, onRecipientPhoneChange,
  onQty, onLocation, onCheckout,
}: Props) {
  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.eyebrow}>PESANANMU</Text>
      <Text style={styles.title}>Keranjang</Text>
      {!cart.length ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>Keranjang masih kosong</Text>
          <Text style={styles.muted}>Pilih donat dari menu untuk mulai memesan.</Text>
        </View>
      ) : (
        <>
          <View style={styles.items}>
            {cart.map((line) => (
              <CartItem key={line.product.id} line={line} onChange={(delta) => onQty(line.product.id, delta)} />
            ))}
          </View>

          <Text style={styles.section}>Cara menerima pesanan</Text>
          <View style={styles.options}>
            <Pressable onPress={() => onOrderType('delivery')} style={[styles.option, orderType === 'delivery' && styles.selected]}>
              <Text style={styles.optionTitle}>Diantar</Text>
              <Text style={styles.muted}>Pesanan dikirim ke alamatmu</Text>
            </Pressable>
            <Pressable onPress={() => onOrderType('pickup')} style={[styles.option, orderType === 'pickup' && styles.selected]}>
              <Text style={styles.optionTitle}>Ambil sendiri</Text>
              <Text style={styles.muted}>Ambil di toko JSONut</Text>
            </Pressable>
          </View>

          {orderType === 'delivery' ? (
            <>
              <Text style={styles.section}>Informasi penerima</Text>
              <View style={styles.formCard}>
                <Text style={styles.fieldLabel}>Nama penerima</Text>
                <TextInput value={recipientName} onChangeText={onRecipientNameChange} placeholder="Nama lengkap penerima" placeholderTextColor="#ad8da0" style={styles.input} />
                <Text style={styles.fieldLabel}>Nomor WhatsApp</Text>
                <TextInput value={recipientPhone} onChangeText={onRecipientPhoneChange} placeholder="Contoh: 081234567890" placeholderTextColor="#ad8da0" keyboardType="phone-pad" style={styles.input} />
                <Text style={styles.fieldLabel}>Alamat lengkap</Text>
                <TextInput value={address} onChangeText={onAddressChange} placeholder="Nama jalan, nomor rumah, kecamatan, kota, dan patokan" placeholderTextColor="#ad8da0" multiline textAlignVertical="top" style={[styles.input, styles.addressInput]} />
                <Pressable style={[styles.secondary, busy && styles.disabled]} onPress={onLocation} disabled={busy}>
                  <Text style={styles.secondaryText}>{busy ? 'Mengambil lokasi...' : 'Gunakan lokasi saat ini'}</Text>
                </Pressable>
                <Text style={styles.helper}>Periksa kembali alamat. Kamu juga bisa mengubahnya secara manual.</Text>
              </View>
            </>
          ) : (
            <View style={styles.pickup}>
              <Text style={styles.optionTitle}>Pengambilan di Toko JSONut</Text>
              <Text style={styles.muted}>Pesanan dapat diambil setelah admin mengonfirmasi siap diambil.</Text>
            </View>
          )}

          <Text style={styles.section}>Kupon diskon</Text>
          {coupons.filter((coupon) => !coupon.is_used && !coupon.is_exhausted).length ? (
            <View style={styles.couponList}>
              <Pressable onPress={() => onSelectCoupon(null)} style={[styles.couponOption, !selectedCouponCode && styles.couponSelected]}>
                <View><Text style={styles.couponTitle}>Tanpa kupon</Text><Text style={styles.couponHint}>Bayar dengan harga normal</Text></View>
                <Text style={styles.couponCheck}>{!selectedCouponCode ? '✓' : ''}</Text>
              </Pressable>
              {coupons.filter((coupon) => !coupon.is_used && !coupon.is_exhausted).map((coupon) => (
                <Pressable key={coupon.id} onPress={() => onSelectCoupon(coupon.code)} style={[styles.couponOption, selectedCouponCode === coupon.code && styles.couponSelected, total < Number(coupon.minimum_order || 0) && styles.couponUnavailable]} disabled={total < Number(coupon.minimum_order || 0)}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.couponTitle}>{coupon.title}</Text>
                    <Text style={styles.couponHint}>{coupon.code} · {coupon.discount_type === 'percentage' ? coupon.discount_value + '%' : rupiah(coupon.discount_value)} · Min. {rupiah(coupon.minimum_order)}{total < Number(coupon.minimum_order || 0) ? ' · Belum memenuhi minimum' : ''}</Text>
                  </View>
                  <Text style={styles.couponCheck}>{selectedCouponCode === coupon.code ? '✓' : ''}</Text>
                </Pressable>
              ))}
            </View>
          ) : (
            <View style={styles.couponEmpty}><Text style={styles.couponHint}>Belum ada kupon yang tersedia. Cek kembali setelah mendapatkan reward.</Text></View>
          )}

          <Text style={styles.section}>Ringkasan pesanan</Text>
          <View style={styles.summary}>
            <View style={styles.line}><Text style={styles.summaryLabel}>Subtotal</Text><Text style={styles.summaryValue}>{rupiah(total)}</Text></View>
            {discount > 0 && <View style={styles.line}><Text style={styles.summaryLabel}>Diskon kupon</Text><Text style={styles.discountValue}>- {rupiah(discount)}</Text></View>}
            <View style={[styles.line, styles.grand]}><Text style={styles.totalLabel}>Total</Text><Text style={styles.price}>{rupiah(Math.max(0, total - discount))}</Text></View>
          </View>
          <Pressable style={[styles.primary, (busy || (!!selectedCouponCode && discount <= 0)) && styles.disabled]} onPress={onCheckout} disabled={busy || (!!selectedCouponCode && discount <= 0)}>
            <Text style={styles.primaryText}>{busy ? 'Memproses...' : !!selectedCouponCode && discount <= 0 ? 'Minimum belanja belum terpenuhi' : 'Lanjut ke pembayaran'}</Text>
          </Pressable>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#fff7fb' },
  content: { padding: 18, paddingBottom: 35 },
  eyebrow: { fontSize: 9, fontWeight: '900', letterSpacing: 1.5, color: '#c64f8c' },
  title: { fontSize: 27, fontWeight: '900', color: '#4c3041', marginTop: 5, marginBottom: 13 },
  items: { gap: 10 },
  empty: { alignItems: 'center', padding: 38, backgroundColor: '#fffafd', borderRadius: 18, marginTop: 10 },
  emptyTitle: { fontSize: 15, fontWeight: '900', color: '#58384b' },
  muted: { fontSize: 10, lineHeight: 16, color: '#987b8c', marginTop: 5 },
  section: { fontSize: 14, fontWeight: '900', color: '#58384b', marginTop: 22, marginBottom: 9 },
  options: { flexDirection: 'row', gap: 9 },
  option: { flex: 1, minWidth: 0, padding: 13, backgroundColor: '#fffafd', borderWidth: 1, borderColor: '#f1d6e4', borderRadius: 14 },
  selected: { backgroundColor: '#f9dfeb', borderColor: '#c64f8c' },
  optionTitle: { fontWeight: '900', fontSize: 12, color: '#58384b' },
  formCard: { padding: 14, backgroundColor: '#fffafd', borderRadius: 15, borderWidth: 1, borderColor: '#f1d6e4' },
  fieldLabel: { fontSize: 10, fontWeight: '900', color: '#65465a', marginTop: 8, marginBottom: 6 },
  input: { minHeight: 43, paddingHorizontal: 12, paddingVertical: 10, borderWidth: 1, borderColor: '#f1d6e4', borderRadius: 10, color: '#58384b', backgroundColor: '#fff', fontSize: 12 },
  addressInput: { minHeight: 86 },
  secondary: { padding: 13, backgroundColor: '#f8e2ed', borderRadius: 12, alignItems: 'center', marginTop: 11 },
  secondaryText: { fontWeight: '900', fontSize: 11, color: '#da5391' },
  helper: { fontSize: 9, lineHeight: 14, color: '#987b8c', marginTop: 8 },
  pickup: { padding: 14, marginTop: 4, borderRadius: 13, backgroundColor: '#f8e2ed' },
  couponList: { gap: 8 },
  couponOption: { padding: 13, borderRadius: 12, borderWidth: 1, borderColor: '#f1d6e4', backgroundColor: '#fffafd', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  couponUnavailable: { opacity: 0.45 },
  couponSelected: { borderColor: '#c64f8c', backgroundColor: '#fce8f1' },
  couponTitle: { fontSize: 11, fontWeight: '900', color: '#58384b' },
  couponHint: { fontSize: 9, lineHeight: 14, color: '#987b8c', marginTop: 4 },
  couponCheck: { color: '#c64f8c', fontSize: 16, fontWeight: '900' },
  couponEmpty: { padding: 13, borderRadius: 12, backgroundColor: '#fffafd', borderWidth: 1, borderColor: '#f1d6e4' },
  discountValue: { fontSize: 11, fontWeight: '900', color: '#c64f8c' },
  summary: { padding: 15, marginTop: 2, borderRadius: 15, backgroundColor: '#fffafd', gap: 13 },
  line: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  summaryLabel: { fontSize: 11, color: '#987b8c' },
  summaryValue: { fontSize: 11, fontWeight: '800', color: '#58384b' },
  grand: { borderTopWidth: 1, borderColor: '#eee2d7', paddingTop: 13 },
  totalLabel: { fontSize: 13, fontWeight: '900', color: '#58384b' },
  price: { fontSize: 17, fontWeight: '900', color: '#c64f8c' },
  primary: { padding: 15, backgroundColor: '#da5391', borderRadius: 13, alignItems: 'center', marginTop: 17 },
  primaryText: { fontSize: 12, fontWeight: '900', color: '#fffafd' },
  disabled: { opacity: 0.55 },
});
