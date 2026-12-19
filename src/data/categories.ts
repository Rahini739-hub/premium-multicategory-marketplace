import {CategoryId, CategoryMeta} from '../types/store';

export const HERO_IMAGE_URL = '/src/assets/images/hero_sand_bark_editorial_1797698249861.jpg';

export interface QuickCategoryLink {
  id: string;
  label: string;
  category: CategoryId;
  subcategory?: string;
  searchOverride?: string;
}

/**
 * All 18 explicit marketplace category shortcuts requested by the user.
 */
export const MARKETPLACE_CATEGORY_LINKS: QuickCategoryLink[] = [
  {id: 'all', label: 'All', category: 'all'},
  {id: 'fashion', label: 'Fashion', category: 'fashion'},
  {id: 'sarees', label: 'Sarees', category: 'fashion', subcategory: 'Sarees'},
  {id: 'kurtis', label: 'Kurtis', category: 'fashion', subcategory: 'Kurtis'},
  {id: 'jeans', label: 'Jeans', category: 'fashion', subcategory: 'Jeans'},
  {id: 'clothing', label: 'Clothing', category: 'fashion', searchOverride: 'Clothing'},
  {id: 'electronics', label: 'Electronics', category: 'electronics'},
  {id: 'smartphones', label: 'Smartphones', category: 'electronics', subcategory: 'Smartphones'},
  {id: 'headphones', label: 'Headphones', category: 'electronics', subcategory: 'Headphones'},
  {id: 'laptops', label: 'Laptops', category: 'electronics', subcategory: 'Laptops'},
  {id: 'watches', label: 'Watches', category: 'electronics', subcategory: 'Smartwatches'},
  {id: 'home-decor', label: 'Home Decor', category: 'home', subcategory: 'Decor'},
  {id: 'furniture', label: 'Furniture', category: 'home', searchOverride: 'Furniture'},
  {id: 'beauty', label: 'Beauty', category: 'beauty'},
  {id: 'skincare', label: 'Skincare', category: 'beauty', subcategory: 'Skincare'},
  {id: 'books', label: 'Books', category: 'books', subcategory: 'Books'},
];

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'all',
    label: 'All Departments',
    shortLabel: 'All',
    description: 'Curated objects across fashion, electronics, living, beauty, and everyday craft.',
    subcategories: [],
    featuredQueries: ['Saree', 'Headphones', 'iPhone', 'Sofa', 'Kurti'],
  },
  {
    id: 'fashion',
    label: 'Fashion',
    shortLabel: 'Fashion',
    description: 'Handwoven sarees, embroidered kurtis, tailored clothing, and crafted footwear.',
    subcategories: ['Sarees', 'Kurtis', 'Jeans', 'Shoes'],
    featuredQueries: ['Saree', 'Kurti', 'Jeans', 'Shoes'],
  },
  {
    id: 'electronics',
    label: 'Electronics',
    shortLabel: 'Electronics',
    description: 'Flagship smartphones, aluminum laptops, studio headphones, watches, and cameras.',
    subcategories: ['Smartphones', 'Laptops', 'Headphones', 'Smartwatches'],
    featuredQueries: ['iPhone', 'Headphones', 'Laptop', 'Watches'],
  },
  {
    id: 'home',
    label: 'Home & Furniture',
    shortLabel: 'Home',
    description: 'Sculptural sofas, solid oak beds, accent seating, walnut tables, and stoneware decor.',
    subcategories: ['Sofas', 'Decor'],
    featuredQueries: ['Sofa', 'Home Decor'],
  },
  {
    id: 'beauty',
    label: 'Beauty',
    shortLabel: 'Beauty',
    description: 'Amber-glass skincare serums, ceramide creams, velvet lipsticks, and argan haircare.',
    subcategories: ['Skincare', 'Makeup'],
    featuredQueries: ['Serum', 'Skincare', 'Lipstick'],
  },
  {
    id: 'grocery',
    label: 'Grocery',
    shortLabel: 'Grocery',
    description: 'Single-origin orchard fruits, heirloom produce, dry-roasted snacks, and cold brew.',
    subcategories: ['Fruits', 'Vegetables', 'Snacks', 'Beverages'],
    featuredQueries: ['Mangoes', 'Vegetables', 'Almonds', 'Coffee'],
  },
  {
    id: 'sports',
    label: 'Sports',
    shortLabel: 'Sports',
    description: 'Commercial-grade dumbbells, technical windbreakers, and natural cork yoga gear.',
    subcategories: ['Fitness equipment', 'Sportswear', 'Accessories'],
    featuredQueries: ['Dumbbell', 'Jacket', 'Yoga Mat'],
  },
  {
    id: 'books',
    label: 'Books & Stationery',
    shortLabel: 'Books',
    description: 'Linen-bound design monographs, hardcover editions, and brushed brass writing tools.',
    subcategories: ['Books'],
    featuredQueries: ['Books'],
  },
  {
    id: 'toys',
    label: 'Toys & Accessories',
    shortLabel: 'Toys',
    description: 'Beechwood architectural blocks, classic die-cast racers, and waxed canvas bags.',
    subcategories: ['Toys', 'Accessories'],
    featuredQueries: ['Toys', 'Die-Cast Car', 'Tote Bag'],
  },
];

export const CATEGORY_MAP: Record<string, CategoryMeta> = Object.fromEntries(
  CATEGORIES.map((category) => [category.id, category])
);

export const POPULAR_SEARCHES = [
  'Saree',
  'Jeans',
  'Headphones',
  'iPhone',
  'Kurti',
  'Shoes',
  'Sofa',
  'Lipstick',
  'Watches',
  'Laptop',
  'Books',
];
