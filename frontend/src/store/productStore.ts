import { create } from 'zustand';
import { ApiError, apiRequest } from '../api/client';
import { FEATURED_PRODUCTS, PRODUCTS as LOCAL_PRODUCTS, type Product } from '../data/products';

// What the server sends: the same as a product, but without the photo
type ApiProduct = Omit<Product, 'image'>;

// The photos are files in the website, so they are found by product id
const IMAGE_BY_ID = new Map(LOCAL_PRODUCTS.map((product) => [product.id, product.image]));

/** The ids of the products shown on the home page, in order */
export const FEATURED_IDS = FEATURED_PRODUCTS.map((product) => product.id);

type ProductState = {
  products: Product[];
  status: 'loading' | 'ready' | 'error';
  error: string | null;
  loadProducts: () => Promise<void>;
};

export const useProductStore = create<ProductState>()((set) => ({
  // The website's own copy is shown until the server answers, so nothing is ever empty
  products: LOCAL_PRODUCTS,
  status: 'loading',
  error: null,

  loadProducts: async () => {
    set({ status: 'loading', error: null });
    try {
      const data = await apiRequest<ApiProduct[]>('/api/products');
      // A product from the database needs a photo in the website, so ones without are skipped
      const products = data
        .filter((product) => IMAGE_BY_ID.has(product.id))
        .map((product) => ({ ...product, image: IMAGE_BY_ID.get(product.id) as string }));
      set({ products, status: 'ready' });
    } catch (error) {
      set({
        status: 'error',
        error: error instanceof ApiError ? error.message : 'Could not load the products.',
      });
    }
  },
}));
