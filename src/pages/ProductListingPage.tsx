import { useEffect, useMemo, useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { PRODUCTS } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { Reveal } from '../components/Reveal';

const CATEGORIES = [
  { value: 'all', label: 'All Categories' },
  { value: 'women', label: 'Women' },
  { value: 'men', label: 'Men' },
  { value: 'shoes', label: 'Shoes' },
  { value: 'accessories', label: 'Accessories' },
];

const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

const COLORS = [
  { value: 'all', label: 'All Colors', hex: '' },
  { value: 'charcoal', label: 'Charcoal Black', hex: '#1A1C1B' },
  { value: 'black', label: 'Black', hex: '#111111' },
  { value: 'olive', label: 'Olive', hex: '#55604A' },
  { value: 'beige', label: 'Subtle Beige', hex: '#D0C5B8' },
  { value: 'grey', label: 'Light Grey', hex: '#E3E2E0' },
  { value: 'white', label: 'White', hex: '#FFFFFF' },
  { value: 'light-blue', label: 'Light Blue', hex: '#BFD4E8' },
  { value: 'navy', label: 'Deep Navy Blue', hex: '#1E3456' },
];

const PRICES = [
  { value: 'all', label: 'All Prices' },
  { value: 'under-15000', label: 'Under ₹15,000' },
  { value: '15000-30000', label: '₹15,000 – ₹30,000' },
  { value: 'over-30000', label: '₹30,000+' },
];

export function ProductListingPage() {
  const { query } = useStore();
  const initialSearch = useMemo(() => {
    const params = new URLSearchParams(query);
    return params.get('q') ?? '';
  }, [query]);

  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState('all');
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [color, setColor] = useState('all');
  const [priceRange, setPriceRange] = useState('all');
  const [sortBy, setSortBy] = useState<'newest' | 'popular' | 'price-asc' | 'price-desc'>('newest');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    if (initialSearch) setSearch(initialSearch);
  }, [initialSearch]);

  const regularProducts = useMemo(() => PRODUCTS.filter((p) => !p.testingOnly), []);
  const testingProducts = useMemo(() => PRODUCTS.filter((p) => p.testingOnly), []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return regularProducts
      .filter((p) => {
        if (category !== 'all' && p.category !== category) return false;
        if (color !== 'all' && p.colorKey !== color && !p.colors.some((c) => c.key === color)) {
          return false;
        }
        if (selectedSize && !p.sizes.includes(selectedSize) && !p.sizes.includes('One Size')) {
          return false;
        }
        if (priceRange === 'under-15000' && p.price >= 15000) return false;
        if (priceRange === '15000-30000' && (p.price < 15000 || p.price > 30000)) return false;
        if (priceRange === 'over-30000' && p.price <= 30000) return false;
        if (
          q &&
          !`${p.name} ${p.shortDesc} ${p.searchKeywords}`.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.price - b.price;
        if (sortBy === 'price-desc') return b.price - a.price;
        if (sortBy === 'popular') return b.popularity - a.popularity;
        return b.newest - a.newest;
      });
  }, [regularProducts, search, category, selectedSize, color, priceRange, sortBy]);

  const clearFilters = () => {
    setSearch('');
    setCategory('all');
    setSelectedSize(null);
    setColor('all');
    setPriceRange('all');
  };

  return (
    <div className="flex-1 max-w-7xl mx-auto w-full px-gutter-lg lg:px-gutter-2xl py-gutter-2xl">
      {/* Page Title & Search / Sort Toolbar */}
      <div className="ut-fade-up flex flex-col gap-gutter-lg border-b border-light-outline-variant pb-gutter-xl mb-gutter-xl">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
          <div>
            <span className="font-label text-label-md uppercase tracking-widest text-light-on-surface-variant">
              Autumn / Winter 2026
            </span>
            <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface mt-gutter-xs">
              All Collections
            </h1>
          </div>
          <p className="font-body text-body-md text-light-on-surface-variant tabular-nums">
            Showing {filtered.length} {filtered.length === 1 ? 'piece' : 'pieces'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-md items-end">
          <div className="md:col-span-6">
            <label className="relative flex items-center">
              <span className="sr-only">Search Collection</span>
              <Search
                className="w-[18px] h-[18px] text-light-on-surface-variant absolute left-gutter-md pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search wool coats, cashmere, boots..."
                className="w-full bg-light-surface-container-lowest border border-light-outline-variant pl-gutter-2xl pr-gutter-md py-gutter-sm rounded-none font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none"
              />
            </label>
          </div>

          <div className="md:col-span-6 flex flex-wrap items-center justify-between md:justify-end gap-gutter-sm">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen((o) => !o)}
              className="ut-btn lg:hidden inline-flex items-center justify-center gap-gutter-xs border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface px-gutter-md py-gutter-sm rounded-none hover:border-light-primary font-label text-label-lg uppercase tracking-wider"
            >
              <SlidersHorizontal className="w-[18px] h-[18px]" />
              <span>Filters</span>
            </button>

            <div className="flex items-center gap-gutter-sm min-w-0">
              <label
                htmlFor="pl-sort"
                className="font-label text-label-md uppercase tracking-wider text-light-on-surface-variant whitespace-nowrap"
              >
                Sort by
              </label>
              <select
                id="pl-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="min-w-0 bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-gutter-sm rounded-none font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
              >
                <option value="newest">Newest Arrivals</option>
                <option value="popular">Popularity</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Main Catalog Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl">
        {/* Filters Sidebar */}
        <aside
          className={`${mobileFiltersOpen ? 'block' : 'hidden'} lg:block lg:col-span-3`}
        >
          <div className="flex flex-col gap-gutter-xl">
            <div className="border-b border-light-outline-variant pb-gutter-lg">
              <h2 className="font-label text-label-md uppercase tracking-widest text-light-on-surface mb-gutter-md">
                Category
              </h2>
              <div className="flex flex-col gap-gutter-sm">
                {CATEGORIES.map((c) => (
                  <label key={c.value} className="inline-flex items-center gap-gutter-sm cursor-pointer">
                    <input
                      type="radio"
                      name="category"
                      value={c.value}
                      checked={category === c.value}
                      onChange={() => setCategory(c.value)}
                      className="accent-charcoal w-4 h-4"
                    />
                    <span className="font-body text-body-md text-light-on-surface">
                      {c.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div className="border-b border-light-outline-variant pb-gutter-lg">
              <h2 className="font-label text-label-md uppercase tracking-widest text-light-on-surface mb-gutter-md">
                Size
              </h2>
              <div className="flex flex-wrap gap-gutter-sm">
                {SIZES.map((s) => {
                  const active = selectedSize === s;
                  return (
                    <button
                      key={s}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedSize(active ? null : s)}
                      className={`ut-btn px-gutter-md py-gutter-xs border font-label text-label-md cursor-pointer ${
                        active
                          ? 'border-light-primary bg-light-primary text-light-on-primary'
                          : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-primary'
                      }`}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-b border-light-outline-variant pb-gutter-lg">
              <h2 className="font-label text-label-md uppercase tracking-widest text-light-on-surface mb-gutter-md">
                Color
              </h2>
              <div className="flex flex-col gap-gutter-sm">
                {COLORS.map((c) => (
                  <label key={c.value} className="inline-flex items-center gap-gutter-sm cursor-pointer">
                    <input
                      type="radio"
                      name="color"
                      value={c.value}
                      checked={color === c.value}
                      onChange={() => setColor(c.value)}
                      className="accent-charcoal w-4 h-4"
                    />
                    {c.hex && (
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-light-outline-variant"
                        style={{ backgroundColor: c.hex }}
                      />
                    )}
                    <span className="font-body text-body-md text-light-on-surface">
                      {c.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div className="border-b border-light-outline-variant pb-gutter-lg">
              <h2 className="font-label text-label-md uppercase tracking-widest text-light-on-surface mb-gutter-md">
                Price
              </h2>
              <div className="flex flex-col gap-gutter-sm">
                {PRICES.map((p) => (
                  <label key={p.value} className="inline-flex items-center gap-gutter-sm cursor-pointer">
                    <input
                      type="radio"
                      name="price"
                      value={p.value}
                      checked={priceRange === p.value}
                      onChange={() => setPriceRange(p.value)}
                      className="accent-charcoal w-4 h-4"
                    />
                    <span className="font-body text-body-md text-light-on-surface">
                      {p.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {(category !== 'all' || selectedSize || color !== 'all' || priceRange !== 'all' || search) && (
              <button
                type="button"
                onClick={clearFilters}
                className="self-start font-label text-label-sm uppercase tracking-widest text-light-on-surface border-b border-light-primary pb-0.5 hover:text-light-secondary cursor-pointer"
              >
                Reset All Filters
              </button>
            )}
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9 flex flex-col gap-section">
          {filtered.length === 0 ? (
            <div className="border border-light-outline-variant bg-light-surface-container-low p-gutter-2xl text-center">
              <p className="font-headline text-headline-sm text-light-on-surface">
                No pieces match your current filters.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-gutter-lg bg-light-primary text-light-on-primary px-gutter-xl py-gutter-sm font-label text-label-md uppercase tracking-widest hover:bg-light-primary-container transition-colors cursor-pointer"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
              {filtered.map((product, idx) => (
                <Reveal key={product.slug} delay={(idx % 6) * 55} className="h-full">
                  <ProductCard product={product} variant="catalog" />
                </Reveal>
              ))}
            </div>
          )}

          {/* Testing-Only QA Products Section (preserved from Stitch export) */}
          <Reveal className="border-t border-light-outline-variant pt-gutter-xl">
            <div className="mb-gutter-lg">
              <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
                Testing Only · Separate from Regular Catalog
              </span>
              <h2 className="font-headline text-headline-sm text-light-on-surface mt-gutter-xs">
                Checkout Verification Items
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
              {testingProducts.map((product) => (
                <ProductCard key={product.slug} product={product} variant="catalog" />
              ))}
            </div>
          </Reveal>
        </div>
      </div>
    </div>
  );
}
