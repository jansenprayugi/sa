import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { ScreenProps } from '../types/navigation';
import type { CartLine } from '../types/product';
import CartItem from '../components/CartItem';
import { rupiah } from '../utils/currency';

type Props = ScreenProps<'Cart'> & {
  cart: CartLine[]; total: number; address: string; busy: boolean;
  orderType: 'delivery' | 'pickup'; onOrderType: (value: 'delivery' | 'pickup') => void;
  couponCode: string; onCouponCode: (value: string) => void; discount: number; onApplyCoupon: () => void;
  onQty: (id: number, delta: number) => void; onLocation: () => void; onCheckout: () => void;
};

export default function CartScreen({cart,total,address,busy,orderType,onOrderType,couponCode,onCouponCode,discount,onApplyCoupon,onQty,onLocation,onCheckout}:Props) {
  const finalTotal = Math.max(0, total - discount);
  return <ScrollView style={styles.page} contentContainerStyle={styles.content}>
    <Text style={styles.title}>Keranjang</Text>
    {!cart.length ? <Text style={styles.empty}>Keranjang masih kosong.</Text> : <>
      {cart.map(line=><CartItem key={line.product.id} line={line} onChange={delta=>onQty(line.product.id,delta)}/>)}
      <Text style={styles.section}>Cara menerima pesanan</Text>
      <View style={styles.options}>
        <Pressable onPress={()=>onOrderType('delivery')} style={[styles.option,orderType==='delivery'&&styles.selected]}><Text style={styles.optionTitle}>Diantar</Text><Text style={styles.muted}>Pesanan dikirim ke alamatmu</Text></Pressable>
        <Pressable onPress={()=>onOrderType('pickup')} style={[styles.option,orderType==='pickup'&&styles.selected]}><Text style={styles.optionTitle}>Ambil sendiri</Text><Text style={styles.muted}>Ambil pesanan di toko JSONut</Text></Pressable>
      </View>
      {orderType==='delivery' ? <>
        <Text style={styles.section}>Alamat pengantaran</Text>
        <Pressable style={styles.secondary} onPress={onLocation}><Text style={styles.dark}>⌖ Gunakan lokasi saat ini</Text></Pressable>
        {!!address&&<Text style={styles.muted}>{address}</Text>}
      </> : <View style={styles.pickup}><Text style={styles.optionTitle}>Pengambilan di Toko JSONut</Text><Text style={styles.muted}>Pesanan dapat diambil setelah admin mengonfirmasi siap diambil.</Text></View>}
      <Text style={styles.section}>Kupon dan voucher</Text>
      <View style={styles.couponRow}><TextInput value={couponCode} onChangeText={onCouponCode} placeholder="Masukkan kode kupon" autoCapitalize="characters" style={styles.couponInput}/><Pressable onPress={onApplyCoupon} style={styles.apply}><Text style={styles.dark}>Pakai</Text></Pressable></View>
      <Text style={styles.section}>Ringkasan pembayaran</Text>
      <View style={styles.summary}><View style={styles.line}><Text>Subtotal</Text><Text>{rupiah(total)}</Text></View><View style={styles.line}><Text>Diskon kupon</Text><Text style={styles.discount}>- {rupiah(discount)}</Text></View><View style={[styles.line,styles.grand]}><Text style={styles.optionTitle}>Total</Text><Text style={styles.price}>{rupiah(finalTotal)}</Text></View></View>
      <View style={styles.payment}><Text style={styles.qris}>QRIS</Text><Text style={styles.muted}>Pembayaran melalui validasi QR JSONut.</Text></View>
      <Pressable style={styles.primary} onPress={onCheckout} disabled={busy}><Text style={styles.dark}>{busy?'Memproses...':'Buat Pesanan'}</Text></Pressable>
    </>}
  </ScrollView>;
}
const styles=StyleSheet.create({
 page:{flex:1,backgroundColor:'#fffbeb'},content:{padding:17,paddingBottom:30},title:{fontSize:23,fontWeight:'900',color:'#111',marginBottom:10},empty:{padding:30,textAlign:'center',color:'#666'},
 section:{fontWeight:'900',fontSize:14,marginTop:18,color:'#111'},options:{flexDirection:'row',gap:9,marginTop:9},option:{flex:1,padding:12,backgroundColor:'#fff',borderWidth:2,borderColor:'#111',borderRadius:10},selected:{backgroundColor:'#fce7f3',borderColor:'#db2777'},optionTitle:{fontWeight:'900',color:'#111'},muted:{fontSize:12,color:'#555',marginTop:5,lineHeight:18},
 secondary:{padding:12,backgroundColor:'#fde047',borderWidth:2,borderColor:'#111',borderRadius:10,alignItems:'center',marginTop:9},dark:{fontWeight:'900',color:'#111'},pickup:{padding:13,marginTop:9,borderWidth:2,borderColor:'#111',borderRadius:10,backgroundColor:'#fff'},
 couponRow:{flexDirection:'row',gap:8,marginTop:9},couponInput:{flex:1,minWidth:0,padding:11,borderWidth:2,borderColor:'#111',borderRadius:9,backgroundColor:'#fff'},apply:{paddingHorizontal:16,justifyContent:'center',backgroundColor:'#fde047',borderWidth:2,borderColor:'#111',borderRadius:9},
 summary:{padding:13,marginTop:9,borderWidth:2,borderColor:'#111',borderRadius:10,backgroundColor:'#fff',gap:10},line:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},discount:{color:'#15803d',fontWeight:'800'},grand:{borderTopWidth:2,borderColor:'#111',paddingTop:10},price:{fontSize:16,fontWeight:'900',color:'#db2777'},
 payment:{padding:13,marginTop:13,borderWidth:2,borderColor:'#111',borderRadius:10,backgroundColor:'#fff'},qris:{fontSize:22,fontWeight:'900',color:'#111',letterSpacing:2},primary:{padding:14,backgroundColor:'#f472b6',borderWidth:2,borderColor:'#111',borderRadius:10,alignItems:'center',marginTop:14}
});
