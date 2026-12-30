import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { ScreenProps } from '../types/navigation';
import { imageUrl } from '../api/client';
import { rupiah } from '../utils/currency';

export default function DetailScreen({route,navigation}:ScreenProps<'Detail'> & {onAdd?:(id:number)=>void}) {
  const {product}=route.params; const photo=imageUrl(product.image);
  return <ScrollView style={s.page} contentContainerStyle={s.content}>
    {photo?<Image source={{uri:photo}} style={s.image}/>:<View style={s.placeholder}><Text style={{fontSize:64}}>🍩</Text></View>}
    <Text style={s.name}>{product.name}</Text><Text style={s.price}>{rupiah(product.price)}</Text>
    <View style={s.card}><Text style={s.heading}>Informasi Produk</Text><View style={s.row}><Text style={s.label}>Nama produk</Text><Text style={s.value}>{product.name}</Text></View><View style={s.row}><Text style={s.label}>Stok tersedia</Text><Text style={s.value}>{product.stock}</Text></View>{product.description?<Text style={s.description}>{product.description}</Text>:null}</View>
    <Pressable style={s.button} onPress={()=>navigation.goBack()}><Text style={s.buttonText}>Kembali ke katalog</Text></Pressable>
  </ScrollView>;
}
const s=StyleSheet.create({page:{flex:1,backgroundColor:'#fffbeb'},content:{padding:17,paddingBottom:30},image:{width:'100%',height:240,borderRadius:16,backgroundColor:'#fff'},placeholder:{height:240,alignItems:'center',justifyContent:'center',backgroundColor:'#fef08a',borderRadius:16},name:{fontSize:25,fontWeight:'900',color:'#111',marginTop:18},price:{fontSize:19,fontWeight:'900',color:'#db2777',marginTop:7},card:{padding:18,marginTop:18,backgroundColor:'#fff',borderWidth:2,borderColor:'#111',borderRadius:14},heading:{fontSize:16,fontWeight:'900',marginBottom:12,color:'#111'},row:{flexDirection:'row',justifyContent:'space-between',paddingVertical:10,borderBottomWidth:1,borderColor:'#eee'},label:{color:'#666'},value:{fontWeight:'800',color:'#111'},description:{marginTop:12,color:'#555',lineHeight:21},button:{padding:14,backgroundColor:'#fde047',borderWidth:2,borderColor:'#111',borderRadius:10,alignItems:'center',marginTop:18},buttonText:{fontWeight:'900',color:'#111'}});
