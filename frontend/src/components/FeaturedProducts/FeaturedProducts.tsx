import { Link } from 'react-router';
import { FEATURED_IDS, useProductStore } from '../../store/productStore';
import ProductGrid from '../ProductGrid/ProductGrid';
import SectionHeading from '../SectionHeading/SectionHeading';
import './FeaturedProducts.css';

export default function FeaturedProducts() {
  const products = useProductStore((state) => state.products);
  const featured = FEATURED_IDS.flatMap(
    (id) => products.find((product) => product.id === id) ?? [],
  );

  return (
    <section className="featured-products" aria-labelledby="featured-products-heading">
      <div className="featured-products__inner">
        <SectionHeading
          id="featured-products-heading"
          title="Featured products"
          subtitle="A few picks from the range to get you started."
        />

        <ProductGrid products={featured} columns={3} />

        <div className="featured-products__footer">
          <Link to="/products" className="button-secondary">
            Browse Everything
          </Link>
        </div>
      </div>
    </section>
  );
}
