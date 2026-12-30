import React from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import type { ScreenProps } from '../types/navigation';
import type { Product } from '../types/product';
import ProductCard from '../components/ProductCard';

type Props = ScreenProps<'Home'> & { products:Product[]; loading:boolean; cartCount:number; onRefresh:()=>void; onAdd:(p:Product)=>void; onLogout:()=>void; onCart:()=>void; onOrders:()=>void };
export default function HomeScreen({navigation,products,loading,cartCount,onRefresh,onAdd,onLogout,onCart,onOrders}:Props) {
  return <View style={s.page}>
    <View style={s.header}><View><Text style={s.logo}>JSONut 🍩</Text><Text style={s.muted}>Fresh donuts, happy days</Text></View><Pressable onPress={onLogout}><Text style={s.link}>Keluar</Text></Pressable></View>
    <View style={s.tabs}><Pressable style={s.tab} onPress={onCart}><Text style={s.tabText}>Keranjang ({cartCount})</Text></Pressable><Pressable style={s.tab} onPress={onOrders}><Text style={s.tabText}>Pesanan</Text></Pressable></View>
    {loading&&products.length===0?<View style={s.center}><ActivityIndicator size="large" color="#db2777"/></View>:
    <FlatList data={products} numColumns={2} keyExtractor={p=>String(p.id)} contentContainerStyle={s.grid} refreshing={loading} onRefresh={onRefresh}
      ListHeaderComponent={<View style={s.hero}><Text style={s.eyebrow}>DIBUAT SEGAR SETIAP HARI</Text><Text style={s.heroTitle}>Manisnya hari dimulai dari sini.</Text><Text style={s.muted}>Pilih donat favoritmu dan pesan langsung dari JSONut.</Text></View>}
      ListEmptyComponent={<Text style={s.empty}>Belum ada produk tersedia.</Text>}
      renderItem={({item})=><ProductCard product={item} onPress={()=>navigation.navigate('Detail',{product:item})} onAdd={()=>onAdd(item)}/>}
    />}
  </View>;
}
const s=StyleSheet.create({page:{flex:1,backgroundColor:'#fffbeb',paddingTop:12},header:{padding:17,flexDirection:'row',justifyContent:'space-between',alignItems:'center'},logo:{fontSize:24,fontWeight:'900',color:'#db2777'},muted:{fontSize:12,color:'#555',marginTop:5},link:{color:'#9333ea',fontWeight:'900'},tabs:{flexDirection:'row',gap:8,paddingHorizontal:14,paddingBottom:10},tab:{flex:1,padding:11,backgroundColor:'#fde047',borderWidth:2,borderColor:'#111',borderRadius:9,alignItems:'center'},tabText:{fontSize:12,fontWeight:'900'},grid:{paddingHorizontal:9,paddingBottom:18},hero:{padding:17,margin:4,marginBottom:12,backgroundColor:'#fbcfe8',borderWidth:3,borderColor:'#111',borderRadius:15},eyebrow:{fontSize:9,fontWeight:'900',color:'#9d174d',letterSpacing:1},heroTitle:{fontSize:25,fontWeight:'900',marginVertical:7,color:'#111'},empty:{padding:30,textAlign:'center',color:'#666'},center:{flex:1,alignItems:'center',justifyContent:'center'}});
