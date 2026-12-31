import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { ScreenProps } from '../types/navigation';
import type { CartLine } from '../types/product';
import CartItem from '../components/CartItem';
import { rupiah } from '../utils/currency';

type Props = ScreenProps<'Cart'> & {
  cart: CartLine[];
  total: number;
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
  cart, total, address, recipientName, recipientPhone, busy, orderType,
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
                <TextInput value={recipientName} onChangeText={onRecipientNameChange} placeholder="Nama lengkap penerima" placeholderTextColor="#a58f83" style={styles.input} />
                <Text style={styles.fieldLabel}>Nomor WhatsApp</Text>
                <TextInput value={recipientPhone} onChangeText={onRecipientPhoneChange} placeholder="Contoh: 081234567890" placeholderTextColor="#a58f83" keyboardType="phone-pad" style={styles.input} />
                <Text style={styles.fieldLabel}>Alamat lengkap</Text>
                <TextInput value={address} onChangeText={onAddressChange} placeholder="Nama jalan, nomor rumah, kecamatan, kota, dan patokan" placeholderTextColor="#a58f83" multiline textAlignVertical="top" style={[styles.input, styles.addressInput]} />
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

          <Text style={styles.section}>Ringkasan pesanan</Text>
          <View style={styles.summary}>
            <View style={styles.line}><Text style={styles.summaryLabel}>Subtotal</Text><Text style={styles.summaryValue}>{rupiah(total)}</Text></View>
            <View style={[styles.line, styles.grand]}><Text style={styles.totalLabel}>Total</Text><Text style={styles.price}>{rupiah(total)}</Text></View>
          </View>
          <Pressable style={[styles.primary, busy && styles.disabled]} onPress={onCheckout} disabled={busy}>
            <Text style={styles.primaryText}>{busy ? 'Memproses...' : 'Lanjut ke pembayaran'}</Text>
          </Pressable>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#f8f1e8' },
  content: { padding: 18, paddingBottom: 35 },
  eyebrow: { fontSize: 9, fontWeight: '900', letterSpacing: 1.5, color: '#a34c55' },
  title: { fontSize: 27, fontWeight: '900', color: '#3c2925', marginTop: 5, marginBottom: 13 },
  items: { gap: 10 },
  empty: { alignItems: 'center', padding: 38, backgroundColor: '#fffdf9', borderRadius: 18, marginTop: 10 },
  emptyTitle: { fontSize: 15, fontWeight: '900', color: '#49332e' },
  muted: { fontSize: 10, lineHeight: 16, color: '#8d776d', marginTop: 5 },
  section: { fontSize: 14, fontWeight: '900', color: '#49332e', marginTop: 22, marginBottom: 9 },
  options: { flexDirection: 'row', gap: 9 },
  option: { flex: 1, minWidth: 0, padding: 13, backgroundColor: '#fffdf9', borderWidth: 1, borderColor: '#e7d9cd', borderRadius: 14 },
  selected: { backgroundColor: '#f1e3df', borderColor: '#984650' },
  optionTitle: { fontWeight: '900', fontSize: 12, color: '#49332e' },
  formCard: { padding: 14, backgroundColor: '#fffdf9', borderRadius: 15, borderWidth: 1, borderColor: '#e7d9cd' },
  fieldLabel: { fontSize: 10, fontWeight: '900', color: '#59443b', marginTop: 8, marginBottom: 6 },
  input: { minHeight: 43, paddingHorizontal: 12, paddingVertical: 10, borderWidth: 1, borderColor: '#e7d9cd', borderRadius: 10, color: '#49332e', backgroundColor: '#fff', fontSize: 12 },
  addressInput: { minHeight: 86 },
  secondary: { padding: 13, backgroundColor: '#eee0d2', borderRadius: 12, alignItems: 'center', marginTop: 11 },
  secondaryText: { fontWeight: '900', fontSize: 11, color: '#71343b' },
  helper: { fontSize: 9, lineHeight: 14, color: '#8d776d', marginTop: 8 },
  pickup: { padding: 14, marginTop: 4, borderRadius: 13, backgroundColor: '#eee0d2' },
  summary: { padding: 15, marginTop: 2, borderRadius: 15, backgroundColor: '#fffdf9', gap: 13 },
  line: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  summaryLabel: { fontSize: 11, color: '#8d776d' },
  summaryValue: { fontSize: 11, fontWeight: '800', color: '#49332e' },
  grand: { borderTopWidth: 1, borderColor: '#eee2d7', paddingTop: 13 },
  totalLabel: { fontSize: 13, fontWeight: '900', color: '#49332e' },
  price: { fontSize: 17, fontWeight: '900', color: '#984650' },
  primary: { padding: 15, backgroundColor: '#71343b', borderRadius: 13, alignItems: 'center', marginTop: 17 },
  primaryText: { fontSize: 12, fontWeight: '900', color: '#fff8ef' },
  disabled: { opacity: 0.55 },
});
