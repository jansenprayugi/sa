import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { ScreenProps } from '../types/navigation';
import { rupiah } from '../utils/currency';

const qr = Array.from({ length: 25 }, (_, row) =>
  Array.from({ length: 25 }, (_, column) => {
    const finderPositions = [[0, 0], [0, 18], [18, 0]];

    for (const [top, left] of finderPositions) {
      const y = row - top;
      const x = column - left;

      if (y >= 0 && y < 7 && x >= 0 && x < 7) {
        return (
          y === 0 ||
          y === 6 ||
          x === 0 ||
          x === 6 ||
          (y >= 2 && y <= 4 && x >= 2 && x <= 4)
        );
      }
    }

    return ((row * 13 + column * 7 + row * column) % 11) < 5;
  })
);

type Props = ScreenProps<'Payment'> & {
  amount: number;
  busy: boolean;
  onConfirm: () => void;
  onLater: () => void;
};

export default function PaymentScreen({
  route,
  amount,
  busy,
  onConfirm,
  onLater,
}: Props) {
  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Pembayaran</Text>
      <Text style={styles.muted}>Pesanan {route.params.orderId}</Text>

      <View style={styles.card}>
        <Text style={styles.qris}>QRIS</Text>
        <Text style={styles.amount}>{rupiah(amount)}</Text>
        <Text style={styles.muted}>
          Tampilan QRIS simulasi untuk kebutuhan demonstrasi.
        </Text>

        <View style={styles.qrBox}>
          {qr.map((row, rowIndex) => (
            <View key={rowIndex} style={styles.qrRow}>
              {row.map((dark, columnIndex) => (
                <View
                  key={columnIndex}
                  style={[styles.qrCell, dark ? styles.dark : styles.light]}
                />
              ))}
            </View>
          ))}
        </View>

        <Text style={styles.warning}>
          QRIS DEMO • TIDAK DAPAT DIGUNAKAN UNTUK PEMBAYARAN
        </Text>
        <Text style={styles.muted}>
          Ini hanya tampilan simulasi. Tidak ada transaksi atau pemotongan
          saldo sungguhan.
        </Text>

        <Pressable
          style={styles.primary}
          onPress={onConfirm}
          disabled={busy}
        >
          {busy ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.white}>Saya Sudah Bayar</Text>
          )}
        </Pressable>

        <Pressable style={styles.secondary} onPress={onLater}>
          <Text style={styles.darkText}>Bayar Nanti</Text>
        </Pressable>
      </View>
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
  title: {
    fontSize: 23,
    fontWeight: '900',
    color: '#111',
  },
  muted: {
    fontSize: 12,
    color: '#555',
    marginTop: 6,
    lineHeight: 18,
  },
  card: {
    marginTop: 16,
    padding: 18,
    alignItems: 'center',
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#111',
    borderRadius: 16,
  },
  qris: {
    fontSize: 23,
    fontWeight: '900',
    color: '#111',
    letterSpacing: 2,
  },
  amount: {
    fontSize: 25,
    fontWeight: '900',
    color: '#db2777',
    marginTop: 8,
  },
  qrBox: {
    width: 224,
    height: 224,
    padding: 8,
    backgroundColor: '#fff',
    marginTop: 18,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  qrRow: {
    flex: 1,
    flexDirection: 'row',
  },
  qrCell: {
    flex: 1,
  },
  dark: {
    backgroundColor: '#111',
  },
  light: {
    backgroundColor: '#fff',
  },
  warning: {
    fontSize: 9,
    fontWeight: '900',
    color: '#b91c1c',
    textAlign: 'center',
    marginTop: 7,
  },
  primary: {
    width: '100%',
    padding: 14,
    backgroundColor: '#f472b6',
    borderWidth: 2,
    borderColor: '#111',
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 14,
  },
  white: {
    fontWeight: '900',
    color: '#fff',
  },
  secondary: {
    width: '100%',
    padding: 12,
    backgroundColor: '#fde047',
    borderWidth: 2,
    borderColor: '#111',
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  darkText: {
    fontWeight: '900',
    color: '#111',
  },
});
