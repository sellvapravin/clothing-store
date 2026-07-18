export type Category = {
  id: string;
  name: string;
  slug: string;
  image_url: string | null;
  sort_order: number;
};

export type Product = {
  id: string;
  category_id: string | null;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  compare_at_price: number | null;
  images: string[];
  sizes: string[];
  colors: string[];
  stock: number;
  is_out_of_stock: boolean;
  low_stock_threshold: number;
  is_active: boolean;
  is_featured: boolean;
  categories?: Category | null;
};

export type CartItem = {
  product_id: string;
  name: string;
  image: string;
  price: number;
  size: string;
  color: string;
  qty: number;
  stock: number;
};

export type OrderStatus = "pending" | "processing" | "shipped" | "delivered" | "cancelled";
export type PaymentStatus = "created" | "paid" | "failed" | "refunded";

export type Order = {
  id: string;
  order_number: string;
  customer_id: string | null;
  items: CartItem[];
  subtotal: number;
  shipping_fee: number;
  total: number;
  shipping_address: {
    full_name: string;
    phone: string;
    address_line: string;
    city: string;
    state: string;
    pincode: string;
  };
  status: OrderStatus;
  payment_status: PaymentStatus;
  razorpay_order_id: string | null;
  razorpay_payment_id: string | null;
  created_at: string;
};

export type StoreSettings = {
  id: number;
  store_name: string;
  store_address: string;
  contact_number: string;
  contact_email: string;
  banner_heading: string;
  banner_subheading: string;
  banner_image_url: string | null;
};
