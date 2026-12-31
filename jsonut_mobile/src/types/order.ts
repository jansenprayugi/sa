export interface OrderItem {
  product_name: string;
  quantity: number;
}

export interface Order {
  id: string;
  total_amount: number;
  status: string;
  created_at: string;
  order_type?: 'delivery' | 'pickup';
  recipient_name?: string | null;
  recipient_phone?: string | null;
  delivery_address?: string | null;
  transaction_id?: string | null;
  items?: OrderItem[];
}
