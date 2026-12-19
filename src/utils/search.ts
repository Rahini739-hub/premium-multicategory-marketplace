import {CategoryId, FilterState, Product, SortOption} from '../types/store';
import {CATEGORIES} from '../data/categories';
import {getDiscountPercent} from './format';

/**
 * Comprehensive domain synonym & variation map covering singular/plural forms,
 * common Indian shopping terms, and frequent spelling variations.
 */
const SYNONYM_GROUPS: string[][] = [
  ['saree', 'sarees', 'sari', 'saris', 'saari', 'sadi', 'drape', 'handloom'],
  ['kurti', 'kurtis', 'kurta', 'kurtas', 'kurtha', 'tunic', 'anarkali'],
  ['shirt', 'shirts', 'buttondown', 'oxford'],
  ['tshirt', 'tshirts', 't-shirt', 't-shirts', 'tee', 'tees'],
  ['jean', 'jeans', 'jeens', 'denim', 'selvedge', 'trouser', 'trousers', 'pant', 'pants', 'bottomwear'],
  ['dress', 'dresses', 'midi', 'gown', 'frock'],
  ['shoe', 'shoes', 'sho', 'sneaker', 'sneakers', 'trainer', 'trainers', 'footwear', 'boot', 'boots', 'loafer', 'loafers', 'running'],
  ['iphone', 'iphones', 'ipone', 'apple'],
  ['smartphone', 'smartphones', 'mobile', 'mobiles', 'moblie', 'phone', 'phones', 'handset'],
  ['laptop', 'laptops', 'lapotp', 'ultrabook', 'macbook', 'computer'],
  ['headphone', 'headphones', 'headphon', 'earphone', 'earphones', 'earbud', 'earbuds', 'airbud', 'airbuds', 'headset', 'audio', 'anc'],
  ['smartwatch', 'smartwatches', 'watch', 'watches', 'watchs', 'timepiece', 'chronograph', 'wearable'],
  ['camera', 'cameras', 'mirrorless', 'dslr'],
  ['sofa', 'sofas', 'couch', 'couches', 'loveseat', 'sectional', 'settee'],
  ['bed', 'beds', 'mattress'],
  ['chair', 'chairs', 'armchair'],
  ['table', 'tables'],
  ['vase', 'vases', 'ceramic', 'stoneware', 'decor'],
  ['serum', 'serums', 'vitaminc', 'skincare', 'glow', 'face'],
  ['moisturizer', 'moisturizers', 'cream', 'creams'],
  ['lipstick', 'lipsticks', 'lipstik', 'lipcolor', 'lipcolour', 'lip', 'lips', 'matte', 'makeup', 'cosmetic', 'cosmetics'],
  ['shampoo', 'shampoos', 'haircare'],
  ['book', 'books', 'monograph', 'hardcover', 'novel', 'reading'],
  ['furniture', 'living'],
  ['clothing', 'apparel', 'garment', 'garments', 'fashion', 'ethnic', 'wear'],
];

const STOP_WORDS = new Set(['for', 'with', 'and', 'the', 'in', 'of', 'to', 'a', 'an', 'on', 'by', 'under', 'best', 'buy']);

function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;
  const dp: number[][] = Array.from({length: a.length + 1}, () =>
    new Array<number>(b.length + 1).fill(0)
  );
  for (let i = 0; i <= a.length; i++) dp[i][0] = i;
  for (let j = 0; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[a.length][b.length];
}

function isFuzzyMatch(a: string, b: string): boolean {
  if (a === b) return true;
  if (a.length >= 3 && (b.startsWith(a) || a.startsWith(b))) return true;
  if (a.length >= 4 && b.length >= 4) {
    const maxDist = Math.min(a.length, b.length) >= 7 ? 2 : 1;
    if (Math.abs(a.length - b.length) <= maxDist) {
      return levenshtein(a, b) <= maxDist;
    }
  }
  return false;
}

function getQueryTokenVariants(token: string): string[] {
  const variants = new Set<string>([token]);

  // Singular / plural stemming
  if (token.length > 4 && token.endsWith('ies')) {
    variants.add(token.slice(0, -3) + 'y');
  }
  if (token.length > 3 && token.endsWith('es')) {
    variants.add(token.slice(0, -2));
  }
  if (token.length > 2 && token.endsWith('s')) {
    variants.add(token.slice(0, -1));
  } else if (token.length > 2) {
    variants.add(`${token}s`);
  }

  for (const group of SYNONYM_GROUPS) {
    if (group.some((item) => item === token || variants.has(item) || isFuzzyMatch(token, item))) {
      for (const item of group) {
        variants.add(item);
      }
    }
  }

  return Array.from(variants);
}

/**
 * Matches a single normalized token across name, brand, category, subcategory,
 * tags, and key description terms, with strict subcategory guards for iconic
 * product types so unrelated items never contaminate results.
 */
