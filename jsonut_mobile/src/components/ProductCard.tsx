import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { imageUrl } from '../api/client';
import type { Product } from '../types/product';
import { rupiah } from '../utils/currency';
type Props={product:Product;onPress:()=>void;onAdd:()=>void};
export default function ProductCard({product,onPress,onAdd}:Props){
 const photo=imageUrl(product.image);
 return <View style={styles.card}>
  <Pressable onPress={onPress}>
   {photo?<Image source={{uri:photo}} style={styles.image}/>:<View style={styles.placeholder}><Text style={styles.emoji}>🍩</Text></View>}
   <Text style={styles.name} numberOfLines={2}>{product.name}</Text>
   <Text style={styles.price}>{rupiah(product.price)}</Text>
   <Text style={styles.stock}>{product.stock>0?'Tersedia':'Stok habis'}</Text>
  </Pressable>
  <Pressable disabled={!product.stock} style={[styles.addButton,!product.stock&&styles.disabled]} onPress={onAdd}><Text style={styles.addText}>{product.stock?'Tambah +':'Habis'}</Text></Pressable>
 </View>;
}
const styles=StyleSheet.create({
 card:{flex:1,minWidth:0,margin:5,padding:9,borderRadius:16,backgroundColor:'#fff',borderWidth:1,borderColor:'#f0e6dc'},
 image:{height:116,width:'100%',borderRadius:11,backgroundColor:'#f8e7d5'},placeholder:{height:116,alignItems:'center',justifyContent:'center',backgroundColor:'#f7dfba',borderRadius:11},emoji:{fontSize:42},
 name:{fontSize:12,fontWeight:'900',color:'#3b2924',marginTop:9,minHeight:32},price:{fontSize:13,fontWeight:'900',color:'#a52d48',marginTop:5},stock:{fontSize:9,color:'#947d72',marginTop:4},
 addButton:{padding:9,alignItems:'center',backgroundColor:'#a52d48',borderRadius:10,marginTop:9},disabled:{opacity:.4},addText:{fontSize:10,fontWeight:'900',color:'#fff'}
});