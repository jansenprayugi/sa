export interface Coupon {
  id: number;
  code: string;
  title: string;
  description: string | null;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  minimum_order: number;
  max_discount: number | null;
  expires_at: string | null;
  source: 'welcome' | 'loyalty' | 'promo' | string;
  is_used?: number;\n  is_exhausted?: number;
}