function scoreTokenMatch(token: string, product: Product): number {
  const variants = getQueryTokenVariants(token);
  const nameNorm = normalize(product.name);
  const brandNorm = normalize(product.brand);
  const subNorm = normalize(product.subcategory);
  const catNorm = normalize(product.category === 'home' ? 'home furniture' : product.category);
  const descNorm = normalize(product.description);
  const tagList = product.tags.map((t) => normalize(t));

  const nameWords = nameNorm.split(' ');
  const subWords = subNorm.split(' ');
  const brandWords = brandNorm.split(' ');
  const catWords = catNorm.split(' ');
  const descWords = descNorm.split(' ');

  let best = 0;

  for (const v of variants) {
    const isExactQuery = v === token;
    const multiplier = isExactQuery ? 1 : 0.78;

    if (nameNorm === v || subNorm === v) {
      best = Math.max(best, 100 * multiplier);
    } else if (nameWords.some((w) => isFuzzyMatch(v, w))) {
      best = Math.max(best, 88 * multiplier);
    } else if (subWords.some((w) => isFuzzyMatch(v, w))) {
      best = Math.max(best, 82 * multiplier);
    } else if (tagList.some((t) => t === v)) {
      best = Math.max(best, 76 * multiplier);
    } else if (tagList.some((t) => t.split(' ').some((w) => isFuzzyMatch(v, w)))) {
      best = Math.max(best, 62 * multiplier);
    } else if (brandWords.some((w) => isFuzzyMatch(v, w))) {
      best = Math.max(best, 56 * multiplier);
    } else if (catWords.some((w) => isFuzzyMatch(v, w))) {
      best = Math.max(best, 44 * multiplier);
    } else if (v.length >= 4 && descWords.some((w) => w === v)) {
      best = Math.max(best, 22 * multiplier);
    }
  }

  // Strict domain guards for iconic queries (so "iPhone" never shows shoes, etc.)
  if (variants.includes('iphone') && (token === 'iphone' || token === 'iphones' || token === 'ipone')) {
    return tagList.includes('iphone') ? best : 0;
  }
  if (token === 'saree' || token === 'sarees' || token === 'sari' || token === 'saris' || token === 'saari') {
    return product.subcategory === 'Sarees' ? Math.max(best, 85) : 0;
  }
  if (token === 'kurti' || token === 'kurtis' || token === 'kurta' || token === 'kurtas' || token === 'kurtha') {
    return product.subcategory === 'Kurtis' ? Math.max(best, 85) : 0;
  }
  if (token === 'jean' || token === 'jeans' || token === 'jeens' || token === 'denim') {
    return product.subcategory === 'Jeans' ? Math.max(best, 85) : 0;
  }
  if (
    token === 'headphone' ||
    token === 'headphones' ||
    token === 'headphon' ||
    token === 'earphone' ||
    token === 'earphones' ||
    token === 'earbud' ||
    token === 'earbuds' ||
    token === 'headset'
  ) {
    return product.subcategory === 'Headphones' ? Math.max(best, 85) : 0;
  }
  if (token === 'sofa' || token === 'sofas' || token === 'couch' || token === 'couches' || token === 'loveseat') {
    return product.subcategory === 'Sofas' ? Math.max(best, 85) : 0;
  }
  if (token === 'watch' || token === 'watches' || token === 'watchs' || token === 'smartwatch' || token === 'smartwatches') {
    return product.subcategory === 'Smartwatches' ? Math.max(best, 85) : 0;
  }
  if (token === 'lipstick' || token === 'lipsticks' || token === 'lipstik') {
    return product.subcategory === 'Makeup' ? Math.max(best, 85) : 0;
  }
  if (token === 'shoe' || token === 'shoes' || token === 'sneaker' || token === 'sneakers' || token === 'footwear') {
    return product.subcategory === 'Shoes' ? Math.max(best, 85) : 0;
  }
  if (token === 'book' || token === 'books') {
    return product.subcategory === 'Books' ? Math.max(best, 85) : 0;
  }
  if (token === 'furniture') {
    return ['Sofas', 'Beds', 'Chairs', 'Tables'].includes(product.subcategory) ? Math.max(best, 80) : 0;
  }
  if (token === 'clothing' || token === 'apparel') {
    return ['Shirts', 'T-shirts', 'Jeans', 'Dresses', 'Sarees', 'Kurtis'].includes(product.subcategory)
      ? Math.max(best, 75)
      : 0;
  }

  return best;
}

export function scoreProductForQuery(product: Product, rawQuery: string): number {
  const cleaned = normalize(rawQuery);
  if (!cleaned) return 1;

  const fullName = normalize(product.name);
  if (fullName === cleaned) return 500;
  if (fullName.includes(cleaned)) return 320;

  const tokens = cleaned
    .split(' ')
    .filter((token) => token.length > 0 && !STOP_WORDS.has(token));

  if (tokens.length === 0) return 1;

  let totalScore = 0;
  for (const token of tokens) {
    const score = scoreTokenMatch(token, product);
    if (score === 0) return 0;
    totalScore += score;
  }

  return totalScore + product.popularity * 0.1;
}

/**
 * Partial/OR scoring used strictly for smart same-category fallback when a
 * multi-word query (e.g., "red silk saree" or "sony headphones") has no exact
 * AND match, returning relevant alternatives rather than unrelated items.
 */
