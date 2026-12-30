import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { CartLine } from '../types/product';
import { rupiah } from '../utils/currency';

export default function CartItem({ line, onChange }: { line: CartLine; onChange: (delta: number) => void }) {
  return (
    <View style={styles.line}>
      <View style={{flex:1}}><Text style={styles.name}>{line.product.name}</Text><Text style={styles.muted}>{rupiah(line.product.price)}</Text></View>
      <Pressable onPress={() => onChange(-1)}><Text style={styles.qty}>−</Text></Pressable>
      <Text style={styles.name}>{line.quantity}</Text>
      <Pressable onPress={() => onChange(1)}><Text style={styles.qty}>+</Text></Pressable>
    </View>
  );
}
const styles=StyleSheet.create({line:{flexDirection:'row',alignItems:'center',gap:12,paddingVertical:13,borderBottomWidth:1,borderColor:'#ddd'},name:{fontSize:13,fontWeight:'900',color:'#111'},muted:{fontSize:12,color:'#666',marginTop:5},qty:{fontSize:23,fontWeight:'900',color:'#9333ea',paddingHorizontal:5}});
