import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { imageUrl } from '../api/client';
import type { ScreenProps } from '../types/navigation';
import { rupiah } from '../utils/currency';
import type { Product } from '../types/product';
type Props=ScreenProps<'Detail'>&{onAdd:(product:Product)=>void};
export default function DetailScreen({route,navigation,onAdd}:Props){
 const {product}=route.params;const photo=imageUrl(product.image);
 return <View style={styles.page}><ScrollView contentContainerStyle={styles.content}>
  {photo?<Image source={{uri:photo}} style={styles.image}/>:<View style={styles.placeholder}><Text style={styles.emoji}>🍩</Text></View>}
  <View style={styles.info}><Text style={styles.kicker}>JSONUT FAVORITES</Text><Text style={styles.name}>{product.name}</Text><Text style={styles.price}>{rupiah(product.price)}</Text><View style={styles.stock}><View style={styles.stockDot}/><Text style={styles.stockText}>{product.stock>0?'Tersedia · '+product.stock+' stok':'Stok habis'}</Text></View><Text style={styles.heading}>Tentang produk</Text><Text style={styles.description}>{product.description||'Donat pilihan yang dibuat untuk menemani hari kamu.'}</Text></View>
 </ScrollView><View style={styles.bottomBar}><View><Text style={styles.bottomLabel}>Harga</Text><Text style={styles.bottomPrice}>{rupiah(product.price)}</Text></View><Pressable disabled={!product.stock} style={[styles.button,!product.stock&&styles.disabled]} onPress={()=>{onAdd(product);navigation.navigate('Cart');}}><Text style={styles.buttonText}>{product.stock?'Tambah ke keranjang':'Stok habis'}</Text></Pressable></View></View>;
}
const styles=StyleSheet.create({page:{flex:1,backgroundColor:'#fffaf2'},content:{paddingBottom:25},image:{width:'100%',height:290,backgroundColor:'#f8e7d5'},placeholder:{height:290,alignItems:'center',justifyContent:'center',backgroundColor:'#f7dfba'},emoji:{fontSize:80},info:{padding:20},kicker:{fontSize:9,fontWeight:'900',letterSpacing:1.6,color:'#b51f43'},name:{fontSize:27,fontWeight:'900',color:'#35201c',marginTop:7},price:{fontSize:20,fontWeight:'900',color:'#a52d48',marginTop:7},stock:{flexDirection:'row',alignItems:'center',gap:6,marginTop:11},stockDot:{width:7,height:7,borderRadius:5,backgroundColor:'#36a36c'},stockText:{fontSize:11,color:'#806c62'},heading:{fontSize:14,fontWeight:'900',color:'#3c2822',marginTop:22},description:{fontSize:12,lineHeight:20,color:'#806c62',marginTop:7},bottomBar:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:12,padding:16,paddingBottom:20,backgroundColor:'#fff',borderTopWidth:1,borderTopColor:'#eee2d7'},bottomLabel:{fontSize:10,color:'#967f73'},bottomPrice:{fontSize:17,fontWeight:'900',color:'#a52d48',marginTop:3},button:{flex:1,alignItems:'center',padding:14,borderRadius:13,backgroundColor:'#a52d48'},buttonText:{fontSize:12,fontWeight:'900',color:'#fff'},disabled:{opacity:.45}});
