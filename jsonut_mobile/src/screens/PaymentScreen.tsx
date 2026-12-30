import React from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { ScreenProps } from '../types/navigation';
import { rupiah } from '../utils/currency';

const qr=Array.from({length:25},(_,r)=>Array.from({length:25},(_,c)=>{for(const [top,left] of [[0,0],[0,18],[18,0]]){const y=r-top,x=c-left;if(y>=0&&y<7&&x>=0&&x<7)return y===0||y===6||x===0||x===6||(y>=2&&y<=4&&x>=2&&x<=4);}return ((r*13+c*7+r*c)%11)<5;}));
type Props=ScreenProps<'Payment'>&{amount:number;busy:boolean;onConfirm:()=>void;onLater:()=>void};
export default function PaymentScreen({route,amount,busy,onConfirm,onLater}:Props){
 return <ScrollView style={s.page} contentContainerStyle={s.content}><Text style={s.title}>Pembayaran</Text><Text style={s.muted}>Pesanan {route.params.orderId}</Text>
 <View style={s.card}><Text style={s.qris}>QRIS</Text><Text style={s.amount}>{rupiah(amount)}</Text><Text style={s.muted}>Tampilan QRIS simulasi untuk kebutuhan demonstrasi.</Text>
 <View style={s.qrBox}>{qr.map((row,i)=><View key={i} style={s.qrRow}>{row.map((dark,j)=><View key={j} style={[s.qrCell,dark?s.dark:s.light]}/>)}</View>)}</View>
 <Text style={s.warning}>QRIS DEMO • TIDAK DAPAT DIGUNAKAN UNTUK PEMBAYARAN</Text><Text style={s.muted}>Ini hanya tampilan simulasi. Tidak ada transaksi atau pemotongan saldo sungguhan.</Text>
 <Pressable style={s.primary} onPress={onConfirm} disabled={busy}>{busy?<ActivityIndicator color="#fff"/>:<Text style={s.white}>Saya Sudah Bayar</Text>}</Pressable>
 <Pressable style={s.secondary} onPress={onLater}><Text style={s.darkText}>Bayar Nanti</Text></Pressable></View></ScrollView>;
}
const s=StyleSheet.create({page:{flex:1,backgroundColor:'#fffbeb'},content:{padding:17,paddingBottom:30},title:{fontSize:23,fontWeight:'900',color:'#111'},muted:{fontSize:12,color:'#555',marginTop:6,lineHeight:18},card:{marginTop:16,padding:18,alignItems:'center',backgroundColor:'#fff',borderWidth:2,borderColor:'#111',borderRadius:16},qris:{fontSize:23,fontWeight:'900',color:'#111',letterSpacing:2},amount:{fontSize:25,fontWeight:'900',color:'#db2777',marginTop:8},qrBox:{width:224,height:224,padding:8,backgroundColor:'#fff',marginTop:18,marginBottom:10,borderWidth:1,borderColor:'#ddd'},qrRow:{flex:1,flexDirection:'row'},qrCell:{flex:1},dark:{backgroundColor:'#111'},light:{backgroundColor:'#fff'},warning:{fontSize:9,fontWeight:'900',color:'#b91c1c',textAlign:'center',marginTop:7},primary:{width:'100%',padding:14,backgroundColor:'#f472b6',borderWidth:2,borderColor:'#111',borderRadius:10,alignItems:'center',marginTop:14},white:{fontWeight:'900',color:'#fff'},secondary:{width:'100%',padding:12,backgroundColor:'#fde047',borderWidth:2,borderColor:'#111',borderRadius:10,alignItems:'center',marginTop:10},darkText:{fontWeight:'900',color:'#111'}});
