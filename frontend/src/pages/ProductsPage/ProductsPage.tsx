import { Link, useNavigate, useSearchParams } from 'react-router';
import { X } from 'lucide-react';
import { useProductStore } from '../../store/productStore';
import { DELIVERY_FEE, FREE_DELIVERY_FROM } from '../../utils/cartPricing';
import { formatPrice } from '../../utils/formatPrice';
import {
  SORT_OPTIONS,
  applyFilters,
  readFilters,
  writeFilters,
  type Filters,
} from '../../utils/productFilters';
import PageHeading from '../../components/PageHeading/PageHeading';
import ProductGrid from '../../components/ProductGrid/ProductGrid';
import ProductGridSkeleton from '../../components/Skeleton/ProductGridSkeleton';
import './ProductsPage.css';

export default function ProductsPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const filters = readFilters(searchParams);

  const products = useProductStore((state) => state.products);
  const status = useProductStore((state) => state.status);
  const error = useProductStore((state) => state.error);
  const loadProducts = useProductStore((state) => state.loadProducts);

  const results = applyFilters(products, filters);
  const countLabel = `${results.length} ${results.length === 1 ? 'product' : 'products'}`;

  // Changes some filters and keeps the rest. The search bar uses the same address.
  const update = (patch: Partial<Filters>) => {
    navigate(
      { pathname: '/products', search: writeFilters({ ...filters, ...patch }) },
      { replace: true },
    );
  };

  // One removable pill for each filter that is on
  const activeChips = [
    ...filters.categories.map((category) => ({
      key: `category-${category}`,
      label: category,
      remove: () => update({ categories: filters.categories.filter((item) => item !== category) }),
    })),
    ...(filters.max !== null
      ? [
          {
            key: 'max',
            label: `Up to ${formatPrice(filters.max)}`,
            remove: () => update({ max: null }),
          },
        ]
      : []),
    ...(filters.sort !== 'featured'
      ? [
          {
            key: 'sort',
            label: SORT_OPTIONS.find((option) => option.key === filters.sort)?.label ?? '',
            remove: () => update({ sort: 'featured' }),
          },
        ]
      : []),
  ];

  return (
    <div className="products-page">
      <PageHeading
        title={filters.q ? 'Search results' : 'Products'}
        subtitle={
          status === 'ready'
            ? filters.q
              ? `${countLabel} for “${filters.q}”`
              : countLabel
            : undefined
        }
      >
        <p className="products-page__info">
          Delivery is {formatPrice(DELIVERY_FEE)}, and free on orders from{' '}
          {formatPrice(FREE_DELIVERY_FROM)}.
        </p>
        {filters.q && (
          <Link
            to={{ pathname: '/products', search: writeFilters({ ...filters, q: '' }) }}
            className="products-page__clear"
          >
            Clear search
          </Link>
        )}
      </PageHeading>

      {status === 'ready' && activeChips.length > 0 && (
        <div className="products-page__active" aria-label="Active filters">
          {activeChips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              className="products-page__chip"
              aria-label={`Remove filter: ${chip.label}`}
              onClick={chip.remove}
            >
              {chip.label}
              <X size={14} aria-hidden="true" />
            </button>
          ))}
          <button
            type="button"
            className="products-page__clear"
            onClick={() => update({ categories: [], max: null, sort: 'featured' })}
          >
            Clear filters
          </button>
        </div>
      )}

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
            No products match
            {filters.q ? ` “${filters.q}”` : ''}
            {activeChips.length > 0 ? ' with these filters' : ''}. Try different words or clear the
            filters.
          </p>
          <button type="button" className="button-primary" onClick={() => navigate('/products')}>
            Clear search and filters
          </button>
        </div>
      )}
    </div>
  );
}
