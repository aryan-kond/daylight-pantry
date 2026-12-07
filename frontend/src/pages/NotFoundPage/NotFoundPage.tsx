import { Link } from 'react-router';
import PageHeading from '../../components/PageHeading/PageHeading';
import './NotFoundPage.css';

export default function NotFoundPage() {
  return (
    <div className="not-found">
      <p className="not-found__code" aria-hidden="true">
        404
      </p>

      <PageHeading
        title="Page not found"
        subtitle="The page you are looking for may have moved, or the address may have a typo."
      />

      <div className="not-found__actions">
        <Link to="/" className="button-primary">
          Back to home
        </Link>
        <Link to="/products" className="button-secondary">
          Browse products
        </Link>
      </div>

      <p className="not-found__links">
        Or try the <Link to="/journal">Goodness Journal</Link>, read{' '}
        <Link to="/our-story">our story</Link> or <Link to="/contact">contact us</Link>.
      </p>
    </div>
  );
}
