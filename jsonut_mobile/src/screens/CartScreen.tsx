import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { ScreenProps } from '../types/navigation';
import type { CartLine } from '../types/product';
import CartItem from '../components/CartItem';
import { rupiah } from '../utils/currency';

type Props=ScreenProps<'Cart'>&{cart:CartLine[];total:number;address:string;busy:boolean;onQty:(id:number,d:number)=>void;onLocation:()=>void;onCheckout:()=>void};
export default function CartScreen({cart,total,address,busy,onQty,onLocation,onCheckout}:Props){
 return <ScrollView style={s.page} contentContainerStyle={s.content}><Text style={s.title}>Keranjang</Text>
 {cart.length===0?<Text style={s.empty}>Keranjang masih kosong.</Text>:<>
 {cart.map(line=><CartItem key={line.product.id} line={line} onChange={d=>onQty(line.product.id,d)}/>)}
 <View style={s.total}><Text style={s.name}>Total</Text><Text style={s.price}>{rupiah(total)}</Text></View>
 <Text style={s.section}>Lokasi pengantaran</Text><Pressable style={s.secondary} onPress={onLocation}><Text style={s.dark}>⌖ Gunakan lokasi saat ini</Text></Pressable>{!!address&&<Text style={s.muted}>{address}</Text>}
 <Text style={s.section}>Metode pembayaran</Text><View style={s.payment}><Text style={s.qris}>QRIS</Text><Text style={s.muted}>Pembayaran QRIS (simulasi)</Text></View>
 <Pressable style={s.primary} onPress={onCheckout} disabled={busy}><Text style={s.dark}>{busy?'Memproses...':'Buat Pesanan'}</Text></Pressable></>}
 </ScrollView>;
}
const s=StyleSheet.create({page:{flex:1,backgroundColor:'#fffbeb'},content:{padding:17,paddingBottom:30},title:{fontSize:23,fontWeight:'900',color:'#111',marginBottom:10},empty:{padding:30,textAlign:'center',color:'#666'},total:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',paddingVertical:14,marginTop:8,borderTopWidth:2,borderColor:'#111'},name:{fontSize:14,fontWeight:'900',color:'#111'},price:{fontSize:15,fontWeight:'900',color:'#db2777'},section:{fontWeight:'900',fontSize:14,marginTop:18,color:'#111'},secondary:{padding:12,backgroundColor:'#fde047',borderWidth:2,borderColor:'#111',borderRadius:10,alignItems:'center',marginTop:9},dark:{fontWeight:'900',color:'#111'},muted:{fontSize:12,color:'#555',marginTop:6,lineHeight:18},payment:{padding:13,marginTop:9,borderWidth:2,borderColor:'#111',borderRadius:10,backgroundColor:'#fff'},qris:{fontSize:22,fontWeight:'900',color:'#111',letterSpacing:2},primary:{padding:14,backgroundColor:'#f472b6',borderWidth:2,borderColor:'#111',borderRadius:10,alignItems:'center',marginTop:14}});
