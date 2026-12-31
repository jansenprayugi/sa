import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { Product } from './product';

export type RootStackParamList = {
  Login: undefined;
  Home: undefined;
  Detail: { product: Product };
  Cart: undefined;
  Payment: { orderId: string };
  Camera: undefined;
  Orders: undefined;
};

export type ScreenProps<T extends keyof RootStackParamList> =
  NativeStackScreenProps<RootStackParamList, T>;
