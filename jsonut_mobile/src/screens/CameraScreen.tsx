import React, { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import type { ScreenProps } from '../types/navigation';

export default function CameraScreen({ navigation }: ScreenProps<'Camera'>) {
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<'back' | 'front'>('back');
  if (!permission) return <View style={styles.center}><ActivityIndicator size="large" color="#762d39" /></View>;
  if (!permission.granted) return (
    <View style={styles.permissionPage}>
      <View style={styles.cameraMark}><Text style={styles.cameraMarkText}>KAMERA</Text></View>
      <Text style={styles.title}>Akses Kamera</Text>
      <Text style={styles.description}>Izinkan JSONut menggunakan kamera perangkat.</Text>
      <Pressable style={styles.primary} onPress={requestPermission}><Text style={styles.primaryText}>Izinkan Kamera</Text></Pressable>
      <Pressable style={styles.secondary} onPress={() => navigation.goBack()}><Text style={styles.secondaryText}>Kembali</Text></Pressable>
    </View>
  );
  return (
    <View style={styles.cameraPage}>
      <CameraView style={styles.camera} facing={facing} />
      <View style={styles.overlay}>
        <View style={styles.topBar}>
          <Pressable style={styles.roundButton} onPress={() => navigation.goBack()}><Text style={styles.roundButtonText}>‹</Text></Pressable>
          <Text style={styles.cameraTitle}>Kamera JSONut</Text>
          <View style={styles.roundButton}><Text style={styles.roundButtonText}> </Text></View>
        </View>
        <View style={styles.bottomBar}>
          <Text style={styles.hint}>Kamera siap digunakan</Text>
          <Pressable style={styles.flipButton} onPress={() => setFacing((current) => current === 'back' ? 'front' : 'back')}><Text style={styles.flipText}>↻  Balik Kamera</Text></Pressable>
        </View>
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fffaf4' },
  permissionPage: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 28, backgroundColor: '#fffaf4' },
  cameraMark: { width: 96, height: 70, borderRadius: 16, borderWidth: 2, borderColor: '#e5cbc8', backgroundColor: '#f7eee5', alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  cameraMarkText: { fontSize: 11, fontWeight: '900', letterSpacing: 1.5, color: '#762d39' },
  title: { fontSize: 23, fontWeight: '900', color: '#39251f' },
  description: { maxWidth: 290, textAlign: 'center', fontSize: 12, lineHeight: 19, color: '#8b756a', marginTop: 9, marginBottom: 22 },
  primary: { paddingHorizontal: 28, paddingVertical: 14, borderRadius: 14, backgroundColor: '#762d39' },
  primaryText: { fontSize: 12, fontWeight: '900', color: '#fff8ec' },
  secondary: { padding: 14, marginTop: 7 },
  secondaryText: { fontSize: 11, fontWeight: '800', color: '#8b756a' },
  cameraPage: { flex: 1, backgroundColor: '#000' },
  camera: { flex: 1 },
  overlay: { ...StyleSheet.absoluteFillObject, justifyContent: 'space-between', padding: 18 },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 },
  roundButton: { width: 42, height: 42, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.48)' },
  roundButtonText: { fontSize: 28, color: '#fff', lineHeight: 31 },
  cameraTitle: { fontSize: 15, fontWeight: '900', color: '#fff' },
  bottomBar: { alignItems: 'center', gap: 13, marginBottom: 15 },
  hint: { fontSize: 12, fontWeight: '800', color: '#fff', backgroundColor: 'rgba(0,0,0,0.45)', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 18 },
  flipButton: { paddingHorizontal: 21, paddingVertical: 13, borderRadius: 24, backgroundColor: '#fff' },
  flipText: { fontSize: 12, fontWeight: '900', color: '#762d39' },
});