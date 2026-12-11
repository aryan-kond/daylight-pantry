import type { Product } from '../data/products';

export type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'name';

export const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: 'featured', label: 'Featured' },
  { key: 'price-asc', label: 'Price: low to high' },
  { key: 'price-desc', label: 'Price: high to low' },
  { key: 'name', label: 'Name: A to Z' },
];

/** Everything the search bar and the Products page filter by. It lives in the page address. */
export type Filters = {
  q: string;
  categories: string[];
  /** Highest price, or null for no limit */
  max: number | null;
  sort: SortKey;
};

export const NO_FILTERS: Filters = { q: '', categories: [], max: null, sort: 'featured' };

// Every search word must appear in the product name, category, description or net weight
export function matchesSearch(product: Product, query: string): boolean {
  const haystack =
    `${product.name} ${product.category} ${product.description} ${product.netWeight}`.toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .every((word) => haystack.includes(word));
}

/** Reads the filters from the page address, for example ?q=oat&category=Granola&max=400 */
export function readFilters(params: URLSearchParams): Filters {
  const sort = params.get('sort');
  const max = Number(params.get('max'));
  return {
    q: (params.get('q') ?? '').trim(),
    categories: (params.get('category') ?? '').split(',').filter(Boolean),
    max: Number.isFinite(max) && max > 0 ? max : null,
    sort: SORT_OPTIONS.some((option) => option.key === sort) ? (sort as SortKey) : 'featured',
  };
}

/** The opposite: turns filters into the part of the address after the "?". Empty when nothing is set. */
export function writeFilters(filters: Filters): string {
  const params = new URLSearchParams();
  if (filters.q) params.set('q', filters.q);
  if (filters.categories.length > 0) params.set('category', filters.categories.join(','));
  if (filters.max !== null) params.set('max', String(filters.max));
  if (filters.sort !== 'featured') params.set('sort', filters.sort);
  const text = params.toString();
  return text ? `?${text}` : '';
}

/** How many filters are on, not counting the search text */
export function countActiveFilters(filters: Filters): number {
  return (
    filters.categories.length +
    (filters.max !== null ? 1 : 0) +
    (filters.sort !== 'featured' ? 1 : 0)
  );
}

export function applyFilters(products: Product[], filters: Filters): Product[] {
  const filtered = products.filter(
    (product) =>
      (!filters.q || matchesSearch(product, filters.q)) &&
      (filters.categories.length === 0 || filters.categories.includes(product.category)) &&
      (filters.max === null || product.price <= filters.max),
  );

  switch (filters.sort) {
    case 'price-asc':
      return [...filtered].sort((a, b) => a.price - b.price);
    case 'price-desc':
      return [...filtered].sort((a, b) => b.price - a.price);
    case 'name':
      return [...filtered].sort((a, b) => a.name.localeCompare(b.name));
    default:
      return filtered;
  }
}

/** The lowest and highest price, rounded to tens, for the price slider */
export function priceRange(products: Product[]): { min: number; max: number } {
  if (products.length === 0) return { min: 0, max: 0 };
  const prices = products.map((product) => product.price);
  return {
    min: Math.floor(Math.min(...prices) / 10) * 10,
    max: Math.ceil(Math.max(...prices) / 10) * 10,
  };
}
