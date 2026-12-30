import React,{useEffect,useState} from 'react';
import { ActivityIndicator, Alert, Platform, Pressable, Text, View } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import * as SecureStore from 'expo-secure-store';
import apiClient from '../api/client';
import type { Product,CartLine } from '../types/product';
import type { Order } from '../types/order';
import type { RootStackParamList } from '../types/navigation';
import LoginScreen from '../screens/LoginScreen';
import HomeScreen from '../screens/HomeScreen';
import DetailScreen from '../screens/DetailScreen';
import CartScreen from '../screens/CartScreen';
import PaymentScreen from '../screens/PaymentScreen';
import OrdersScreen from '../screens/OrdersScreen';

const Stack=createNativeStackNavigator<RootStackParamList>();
Notifications.setNotificationHandler({handleNotification:async()=>({shouldShowAlert:true,shouldPlaySound:true,shouldSetBadge:false,shouldShowBanner:true,shouldShowList:true})});

export default function AppNavigator(){
 const [token,setToken]=useState<string|null>(null),[checking,setChecking]=useState(true),[busy,setBusy]=useState(false);
 const [products,setProducts]=useState<Product[]>([]),[orders,setOrders]=useState<Order[]>([]),[cart,setCart]=useState<CartLine[]>([]);
 const [address,setAddress]=useState(''),[coords,setCoords]=useState<{latitude:number;longitude:number}|null>(null),[paymentOrderId,setPaymentOrderId]=useState<string|null>(null);
 const total=cart.reduce((sum,line)=>sum+Number(line.product.price)*line.quantity,0);
 useEffect(()=>{SecureStore.getItemAsync('jsonut_token').then(setToken).finally(()=>setChecking(false));Notifications.requestPermissionsAsync().catch(()=>{});},[]);
 useEffect(()=>{if(token){loadProducts();loadOrders();}},[token]);
 async function notify(title:string,body:string){try{const p=await Notifications.getPermissionsAsync();if(p.granted)await Notifications.scheduleNotificationAsync({content:{title,body,sound:true},trigger:null});}catch{}}
 async function auth(data:{name:string;email:string;password:string;register:boolean}){setBusy(true);try{const endpoint=data.register?'/api/users':'/api/users/customer-login';const payload=data.register?{full_name:data.name,email:data.email,password:data.password}:{email:data.email,password:data.password};let r=await apiClient.post(endpoint,payload);let t=r.data?.data?.token;if(data.register&&!t){r=await apiClient.post('/api/users/customer-login',{email:data.email,password:data.password});t=r.data?.data?.token;}if(!t)throw Error(r.data?.message||'Token tidak ditemukan');await SecureStore.setItemAsync('jsonut_token',t);setToken(t);}catch(e:any){Alert.alert('Gagal masuk',e.response?.data?.message||e.message);}finally{setBusy(false);}}
 async function loadProducts(){try{const r=await apiClient.get('/api/products');setProducts(r.data?.data||[]);}catch(e:any){Alert.alert('Katalog',e.response?.data?.message||'Gagal memuat produk');}}
 async function loadOrders(){try{const r=await apiClient.get('/api/orders/my');setOrders(r.data?.data||[]);}catch(e:any){Alert.alert('Pesanan',e.response?.data?.message||'Gagal memuat pesanan');}}
 async function logout(){try{await apiClient.post('/api/users/logout');}catch{}await SecureStore.deleteItemAsync('jsonut_token');setToken(null);setCart([]);setPaymentOrderId(null);}
 function add(product:Product){setCart(old=>{const current=old.find(line=>line.product.id===product.id);return current?old.map(line=>line.product.id===product.id?{...line,quantity:Math.min(line.quantity+1,product.stock)}:line):[...old,{product,quantity:1}];});}
 function changeQty(id:number,delta:number){setCart(old=>old.map(line=>line.product.id===id?{...line,quantity:Math.min(line.product.stock,line.quantity+delta)}:line).filter(line=>line.quantity>0));}
 async function getLocation(){setBusy(true);try{const permission=await Location.requestForegroundPermissionsAsync();if(!permission.granted)throw Error('Izin lokasi tidak diberikan');const position=await Location.getCurrentPositionAsync({accuracy:Location.Accuracy.Balanced});setCoords({latitude:position.coords.latitude,longitude:position.coords.longitude});const place=(await Location.reverseGeocodeAsync(position.coords))[0];setAddress(place?[place.name,place.street,place.district,place.city,place.region].filter(Boolean).join(', '):position.coords.latitude+', '+position.coords.longitude);}catch(e:any){Alert.alert('Lokasi',e.message);}finally{setBusy(false);}}
 async function checkout(navigation:any){if(!cart.length||paymentOrderId)return;setBusy(true);try{const r=await apiClient.post('/api/orders',{items:cart.map(line=>({product_id:line.product.id,quantity:line.quantity})),delivery_latitude:coords?.latitude??null,delivery_longitude:coords?.longitude??null,delivery_address:address||null});const id=r.data?.data?.id;if(!id)throw Error(r.data?.message||'Pesanan gagal dibuat');setPaymentOrderId(String(id));navigation.navigate('Payment',{orderId:String(id)});}catch(e:any){Alert.alert('Checkout gagal',e.response?.data?.message||e.message);}finally{setBusy(false);}}
 async function confirmPayment(){if(!paymentOrderId)return;setBusy(true);try{await apiClient.patch('/api/orders/'+encodeURIComponent(paymentOrderId)+'/pay',{});setCart([]);setPaymentOrderId(null);await loadOrders();await notify('Pembayaran simulasi berhasil','Pesanan '+paymentOrderId+' telah ditandai dibayar untuk demonstrasi.');Alert.alert('Berhasil','Pembayaran simulasi berhasil.');}catch(e:any){Alert.alert('Pembayaran gagal',e.response?.data?.message||e.message);}finally{setBusy(false);}}
 function cancelOrder(id:string){Alert.alert('Batalkan pesanan','Ajukan pembatalan pesanan '+id+'?',[{text:'Kembali',style:'cancel'},{text:'Ajukan',onPress:async()=>{try{await apiClient.patch('/api/orders/'+encodeURIComponent(id)+'/cancel',{});await loadOrders();await notify('Pembatalan diajukan','Admin akan meninjau pesanan '+id+'.');}catch(e:any){Alert.alert('Gagal',e.response?.data?.message||e.message);}}}]);}
 if(checking)return <View style={{flex:1,alignItems:'center',justifyContent:'center',backgroundColor:'#fffbeb'}}><ActivityIndicator size="large" color="#db2777"/></View>;
 return <Stack.Navigator screenOptions={{headerStyle:{backgroundColor:'#fffbeb'},headerTintColor:'#111',headerTitleStyle:{fontWeight:'900'},contentStyle:{backgroundColor:'#fffbeb'}}}>
 {!token?<Stack.Screen name="Login" options={{headerShown:false}}>{props=><LoginScreen {...props} onAuth={auth} busy={busy}/>}</Stack.Screen>:<>
 <Stack.Screen name="Home" options={{headerShown:false}}>{props=><HomeScreen {...props} products={products} loading={busy} cartCount={cart.reduce((n,l)=>n+l.quantity,0)} onRefresh={loadProducts} onAdd={add} onLogout={logout} onCart={()=>props.navigation.navigate('Cart')} onOrders={()=>props.navigation.navigate('Orders')}/>}</Stack.Screen>
 <Stack.Screen name="Detail" component={DetailScreen} options={{title:'Detail Produk'}}/>
 <Stack.Screen name="Cart" options={{title:'Keranjang'}}>{props=><CartScreen {...props} cart={cart} total={total} address={address} busy={busy} onQty={changeQty} onLocation={getLocation} onCheckout={()=>checkout(props.navigation)}/>}</Stack.Screen>
 <Stack.Screen name="Payment" options={{title:'Pembayaran'}}>{props=><PaymentScreen {...props} amount={total} busy={busy} onConfirm={confirmPayment} onLater={()=>props.navigation.navigate('Orders')}/>}</Stack.Screen>
 <Stack.Screen name="Orders" options={{title:'Riwayat Pesanan'}}>{props=><OrdersScreen {...props} orders={orders} onRefresh={loadOrders} onCancel={cancelOrder}/>}</Stack.Screen>
 </>}
 </Stack.Navigator>;
}
