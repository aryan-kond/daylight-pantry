import { ChevronLeft, ChevronRight } from 'lucide-react';
import './Pagination.css';

type PaginationProps = {
  /** Current page, starting at 1 */
  page: number;
  pageCount: number;
  onChange: (page: number) => void;
  /** Accessible name for this pager, for example "Cart item pages" */
  label: string;
};

/** The first and last page, and the pages around the current one, with "…" where pages are skipped */
function getPages(page: number, count: number): (number | 'gap')[] {
  if (count <= 5) return Array.from({ length: count }, (_, index) => index + 1);

  const wanted = [1, count, page - 1, page, page + 1].filter((n) => n >= 1 && n <= count);
  const sorted = [...new Set(wanted)].sort((a, b) => a - b);

  const items: (number | 'gap')[] = [];
  sorted.forEach((n, index) => {
    if (index > 0 && n - sorted[index - 1] > 1) items.push('gap');
    items.push(n);
  });
  return items;
}

export default function Pagination({ page, pageCount, onChange, label }: PaginationProps) {
  return (
    <nav className="pagination" aria-label={label}>
      <button
        type="button"
        className="pagination__arrow"
        aria-label="Previous page"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        <ChevronLeft size={18} aria-hidden="true" />
      </button>

      <ul className="pagination__pages">
        {getPages(page, pageCount).map((item, index) =>
          item === 'gap' ? (
            <li key={`gap-${index}`} className="pagination__gap" aria-hidden="true">
              …
            </li>
          ) : (
            <li key={item}>
              <button
                type="button"
                className="pagination__page"
                aria-label={`Page ${item}`}
                aria-current={item === page ? 'page' : undefined}
                onClick={() => onChange(item)}
              >
                {item}
              </button>
            </li>
          ),
        )}
      </ul>

      <button
        type="button"
        className="pagination__arrow"
        aria-label="Next page"
        disabled={page >= pageCount}
        onClick={() => onChange(page + 1)}
      >
        <ChevronRight size={18} aria-hidden="true" />
      </button>
    </nav>
  );
}
