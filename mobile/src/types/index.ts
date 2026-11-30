export type UserRole = 'CUSTOMER' | 'DEALER' | 'ADMIN';
export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
export type DealerApprovalStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';

export interface DealerProfile {
  id: number;
  user_id: number;
  business_name: string;
  owner_name: string;
  gst_number?: string;
  business_phone: string;
  business_email: string;
  business_address: string;
  city: string;
  state: string;
  pincode: string;
  approval_status: DealerApprovalStatus;
  rejection_reason?: string;
}

export interface User {
  id: number;
  firebase_uid: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  status: UserStatus;
  profile_image_url?: string;
  dealer_profile?: DealerProfile;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
  image_url?: string;
  status: string;
  product_count?: number;
}

export interface Brand {
  id: number;
  name: string;
  description?: string;
  logo_url?: string;
  status: string;
}

export interface ProductAttribute {
  id?: number;
  attribute_name: string;
  attribute_value: string;
}

export interface ProductImage {
  id: number;
  image_url: string;
  sort_order: number;
}

export interface Product {
  id: number;
  category_id: number;
  brand_id?: number;
  sku: string;
  name: string;
  slug: string;
  description?: string;
  retail_price: number | string;
  dealer_price?: number | string; // Available only for approved dealers & admin
  stock_quantity: number;
  product_type: string;
  status: 'ACTIVE' | 'INACTIVE' | 'OUT_OF_STOCK';
  image_url?: string;
  category?: Category;
  brand?: Brand;
  images?: ProductImage[];
  attributes?: ProductAttribute[];
}

export interface CartItem {
  id: number;
  product_id: number;
  quantity: number;
  product: Product;
}

export interface Address {
  id: number;
  user_id: number;
  full_name: string;
  phone: string;
  address_line_1: string;
  address_line_2?: string;
  city: string;
  state: string;
  pincode: string;
  latitude?: number;
  longitude?: number;
  is_default: boolean;
}

export interface OrderItem {
  id: number;
  product_id: number;
  product_name: string;
  product_sku: string;
  unit_price: number | string;
  quantity: number;
  subtotal: number | string;
}

export interface Order {
  id: number;
  order_number: string;
  order_type: 'CUSTOMER' | 'DEALER';
  subtotal: number | string;
  discount_amount: number | string;
  delivery_charge: number | string;
  total_amount: number | string;
  order_status: 'PENDING' | 'CONFIRMED' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
  payment_status: 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';
  notes?: string;
  created_at: string;
  shipping_address?: Address;
  items?: OrderItem[];
}

export interface ServiceType {
  id: number;
  name: string;
  description: string;
  base_price: number | string;
}

export interface ServiceBooking {
  id: number;
  service_type_id: number;
  preferred_date: string;
  preferred_time: string;
  description?: string;
  status: 'REQUESTED' | 'APPROVED' | 'ASSIGNED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  service_type?: ServiceType;
  service_address?: Address;
  created_at: string;
}
