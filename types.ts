
export enum Category {
  WEDDING = 'Wedding Luxury',
  PRINTS = 'Fine Art Prints',
  GIFTS = 'Premium Gifts',
  DESIGNER = 'Designer Merchandise'
}

export interface Product {
  id: string;
  name: string;
  price: number;
  category: Category;
  description: string;
  images: string[];
  features: string[];
  isCustomizable: boolean;
  rating: number;
  reviewsCount: number;
  inStock: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
  customization?: {
    text?: string;
    font?: string;
    giftWrap?: boolean;
    color?: string;
  };
}

export interface Order {
  id: string;
  date: string;
  status: 'Processing' | 'Shipped' | 'Delivered' | 'Returned';
  items: CartItem[];
  total: number;
  trackingId?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  isAdmin: boolean;
  wishlist: string[]; // Product IDs
}