import { Link, useSearchParams } from 'react-router';
import type { Product } from '../../data/products';
import { useProductStore } from '../../store/productStore';
import { DELIVERY_FEE, FREE_DELIVERY_FROM } from '../../utils/cartPricing';
import { formatPrice } from '../../utils/formatPrice';
import PageHeading from '../../components/PageHeading/PageHeading';
import ProductGrid from '../../components/ProductGrid/ProductGrid';
import ProductGridSkeleton from '../../components/Skeleton/ProductGridSkeleton';
import './ProductsPage.css';

// Every search word must appear in the product name, category, description or net weight
function matchesSearch(product: Product, query: string): boolean {
  const haystack =
    `${product.name} ${product.category} ${product.description} ${product.netWeight}`.toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .every((word) => haystack.includes(word));
}

export default function ProductsPage() {
  const [searchParams] = useSearchParams();
  const query = (searchParams.get('q') ?? '').trim();

  const products = useProductStore((state) => state.products);
  const status = useProductStore((state) => state.status);
  const error = useProductStore((state) => state.error);
  const loadProducts = useProductStore((state) => state.loadProducts);

  const results = query ? products.filter((product) => matchesSearch(product, query)) : products;
  const countLabel = `${results.length} ${results.length === 1 ? 'product' : 'products'}`;

  return (
    <div className="products-page">
      <PageHeading
        title={query ? 'Search results' : 'Products'}
        subtitle={
          status === 'ready' ? (query ? `${countLabel} for “${query}”` : countLabel) : undefined
        }
      >
        <p className="products-page__info">
          Delivery is {formatPrice(DELIVERY_FEE)}, and free on orders from{' '}
          {formatPrice(FREE_DELIVERY_FROM)}.
        </p>
        {query && (
          <Link to="/products" className="products-page__clear">
            Clear search
          </Link>
        )}
      </PageHeading>

      {status === 'loading' ? (
        <ProductGridSkeleton count={8} />
      ) : status === 'error' ? (
        <div className="products-page__empty">
          <p className="products-page__empty-text">{error}</p>
          <button type="button" className="button-primary" onClick={() => void loadProducts()}>
            Try again
          </button>
        </div>
      ) : results.length > 0 ? (
        <ProductGrid products={results} columns={4} />
      ) : (
        <div className="products-page__empty">
          <p className="products-page__empty-text">
            No products match “{query}”. Try another word, such as oat, granola or almond.
          </p>
          <Link to="/products" className="button-primary">
            View all products
          </Link>
        </div>
      )}
    </div>
  );
}
