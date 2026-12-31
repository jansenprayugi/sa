import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Order } from '../types/order';
import { rupiah } from '../utils/currency';
type Props={order:Order;onCancel:()=>void};
const statusInfo:Record<string,{label:string;color:string;description:string}>={
 menunggu_pembayaran:{label:'Menunggu pembayaran',color:'#fff1c7',description:'Selesaikan pembayaran agar pesanan dapat diproses.'},
 dibayar:{label:'Pembayaran berhasil',color:'#e2f4e8',description:'Pesananmu sudah diterima dan menunggu diproses.'},
 diproses:{label:'Sedang disiapkan',color:'#e8e4fb',description:'Donatmu sedang disiapkan oleh tim JSONut.'},
 menunggu_konfirmasi_pembatalan:{label:'Permintaan pembatalan dikirim',color:'#fff0d9',description:'Permintaanmu sedang ditinjau oleh admin. Pesanan belum dibatalkan.'},
 dibatalkan:{label:'Pesanan dibatalkan',color:'#fee5e5',description:'Pesanan ini telah dibatalkan.'},
 selesai:{label:'Pesanan selesai',color:'#e2f4e8',description:'Terima kasih sudah memesan di JSONut!'}
};
export default function OrderCard({order,onCancel}:Props){
 const info=statusInfo[order.status]||{label:(order.status||'').replaceAll('_',' '),color:'#f3eee8',description:'Status pesanan diperbarui.'};
 const canCancel=['dibayar','diproses'].includes(order.status);
 return <View style={styles.card}>
  <View style={styles.topline}><View style={styles.brand}><Text style={styles.brandIcon}>🍩</Text><View style={styles.titleGroup}><Text style={styles.orderTitle}>Pesanan JSONut</Text><Text style={styles.orderId}>{order.id}</Text></View></View><Text style={styles.date}>{new Date(order.created_at).toLocaleDateString('id-ID',{day:'2-digit',month:'short',year:'numeric'})}</Text></View>
  <View style={[styles.statusPanel,{backgroundColor:info.color}]}><View style={styles.statusHeading}><View style={styles.statusDot}/><Text style={styles.status}>{info.label}</Text></View><Text style={styles.statusDescription}>{info.description}</Text></View>
  <View style={styles.items}>{(order.items||[]).map((item,index)=><View key={index} style={styles.item}><Text style={styles.itemName} numberOfLines={2}>{item.product_name}</Text><Text style={styles.quantity}>× {item.quantity}</Text></View>)}</View>
  <View style={styles.bottom}><View><Text style={styles.totalLabel}>Total pesanan</Text><Text style={styles.price}>{rupiah(order.total_amount)}</Text></View>{canCancel?<Pressable style={styles.cancelButton} onPress={onCancel}><Text style={styles.cancelText}>Ajukan pembatalan</Text></Pressable>:null}</View>
 </View>;
}
const styles=StyleSheet.create({
 card:{padding:15,backgroundColor:'#fff',borderWidth:1,borderColor:'#f0e6dc',borderRadius:17,marginBottom:13,shadowColor:'#4c2a20',shadowOpacity:.05,shadowRadius:9,shadowOffset:{width:0,height:3},elevation:2},
 topline:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',gap:8},brand:{flexDirection:'row',alignItems:'center',gap:9,flex:1},brandIcon:{fontSize:25},titleGroup:{flex:1},orderTitle:{fontSize:12,fontWeight:'900',color:'#3c2822'},orderId:{fontSize:9,color:'#a08b80',marginTop:2},date:{fontSize:9,color:'#a08b80'},
 statusPanel:{padding:11,borderRadius:11,marginTop:13},statusHeading:{flexDirection:'row',alignItems:'center',gap:7},statusDot:{width:7,height:7,borderRadius:5,backgroundColor:'#9b573d'},status:{fontSize:11,fontWeight:'900',color:'#50362c',flexShrink:1},statusDescription:{fontSize:10,lineHeight:15,color:'#765f54',marginTop:5},
 items:{paddingVertical:10,borderBottomWidth:1,borderBottomColor:'#f2ebe4'},item:{flexDirection:'row',justifyContent:'space-between',alignItems:'flex-start',gap:8,paddingVertical:4},itemName:{flex:1,fontSize:11,color:'#5c4940'},quantity:{fontSize:10,fontWeight:'800',color:'#806b60'},bottom:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',gap:8,paddingTop:11},totalLabel:{fontSize:9,color:'#a08b80'},price:{fontSize:15,fontWeight:'900',color:'#a52d48',marginTop:3},cancelButton:{paddingHorizontal:11,paddingVertical:9,borderRadius:10,borderWidth:1,borderColor:'#e9c6c2',backgroundColor:'#fff7f5'},cancelText:{fontSize:10,fontWeight:'800',color:'#a23b3b'}
});