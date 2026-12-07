import './Skeleton.css';

type ProductGridSkeletonProps = {
  /** How many placeholder cards to show */
  count?: number;
};

/** Placeholder cards shown while products load */
export default function ProductGridSkeleton({ count = 8 }: ProductGridSkeletonProps) {
  return (
    <div role="status" aria-busy="true">
      <span className="sr-only">Loading products</span>

      <ul className="skeleton-grid" aria-hidden="true">
        {Array.from({ length: count }, (_, index) => (
          <li key={index} className="skeleton-card">
            <span className="skeleton skeleton-card__image" />
            <div className="skeleton-card__body">
              <span className="skeleton skeleton--line skeleton--short" />
              <span className="skeleton skeleton--line skeleton--medium" />
              <span className="skeleton skeleton--line" />
              <span className="skeleton skeleton--price" />
              <span className="skeleton skeleton--button" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
