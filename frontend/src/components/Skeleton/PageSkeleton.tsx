import './Skeleton.css';

/** Shown while a page is loading: a title, a line of text and three blocks */
export default function PageSkeleton() {
  return (
    <div className="skeleton-page" role="status" aria-busy="true">
      <span className="sr-only">Loading page</span>

      <div className="skeleton-page__heading" aria-hidden="true">
        <span className="skeleton skeleton--title" />
        <span className="skeleton skeleton--subtitle" />
      </div>

      <div className="skeleton-page__blocks" aria-hidden="true">
        {[0, 1, 2].map((index) => (
          <span key={index} className="skeleton skeleton--block" />
        ))}
      </div>
    </div>
  );
}
