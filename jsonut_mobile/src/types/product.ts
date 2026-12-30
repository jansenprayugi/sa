export interface Product {
  id: number;
  name: string;
  price: number;
  stock: number;
  image: string | null;
  description?: string | null;
}

export interface CartLine {
  product: Product;
  quantity: number;
}
