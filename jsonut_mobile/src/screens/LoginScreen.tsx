import React, { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import type { ScreenProps } from '../types/navigation';
import { SafeAreaView } from 'react-native-safe-area-context';

type AuthData = {
  name: string;
  email: string;
  password: string;
  register: boolean;
};

type Props = ScreenProps<'Login'> & {
  onAuth: (data: AuthData) => void;
  busy: boolean;
};

export default function LoginScreen({ onAuth, busy }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [register, setRegister] = useState(false);

  const submit = () => {
    if (!email.trim() || !password.trim() || (register && !name.trim())) {
      Alert.alert('Periksa data', 'Lengkapi semua kolom terlebih dahulu.');
      return;
    }

    onAuth({ name, email, password, register });
  };

  return (
    <SafeAreaView style={styles.page} edges={['top', 'bottom']}>
      <Text style={styles.logo}>🍩 JSONut</Text>

      <View style={styles.card}>
        <Text style={styles.title}>
          {register ? 'Daftar pelanggan' : 'Selamat datang!'}
        </Text>
        <Text style={styles.muted}>Donat favoritmu, tinggal pesan.</Text>

        {register && (
          <TextInput
            style={styles.input}
            placeholder="Nama lengkap"
            value={name}
            onChangeText={setName}
          />
        )}

        <TextInput
          style={styles.input}
          placeholder="Email"
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
        />

        <TextInput
          style={styles.input}
          placeholder="Password"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <Pressable style={styles.primary} onPress={submit} disabled={busy}>
          {busy ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.white}>
              {register ? 'Daftar' : 'Masuk'}
            </Text>
          )}
        </Pressable>

        <Pressable onPress={() => setRegister(!register)}>
          <Text style={styles.link}>
            {register ? 'Sudah punya akun? Masuk' : 'Belum punya akun? Daftar'}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: '#f8f1e8',
    justifyContent: 'center',
    padding: 22,
  },
  logo: {
    fontSize: 32,
    fontWeight: '900',
    color: '#71343b',
    textAlign: 'center',
    marginBottom: 25,
  },
  card: {
    padding: 22,
    borderWidth: 1,
    borderColor: '#e7d9cd',
    borderRadius: 20,
    backgroundColor: '#fffdf9',
  },
  title: {
    fontSize: 23,
    fontWeight: '900',
    color: '#3c2925',
  },
  muted: {
    fontSize: 12,
    color: '#8d776d',
    marginTop: 5,
  },
  input: {
    borderWidth: 1,
    borderColor: '#e7d9cd',
    borderRadius: 11,
    padding: 13,
    marginTop: 14,
    backgroundColor: '#fff',
  },
  primary: {
    padding: 14,
    backgroundColor: '#71343b',
    borderWidth: 0,
    borderColor: '#71343b',
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 14,
  },
  white: {
    fontWeight: '900',
    color: '#fff',
  },
  link: {
    color: '#984650',
    fontWeight: '900',
    marginTop: 14,
  },
});
