import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type CSSProperties,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router';
import { Search } from 'lucide-react';
import type { Product } from '../../data/products';
import { useProductStore } from '../../store/productStore';
import { formatPrice } from '../../utils/formatPrice';
import {
  NO_FILTERS,
  SORT_OPTIONS,
  countActiveFilters,
  matchesSearch,
  priceRange,
  readFilters,
  writeFilters,
  type Filters,
} from '../../utils/productFilters';
import CheckIcon from '../CheckIcon/CheckIcon';
import Select from '../Select/Select';
import FilterIcon from './FilterIcon';
import './SearchBar.css';

const POPULAR = ['Granola', 'Oat bar', 'Almonds', 'Peanut butter', 'Trail mix'];

type SearchBarProps = {
  /** True while the phone search card is open: puts the cursor in the field */
  focusNow?: boolean;
  /** Called after a search, so the phone search card can close */
  onDone?: () => void;
};

/** The header search: live suggestions, plus a filter panel (category, price, sort) */
export default function SearchBar({ focusNow = false, onDone }: SearchBarProps) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [searchParams] = useSearchParams();
  const products = useProductStore((state) => state.products);
  const baseId = useId();

  const onProducts = pathname === '/products';
  // The filters live in the address of the Products page
  const filters = useMemo(
    () => (onProducts ? readFilters(searchParams) : NO_FILTERS),
    [onProducts, searchParams],
  );

  const range = useMemo(() => priceRange(products), [products]);
  const maxValue = filters.max ?? range.max;

  const [text, setText] = useState(filters.q);
  const [syncedQuery, setSyncedQuery] = useState(filters.q);
  const [priceDraft, setPriceDraft] = useState(maxValue);
  const [syncedMax, setSyncedMax] = useState(maxValue);
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // If the address changes from outside (for example "Clear search"), the field and slider follow
  if (filters.q !== syncedQuery) {
    setSyncedQuery(filters.q);
    if (filters.q !== text.trim()) setText(filters.q);
  }
  if (maxValue !== syncedMax) {
    setSyncedMax(maxValue);
    setPriceDraft(maxValue);
  }

  const query = text.trim();
  const matches = useMemo(
    () => (query ? products.filter((product) => matchesSearch(product, query)).slice(0, 5) : []),
    [products, query],
  );
  const categories = useMemo(
    () => Array.from(new Set(products.map((product) => product.category))),
    [products],
  );
  const activeCount = countActiveFilters(filters);
  const sortLabel = SORT_OPTIONS.find((option) => option.key === filters.sort)?.label ?? 'Featured';
  const fill =
    range.max > range.min ? ((priceDraft - range.min) / (range.max - range.min)) * 100 : 100;

  // Changes some of the filters and shows the Products page with them
  const pushFilters = useCallback(
    (patch: Partial<Filters>) => {
      navigate(
        { pathname: '/products', search: writeFilters({ ...filters, ...patch }) },
        { replace: onProducts },
      );
    },
    [filters, navigate, onProducts],
  );

  // Live search: on the Products page, the results follow the typing
  useEffect(() => {
    if (!onProducts) return;
    const next = text.trim();
    if (next === filters.q) return;
    const timer = setTimeout(() => pushFilters({ q: next }), 250);
    return () => clearTimeout(timer);
  }, [text, onProducts, filters.q, pushFilters]);

  // The price slider moves freely. The results follow shortly after it rests, so it stays smooth.
  useEffect(() => {
    if (priceDraft === maxValue) return;
    const timer = setTimeout(
      () => pushFilters({ max: priceDraft >= range.max ? null : priceDraft }),
      200,
    );
    return () => clearTimeout(timer);
  }, [priceDraft, maxValue, range.max, pushFilters]);

  // The phone search card puts the cursor in the field when it opens
  useEffect(() => {
    if (focusNow) inputRef.current?.focus();
  }, [focusNow]);

  // A click outside closes the suggestions and the filter panel
  useEffect(() => {
    if (!suggestOpen && !filtersOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setSuggestOpen(false);
        setFiltersOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [suggestOpen, filtersOpen]);

  const closeAll = () => {
    setSuggestOpen(false);
    setFiltersOpen(false);
  };

  const goSearch = (value: string) => {
    const next = value.trim();
    closeAll();
    if (!next && !onProducts) {
      inputRef.current?.focus();
      return;
    }
    pushFilters({ q: next });
    onDone?.();
  };

  const openProduct = (product: Product) => {
    setText(product.name);
    closeAll();
    navigate(
      { pathname: '/products', search: writeFilters({ ...NO_FILTERS, q: product.name }) },
      { replace: onProducts },
    );
    onDone?.();
  };

  // Pressing Enter (or "search" on a phone keyboard) still works
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    goSearch(text);
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setText(event.target.value);
    setActiveIndex(-1);
    setSuggestOpen(true);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      closeAll();
      return;
    }
    // The rows are the matching products, then "See all results"
    const rowCount = query ? matches.length + 1 : 0;
    if (rowCount === 0) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setSuggestOpen(true);
      setActiveIndex((index) => (index + 1) % rowCount);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((index) => (index <= 0 ? rowCount - 1 : index - 1));
    } else if (event.key === 'Enter' && activeIndex >= 0 && activeIndex < matches.length) {
      event.preventDefault();
      openProduct(matches[activeIndex]);
    }
  };

  const toggleCategory = (category: string) => {
    pushFilters({
      categories: filters.categories.includes(category)
        ? filters.categories.filter((item) => item !== category)
        : [...filters.categories, category],
    });
  };

  return (
    <div className="search-bar" ref={rootRef}>
      <form role="search" onSubmit={handleSubmit}>
        <div className="site-header__search-field">
          <Search size={18} className="search-bar__icon" aria-hidden="true" />
          <label htmlFor={`${baseId}-input`} className="sr-only">
            Search products
          </label>
          <input
            ref={inputRef}
            id={`${baseId}-input`}
            type="search"
            role="combobox"
            aria-expanded={suggestOpen}
            aria-controls={`${baseId}-list`}
            aria-autocomplete="list"
            aria-activedescendant={
              query && activeIndex >= 0 ? `${baseId}-option-${activeIndex}` : undefined
            }
            enterKeyHint="search"
            autoComplete="off"
            placeholder="Search products"
            className="site-header__search-input search-bar__input"
            value={text}
            onChange={handleChange}
            onFocus={() => {
              setSuggestOpen(true);
              setFiltersOpen(false);
            }}
            onKeyDown={handleKeyDown}
          />

          <button
            type="button"
            className="search-bar__filter-button"
            aria-label={activeCount > 0 ? `Filters, ${activeCount} on` : 'Filters'}
            aria-expanded={filtersOpen}
            aria-controls={`${baseId}-filters`}
            onClick={() => {
              setFiltersOpen((open) => !open);
              setSuggestOpen(false);
            }}
          >
            <FilterIcon size={18} aria-hidden="true" />
            {activeCount > 0 && (
              <span className="search-bar__badge tabular" aria-hidden="true">
                {activeCount}
              </span>
            )}
          </button>
        </div>
      </form>

      {/* Suggestions: popular searches, or the products that match what is typed */}
      {suggestOpen && (
        <div
          id={`${baseId}-list`}
          className="search-bar__dropdown"
          role="listbox"
          aria-label="Suggestions"
          onMouseDown={(event) => event.preventDefault()}
        >
          {query ? (
            <>
              {matches.map((product, index) => (
                <div
                  key={product.id}
                  id={`${baseId}-option-${index}`}
                  role="option"
                  aria-selected={activeIndex === index}
                  className={`search-bar__option ${activeIndex === index ? 'search-bar__option--active' : ''}`}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => openProduct(product)}
                >
                  <img
                    src={product.image}
                    alt=""
                    width={40}
                    height={40}
                    className="search-bar__thumb"
                  />
                  <span className="search-bar__option-text">
                    <span className="search-bar__option-name">{product.name}</span>
                    <span className="search-bar__option-meta">{product.category}</span>
                  </span>
                  <span className="search-bar__option-price tabular">
                    {formatPrice(product.price)}
                  </span>
                </div>
              ))}

              {matches.length === 0 ? (
                <p className="search-bar__empty">No products match “{query}”.</p>
              ) : (
                <div
                  id={`${baseId}-option-${matches.length}`}
                  role="option"
                  aria-selected={activeIndex === matches.length}
                  className="search-bar__option search-bar__option--all"
                  onClick={() => goSearch(query)}
                >
                  <span>See all results for “{query}”</span>
                </div>
              )}
            </>
          ) : (
            <div className="search-bar__popular">
              <p className="search-bar__label">Popular searches</p>
              <div className="search-bar__chips">
                {POPULAR.map((word) => (
                  <button
                    key={word}
                    type="button"
                    className="filter-chip"
                    onClick={() => goSearch(word)}
                  >
                    {word}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Filters: they apply right away, no Apply button */}
      {filtersOpen && (
        <div
          id={`${baseId}-filters`}
          className="search-bar__panel"
          role="dialog"
          aria-label="Filters"
        >
          <div className="search-bar__panel-head">
            <p className="search-bar__panel-title">Filters</p>
            {activeCount > 0 && (
              <button
                type="button"
                className="search-bar__clear"
                onClick={() => pushFilters({ categories: [], max: null, sort: 'featured' })}
              >
                Clear all
              </button>
            )}
          </div>

          <div className="search-bar__section">
            <p className="search-bar__label">Category</p>
            <div className="search-bar__chips">
              {categories.map((category) => {
                const selected = filters.categories.includes(category);
                return (
                  <button
                    key={category}
                    type="button"
                    className="filter-chip"
                    aria-pressed={selected}
                    onClick={() => toggleCategory(category)}
                  >
                    {selected && <CheckIcon size={16} />}
                    {category}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="search-bar__section">
            <label htmlFor={`${baseId}-price`} className="search-bar__label">
              Price up to <span className="tabular">{formatPrice(priceDraft)}</span>
            </label>
            <input
              id={`${baseId}-price`}
              type="range"
              min={range.min}
              max={range.max}
              step={10}
              value={priceDraft}
              className="search-bar__slider"
              style={{ '--fill': `${fill}%` } as CSSProperties}
              onChange={(event) => setPriceDraft(Number(event.target.value))}
            />
          </div>

          <div className="search-bar__section">
            <label htmlFor={`${baseId}-sort`} className="search-bar__label">
              Sort by
            </label>
            <Select
              id={`${baseId}-sort`}
              value={sortLabel}
              options={SORT_OPTIONS.map((option) => option.label)}
              placeholder="Sort by"
              onChange={(label) => {
                const option = SORT_OPTIONS.find((item) => item.label === label);
                if (option) pushFilters({ sort: option.key });
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
