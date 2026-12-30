export interface OrderItem {
  product_name: string;
  quantity: number;
}

export interface Order {
  id: string;
  total_amount: number;
  status: string;
  created_at: string;
  items?: OrderItem[];
}
