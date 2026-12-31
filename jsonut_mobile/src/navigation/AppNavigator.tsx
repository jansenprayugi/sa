import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, View } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import * as SecureStore from 'expo-secure-store';
import apiClient from '../api/client';
import type { CartLine, Product } from '../types/product';
import type { Order } from '../types/order';
import type { Coupon } from '../types/coupon';
import type { RootStackParamList } from '../types/navigation';
import CartScreen from '../screens/CartScreen';
import DetailScreen from '../screens/DetailScreen';
import HomeScreen from '../screens/HomeScreen';
import LoginScreen from '../screens/LoginScreen';
import OrdersScreen from '../screens/OrdersScreen';
import PaymentScreen from '../screens/PaymentScreen';
import CameraScreen from '../screens/CameraScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export default function AppNavigator() {
  const [token, setToken] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);
  const [busy, setBusy] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [selectedCouponCode, setSelectedCouponCode] = useState<string | null>(null);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [address, setAddress] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [recipientPhone, setRecipientPhone] = useState('');
  const [coords, setCoords] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [paymentOrderId, setPaymentOrderId] = useState<string | null>(null);
  const [orderType, setOrderType] = useState<'delivery' | 'pickup'>('delivery');

  const total = cart.reduce(
    (sum, line) => sum + Number(line.product.price) * line.quantity,
    0
  );
  const selectedCoupon = coupons.find(c => c.code === selectedCouponCode && !c.is_used);
  const selectedDiscount = (() => {
    if (!selectedCoupon || total < Number(selectedCoupon.minimum_order || 0)) return 0;
    const raw = selectedCoupon.discount_type === 'percentage'
      ? total * Number(selectedCoupon.discount_value) / 100
      : Number(selectedCoupon.discount_value);
    return Math.min(total, Math.round(selectedCoupon.max_discount == null ? raw : Math.min(raw, Number(selectedCoupon.max_discount))));
  })();

  useEffect(() => {
    const interceptorId = apiClient.interceptors.response.use(
      (response) => response,
      async (error) => {
        if (error.response?.status === 401) {
          await SecureStore.deleteItemAsync('jsonut_token');
          setToken(null);
          setCart([]);
          setPaymentOrderId(null);
        }
        return Promise.reject(error);
      }
    );
    return () => apiClient.interceptors.response.eject(interceptorId);
  }, []);

  useEffect(() => {
    SecureStore.getItemAsync('jsonut_token')
      .then(async (storedToken) => {
        if (!storedToken) return;
        try {
          const payload = storedToken.split('.')[1];
          const normalized = payload.replace(/-/g, '+').replace(/_/g, '/');
          const padded = normalized + '='.repeat((4 - normalized.length % 4) % 4);
          const claims = JSON.parse(atob(padded));
          if (claims.exp && Number(claims.exp) * 1000 <= Date.now()) {
            await SecureStore.deleteItemAsync('jsonut_token');
            setToken(null);
            return;
          }
        } catch {
          await SecureStore.deleteItemAsync('jsonut_token');
          setToken(null);
          return;
        }
        setToken(storedToken);
      })
      .finally(() => setChecking(false));
  }, []);

  useEffect(() => {
    if (token) {
      loadProducts();
      loadOrders();
      loadCoupons();
    }
  }, [token]);

  async function notify(title: string, body: string) {
    try {
      await Notifications.setNotificationChannelAsync('orders', {
        name: 'Pembaruan Pesanan',
        importance: Notifications.AndroidImportance.DEFAULT,
        sound: 'default',
      });

      let permission = await Notifications.getPermissionsAsync();
      if (!permission.granted && permission.canAskAgain) {
        permission = await Notifications.requestPermissionsAsync();
      }

      if (permission.granted) {
        await Notifications.scheduleNotificationAsync({
          content: { title, body, sound: 'default' },
          trigger: null,
        });
      }
    } catch {
      // Kegagalan notifikasi tidak menghentikan proses utama aplikasi.
    }
  }

  async function auth(data: {
    name: string;
    email: string;
    password: string;
    register: boolean;
  }) {
    setBusy(true);

    try {
      const endpoint = data.register
        ? '/api/users'
        : '/api/users/customer-login';

      const payload = data.register
        ? {
            full_name: data.name,
            email: data.email,
            password: data.password,
          }
        : {
            email: data.email,
            password: data.password,
          };

      let response = await apiClient.post(endpoint, payload);
      let accessToken = response.data?.data?.token;

      if (data.register && !accessToken) {
        response = await apiClient.post('/api/users/customer-login', {
          email: data.email,
          password: data.password,
        });

        accessToken = response.data?.data?.token;
      }

      if (!accessToken) {
        throw new Error(response.data?.message || 'Token tidak ditemukan');
      }

      await SecureStore.setItemAsync('jsonut_token', accessToken);
      setToken(accessToken);
    } catch (error: any) {
      Alert.alert(
        'Gagal masuk',
        error.response?.data?.message || error.message
      );
    } finally {
      setBusy(false);
    }
  }

  async function loadProducts() {
    try {
      const response = await apiClient.get('/api/products');
      setProducts(response.data?.data || []);
    } catch (error: any) {
      if (error.response?.status === 401) {
        await SecureStore.deleteItemAsync('jsonut_token');
        setToken(null);
        setCart([]);
        return;
      }
      Alert.alert(
        'Katalog',
        error.response?.data?.message || 'Gagal memuat produk'
      );
    }
  }

  async function loadOrders() {
    try {
      const response = await apiClient.get('/api/orders/my');
      setOrders(response.data?.data || []);
    } catch (error: any) {
      if (error.response?.status === 401) {
        await SecureStore.deleteItemAsync('jsonut_token');
        setToken(null);
        setCart([]);
        return;
      }
      Alert.alert(
        'Pesanan',
        error.response?.data?.message || 'Gagal memuat pesanan'
      );
    }
  }

  async function loadCoupons() {
    try {
      const response = await apiClient.get('/api/coupons/my');
      setCoupons(response.data?.data || []);
    } catch (error: any) {
      if (error.response?.status !== 401) Alert.alert('Kupon', error.response?.data?.message || 'Gagal memuat kupon.');
    }
  }

  async function logout() {
    try {
      await apiClient.post('/api/users/logout');
    } catch {
      // Token lokal tetap dihapus jika server tidak dapat dihubungi.
    }

    await SecureStore.deleteItemAsync('jsonut_token');
    setToken(null);
    setCart([]);
    setPaymentOrderId(null);
    setSelectedCouponCode(null);
    setCoupons([]);
  }

  function add(product: Product) {
    setCart((currentCart) => {
      const existingLine = currentCart.find(
        (line) => line.product.id === product.id
      );

      if (existingLine) {
        return currentCart.map((line) =>
          line.product.id === product.id
            ? {
                ...line,
                quantity: Math.min(line.quantity + 1, product.stock),
              }
            : line
        );
      }

      return [...currentCart, { product, quantity: 1 }];
    });
  }

  function changeQty(id: number, delta: number) {
    setCart((currentCart) =>
      currentCart
        .map((line) =>
          line.product.id === id
            ? {
                ...line,
                quantity: Math.min(
                  line.product.stock,
                  line.quantity + delta
                ),
              }
            : line
        )
        .filter((line) => line.quantity > 0)
    );
  }

  async function getLocation() {
    setBusy(true);

    try {
      const permission = await Location.requestForegroundPermissionsAsync();

      if (!permission.granted) {
        throw new Error('Izin lokasi tidak diberikan');
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      setCoords({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      });

      const places = await Location.reverseGeocodeAsync(position.coords);
      const place = places[0];

      setAddress(
        place
          ? [
              place.name,
              place.street,
              place.district,
              place.city,
              place.region,
            ]
                .filter(Boolean)
                .join(', ')
          : String(position.coords.latitude) +
              ', ' +
              String(position.coords.longitude)
      );
    } catch (error: any) {
      Alert.alert('Lokasi', error.message);
    } finally {
      setBusy(false);
    }
  }

  async function checkout(navigation: any) {
    if (!cart.length || paymentOrderId) {
      return;
    }

    if (orderType === 'delivery' && (!recipientName.trim() || !/^\+?[0-9]{9,15}$/.test(recipientPhone.replace(/[\s-]/g, '')) || !address.trim())) {
      Alert.alert('Data pengantaran belum lengkap', 'Isi nama penerima, nomor WhatsApp yang valid, dan alamat lengkap sebelum melanjutkan.');
      return;
    }

    setBusy(true);

    try {
      const response = await apiClient.post('/api/orders', {
        items: cart.map((line) => ({
          product_id: line.product.id,
          quantity: line.quantity,
        })),
        order_type: orderType,
        pickup_location: orderType === 'pickup' ? 'Toko JSONut' : null,
        delivery_latitude: orderType === 'delivery' ? coords?.latitude ?? null : null,
        delivery_longitude: orderType === 'delivery' ? coords?.longitude ?? null : null,
        recipient_name: orderType === 'delivery' ? recipientName.trim() : null,
        recipient_phone: orderType === 'delivery' ? recipientPhone.trim() : null,
        delivery_address: orderType === 'delivery' ? address.trim() : null,
        coupon_code: selectedCouponCode,
      });

      const orderId = response.data?.data?.id;

      if (!orderId) {
        throw new Error(response.data?.message || 'Pesanan gagal dibuat');
      }

      setPaymentOrderId(String(orderId));
      navigation.navigate('Payment', { orderId: String(orderId) });
    } catch (error: any) {
      Alert.alert(
        'Checkout gagal',
        error.response?.data?.message || error.message
      );
    } finally {
      setBusy(false);
    }
  }

  async function confirmPayment(navigation: any) {
    if (!paymentOrderId) {
      return;
    }

    setBusy(true);

    try {
      await apiClient.patch(
        '/api/orders/' + encodeURIComponent(paymentOrderId) + '/pay',
        {}
      );

      setCart([]);
      setPaymentOrderId(null);
      setSelectedCouponCode(null);
      await loadOrders();
      await loadCoupons();

      await notify(
        'Pembayaran berhasil',
        'Pesanan ' +
          paymentOrderId +
          ' telah dikonfirmasi dan siap diproses.'
      );

      navigation.replace('Orders');
      Alert.alert('Berhasil', 'Pembayaran berhasil dikonfirmasi.');
    } catch (error: any) {
      Alert.alert(
        'Pembayaran gagal',
        error.response?.data?.message || error.message
      );
    } finally {
      setBusy(false);
    }
  }

  function cancelOrder(id: string) {
    Alert.alert('Batalkan pesanan', 'Ajukan pembatalan pesanan ' + id + '?', [
      { text: 'Kembali', style: 'cancel' },
      {
        text: 'Ajukan',
        onPress: async () => {
          try {
            await apiClient.patch(
              '/api/orders/' + encodeURIComponent(id) + '/cancel',
              {}
            );

            await loadOrders();
            await notify(
              'Pembatalan diajukan',
              'Admin akan meninjau pesanan ' + id + '.'
            );
          } catch (error: any) {
            Alert.alert(
              'Gagal',
              error.response?.data?.message || error.message
            );
          }
        },
      },
    ]);
  }

  if (checking) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#db2777" />
      </View>
    );
  }

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: '#fff7fb' },
        headerTintColor: '#c64f8c',
        headerTitleStyle: { fontWeight: '900', color: '#4c3041' },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: '#fff7fb' },
      }}
    >
      {!token ? (
        <Stack.Screen name="Login" options={{ headerShown: false }}>
          {(props) => (
            <LoginScreen {...props} onAuth={auth} busy={busy} />
          )}
        </Stack.Screen>
      ) : (
        <>
          <Stack.Screen name="Home" options={{ headerShown: false }}>
            {(props) => (
              <HomeScreen
                {...props}
                products={products}
                cartCount={cart.reduce(
                  (count, line) => count + line.quantity,
                  0
                )}
                orders={orders}
                coupons={coupons}
                onCouponsRefresh={loadCoupons}
                onRefresh={() => { loadProducts(); loadOrders(); }}
                onLogout={logout}
                onCart={() => props.navigation.navigate('Cart')}
                onCancel={cancelOrder}
              />
            )}
          </Stack.Screen>

          <Stack.Screen name="Camera" options={{ title: "Kamera", headerShown: false }}>
            {(props) => <CameraScreen {...props} />}
          </Stack.Screen>

          <Stack.Screen name="Detail" options={{ title: 'Detail Produk' }}>
            {(props) => <DetailScreen {...props} onAdd={add} />}
          </Stack.Screen>

          <Stack.Screen name="Cart" options={{ title: 'Keranjang' }}>
            {(props) => (
              <CartScreen
                {...props}
                cart={cart}
                total={total}
                discount={selectedDiscount}
                coupons={coupons}
                selectedCouponCode={selectedCouponCode}
                onSelectCoupon={setSelectedCouponCode}
                address={address}
                recipientName={recipientName}
                recipientPhone={recipientPhone}
                onAddressChange={(value) => { setAddress(value); setCoords(null); }}
                onRecipientNameChange={setRecipientName}
                onRecipientPhoneChange={setRecipientPhone}
                busy={busy}
                orderType={orderType}
                onOrderType={setOrderType}
                onQty={changeQty}
                onLocation={getLocation}
                onCheckout={() => checkout(props.navigation)}
              />
            )}
          </Stack.Screen>

          <Stack.Screen name="Payment" options={{ title: 'Pembayaran', headerBackVisible: false, gestureEnabled: false }}>
            {(props) => (
              <PaymentScreen
                {...props}
                amount={Math.max(0, total - selectedDiscount)}
                busy={busy}
                onConfirm={() => confirmPayment(props.navigation)}
                onCamera={() => props.navigation.navigate('Camera')}
              />
            )}
          </Stack.Screen>

          <Stack.Screen
            name="Orders"
            options={{ title: 'Riwayat Pesanan' }}
          >
            {(props) => (
              <OrdersScreen
                {...props}
                orders={orders}
                onRefresh={loadOrders}
                onCancel={cancelOrder}
              />
            )}
          </Stack.Screen>
        </>
      )}
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff7fb',
  },
});
