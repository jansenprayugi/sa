import React, { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import type { ScreenProps } from '../types/navigation';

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
    <View style={styles.page}>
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
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: '#fffbeb',
    justifyContent: 'center',
    padding: 22,
  },
  logo: {
    fontSize: 32,
    fontWeight: '900',
    color: '#db2777',
    textAlign: 'center',
    marginBottom: 25,
  },
  card: {
    padding: 22,
    borderWidth: 3,
    borderColor: '#111',
    borderRadius: 18,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 23,
    fontWeight: '900',
    color: '#111',
  },
  muted: {
    fontSize: 12,
    color: '#555',
    marginTop: 5,
  },
  input: {
    borderWidth: 2,
    borderColor: '#111',
    borderRadius: 9,
    padding: 13,
    marginTop: 14,
    backgroundColor: '#fff',
  },
  primary: {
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
  link: {
    color: '#9333ea',
    fontWeight: '900',
    marginTop: 14,
  },
});