function scoreFallbackForQuery(product: Product, rawQuery: string): number {
  const cleaned = normalize(rawQuery);
  const tokens = cleaned
    .split(' ')
    .filter((token) => token.length > 0 && !STOP_WORDS.has(token));

  if (tokens.length === 0) return 0;

  let score = 0;
  for (const token of tokens) {
    const s = scoreTokenMatch(token, product);
    if (s >= 44) score += s;
  }
  return score;
}

export function sortProducts(products: Product[], sort: SortOption, query?: string): Product[] {
  const copy = [...products];
  switch (sort) {
    case 'price_asc':
      return copy.sort((a, b) => a.price - b.price);
    case 'price_desc':
      return copy.sort((a, b) => b.price - a.price);
    case 'rating':
      return copy.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
    case 'discount':
      return copy.sort(
        (a, b) =>
          getDiscountPercent(b.price, b.originalPrice) -
          getDiscountPercent(a.price, a.originalPrice)
      );
    case 'popularity':
      return copy.sort((a, b) => b.popularity - a.popularity || b.reviewCount - a.reviewCount);
    case 'relevance':
    default:
      if (query && query.trim()) {
        return copy.sort(
          (a, b) => scoreProductForQuery(b, query) - scoreProductForQuery(a, query)
        );
      }
      return copy.sort((a, b) => b.popularity - a.popularity);
  }
}

export function filterAndSearchProducts(products: Product[], filters: FilterState): Product[] {
  return searchProductsWithFallback(products, filters).results;
}

export interface SearchWithFallbackResult {
  results: Product[];
  isFallback: boolean;
  fallbackLabel?: string;
}

export function searchProductsWithFallback(
  products: Product[],
  filters: FilterState
): SearchWithFallbackResult {
  const trimmedQuery = filters.query.trim();

  const applyBaseFilters = (items: Product[]) =>
    items.filter((product) => {
      if (filters.category !== 'all' && product.category !== filters.category) {
        return false;
      }
      if (filters.subcategory && product.subcategory !== filters.subcategory) {
        return false;
      }
      if (filters.minRating > 0 && product.rating < filters.minRating) {
        return false;
      }
      if (filters.minDiscount > 0) {
        const disc = getDiscountPercent(product.price, product.originalPrice);
        if (disc < filters.minDiscount) return false;
      }
      if (filters.maxPrice > 0 && product.price > filters.maxPrice) {
        return false;
      }
      if (filters.inStockOnly && product.stock <= 0) {
        return false;
      }
      return true;
    });

  const baseMatched = applyBaseFilters(products);

  if (!trimmedQuery) {
    return {
      results: sortProducts(baseMatched, filters.sort),
      isFallback: false,
    };
  }

  // Primary: flexible AND match across name, brand, category, subcategory, tags & synonyms
  const exactMatched = baseMatched.filter((product) => scoreProductForQuery(product, trimmedQuery) > 0);
  if (exactMatched.length > 0) {
    return {
      results: sortProducts(exactMatched, filters.sort, trimmedQuery),
      isFallback: false,
    };
  }

  // Secondary fallback: if query matches products outside current filters or via partial OR tokens
  const poolForFallback = baseMatched.length > 0 ? baseMatched : products;
  const fallbackScored = poolForFallback
    .map((product) => ({product, score: scoreFallbackForQuery(product, trimmedQuery)}))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || b.product.popularity - a.product.popularity);

  if (fallbackScored.length > 0) {
    const topProduct = fallbackScored[0].product;
    // Keep related items within the same matched category so unrelated products never sneak in
    const sameCategory = fallbackScored
      .filter((entry) => entry.product.category === topProduct.category)
      .map((entry) => entry.product);

    return {
      results: sortProducts(sameCategory, filters.sort),
      isFallback: true,
      fallbackLabel: topProduct.subcategory || topProduct.category,
    };
  }

  return {
    results: [],
    isFallback: false,
  };
}

export interface SearchSuggestionResult {
  products: Product[];
  categories: Array<{categoryId: Exclude<CategoryId, 'all'>; label: string; subcategory?: string}>;
}

export function getSearchSuggestions(
  products: Product[],
  rawQuery: string
): SearchSuggestionResult {
  const q = normalize(rawQuery);
  if (!q) {
    return {products: [], categories: []};
  }

  const scoredProducts = products
    .map((product) => ({product, score: scoreProductForQuery(product, rawQuery)}))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map((entry) => entry.product);

  const matchingCategories: SearchSuggestionResult['categories'] = [];
  for (const cat of CATEGORIES) {
    if (cat.id === 'all') continue;
    const catName = normalize(cat.label);
    if (catName.includes(q)) {
      matchingCategories.push({categoryId: cat.id, label: cat.label});
    }
    for (const sub of cat.subcategories) {
      if (normalize(sub).includes(q) || getQueryTokenVariants(q).includes(normalize(sub))) {
        matchingCategories.push({
          categoryId: cat.id,
          label: `${sub} in ${cat.shortLabel}`,
          subcategory: sub,
        });
      }
    }
  }

  return {
    products: scoredProducts,
    categories: matchingCategories.slice(0, 4),
  };
}
