export type CategoryId =
  | 'all'
  | 'fashion'
  | 'electronics'
  | 'home'
  | 'beauty'
  | 'grocery'
  | 'sports'
  | 'books'
  | 'toys';

export type VisualType =
  | 'saree-folded'
  | 'saree-emerald'
  | 'saree-rose'
  | 'kurti-mustard'
  | 'kurti-straight'
  | 'shirt-oxford'
  | 'tshirt-crew'
  | 'jeans-indigo'
  | 'dress-wrap'
  | 'shoe-runner'
  | 'shoe-boot'
  | 'shoe-loafer'
  | 'phone-sapphire'
  | 'laptop-ultrabook'
  | 'earbuds-wireless'
  | 'headphones-openback'
  | 'headphones-neckband'
  | 'smartwatch-round'
  | 'watch-chrono'
  | 'camera-mirrorless'
  | 'sofa-velvet'
  | 'sofa-sectional'
  | 'bed-platform'
  | 'chair-boucle'
  | 'table-coffee'
  | 'decor-vase'
  | 'skincare-serum'
  | 'skincare-cream'
  | 'makeup-lipstick'
  | 'makeup-liquidlip'
  | 'haircare-shampoo'
  | 'grocery-mangoes'
  | 'grocery-vegetables'
  | 'grocery-almonds'
  | 'grocery-coffee'
  | 'sports-dumbbell'
  | 'sports-jacket'
  | 'sports-yogamat'
  | 'book-design'
  | 'book-hardcover'
  | 'stationery-pen'
  | 'toy-blocks'
  | 'toy-racer'
  | 'accessory-tote';

export interface ProductVariant {
  id: string;
  label: string;
  colorHex: string;
  priceDelta?: number;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: Exclude<CategoryId, 'all'>;
  subcategory: string;
  price: number;
  originalPrice: number;
  rating: number;
  reviewCount: number;
  popularity: number;
  stock: number;
  isDeal?: boolean;
  isTrending?: boolean;
  isBestSeller?: boolean;
  isNew?: boolean;
  deliveryDays: number;
  imageUrl?: string;
  visualType?: VisualType;
  visualPalette?: {
    bgFrom: string;
    bgTo: string;
    primary: string;
    secondary: string;
    accent: string;
  };
  tags: string[];
  description: string;
  highlights: string[];
  specs: ProductSpec[];
  variants: ProductVariant[];
}

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  shortLabel: string;
  description: string;
  subcategories: string[];
  featuredQueries: string[];
}

export interface CartItem {
  productId: string;
  variantId: string;
  quantity: number;
}

export type SortOption =
  | 'relevance'
  | 'popularity'
  | 'price_asc'
  | 'price_desc'
  | 'rating'
  | 'discount';

export interface FilterState {
  category: CategoryId;
  subcategory: string;
  query: string;
  sort: SortOption;
  minRating: number;
  minDiscount: number;
  maxPrice: number;
  inStockOnly: boolean;
}

export interface OrderRecord {
  orderId: string;
  createdAt: string;
  items: Array<{
    productId: string;
    name: string;
    variantLabel: string;
    quantity: number;
    unitPrice: number;
  }>;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  customer: {
    fullName: string;
    phone: string;
    address: string;
    postalCode: string;
    paymentMethod: 'card_upi' | 'cod';
  };
}

export type AppView =
  | { type: 'home' }
  | { type: 'catalog' }
  | { type: 'product'; productId: string };
