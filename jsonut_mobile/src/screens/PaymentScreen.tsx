import React from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { ScreenProps } from '../types/navigation';
import { rupiah } from '../utils/currency';

type Props = ScreenProps<'Payment'> & {
  amount: number;
  busy: boolean;
  onConfirm: () => void;
  onLater: () => void;
  onCamera: () => void;
};

export default function PaymentScreen({ route, amount, busy, onConfirm, onLater, onCamera }: Props) {
  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      <View style={styles.heading}>
        <Text style={styles.eyebrow}>JSONUT CHECKOUT</Text>
        <Text style={styles.title}>Selesaikan pesananmu</Text>
        <Text style={styles.muted}>Periksa kembali rincian pesanan dan total pembayaran.</Text>
      </View>
      <View style={styles.card}>
        <View style={styles.brand}><Text style={styles.brandIcon}>J</Text><Text style={styles.brandName}>JSONUT</Text></View>
        <Text style={styles.label}>TOTAL PEMBAYARAN</Text>
        <Text style={styles.amount}>{rupiah(amount)}</Text>
        <View style={styles.separator} />
        <View style={styles.detailRow}><Text style={styles.detailLabel}>Nomor pesanan</Text><Text style={styles.detailValue}>#{route.params.orderId}</Text></View>
        <View style={styles.detailRow}><Text style={styles.detailLabel}>Metode</Text><Text style={styles.detailValue}>Pembayaran</Text></View>
        <View style={styles.note}><Text style={styles.noteTitle}>Konfirmasi pembayaran</Text><Text style={styles.noteText}>Pastikan rincian pesanan sudah sesuai sebelum melanjutkan. Setelah dikonfirmasi, pesanan akan diteruskan untuk diproses.</Text></View>
        <Pressable style={styles.cameraButton} onPress={onCamera}><Text style={styles.cameraButtonText}>Buka Kamera</Text></Pressable>
        <Pressable style={[styles.primary, busy && styles.disabled]} onPress={onConfirm} disabled={busy}>
          {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryText}>Konfirmasi Pembayaran</Text>}
        </Pressable>
        <Pressable style={styles.secondary} onPress={onLater}><Text style={styles.secondaryText}>Lakukan nanti</Text></Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#fff7fb' },
  content: { padding: 17, paddingBottom: 30 },
  heading: { marginBottom: 17 },
  eyebrow: { fontSize: 9, fontWeight: '900', letterSpacing: 1.5, color: '#c64f8c' },
  title: { fontSize: 24, fontWeight: '900', color: '#4c3041', marginTop: 6 },
  muted: { fontSize: 11, lineHeight: 18, color: '#987b8c', marginTop: 5 },
  card: { padding: 19, borderRadius: 20, backgroundColor: '#fff', borderWidth: 1, borderColor: '#f1d6e4' },
  brand: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, marginBottom: 22 },
  brandIcon: { width: 30, height: 30, lineHeight: 30, textAlign: 'center', borderRadius: 9, overflow: 'hidden', backgroundColor: '#f8dce9', color: '#da5391', fontSize: 18, fontWeight: '900' },
  brandName: { fontSize: 15, fontWeight: '900', letterSpacing: 1.5, color: '#da5391' },
  label: { fontSize: 9, fontWeight: '900', letterSpacing: 1.3, textAlign: 'center', color: '#a78a9b' },
  amount: { fontSize: 29, fontWeight: '900', textAlign: 'center', color: '#da5391', marginTop: 7 },
  separator: { height: 1, backgroundColor: '#eee5dc', marginVertical: 19 },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 13 },
  detailLabel: { fontSize: 11, color: '#987b8c' },
  detailValue: { fontSize: 11, fontWeight: '900', color: '#58384b' },
  note: { padding: 13, borderRadius: 13, backgroundColor: '#f8e2ed', marginTop: 7 },
  noteTitle: { fontSize: 11, fontWeight: '900', color: '#65465a' },
  noteText: { fontSize: 10, lineHeight: 16, color: '#92778a', marginTop: 5 },
  cameraButton: { padding: 13, borderRadius: 13, alignItems: 'center', backgroundColor: '#f9dfeb', marginTop: 17, borderWidth: 1, borderColor: '#f1d6e4' },
  cameraButtonText: { fontSize: 11, fontWeight: '900', color: '#da5391' },
  primary: { padding: 15, borderRadius: 13, alignItems: 'center', backgroundColor: '#da5391', marginTop: 10 },
  primaryText: { fontSize: 11, fontWeight: '900', color: '#fffafd' },
  disabled: { opacity: 0.6 },
  secondary: { padding: 13, alignItems: 'center', marginTop: 5 },
  secondaryText: { fontSize: 10, fontWeight: '800', color: '#987b8c' },
});
