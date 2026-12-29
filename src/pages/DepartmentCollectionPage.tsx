import { useMemo, useState } from 'react';
import { ArrowLeft, Search } from 'lucide-react';
import { DEPARTMENT_CONFIGS, DepartmentKey, PRODUCTS } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { Reveal } from '../components/Reveal';

interface DepartmentCollectionPageProps {
  department: DepartmentKey;
}

const ACCESSORY_DEPARTMENTS: DepartmentKey[] = [
  'perfumes',
  'eyewear',
  'watches',
  'bags',
  'everyday-accessories',
];

export function DepartmentCollectionPage({ department }: DepartmentCollectionPageProps) {
  const { navigate } = useStore();
  const config = DEPARTMENT_CONFIGS[department];
  const [activeTab, setActiveTab] = useState('all');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'popular' | 'price-asc' | 'price-desc'>('newest');

  const departmentProducts = useMemo(() => {
    if (department === 'men') {
      return PRODUCTS.filter(
        (p) =>
          !p.testingOnly &&
          (p.department === 'men' || p.slug === 'mercer-commuter-backpack')
      );
    }
    if (department === 'women') {
      return PRODUCTS.filter(
        (p) =>
          !p.testingOnly &&
          (p.department === 'women' || p.slug === 'structured-calfskin-handbag')
      );
    }
    return PRODUCTS.filter((p) => !p.testingOnly && p.department === department);
  }, [department]);

  const testingProducts = useMemo(
    () => (department === 'men' ? PRODUCTS.filter((p) => p.testingOnly) : []),
    [department]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return departmentProducts
      .filter((p) => {
        if (activeTab !== 'all') {
          if (department === 'men' && activeTab === 'clothing') {
            if (
              p.subCategory !== 'clothing' &&
              p.subCategory !== 'outerwear' &&
              p.subCategory !== 'trousers'
            ) {
              return false;
            }
          } else if (department === 'men' && activeTab === 'bags') {
            if (p.department !== 'bags') return false;
          } else if (department === 'women' && activeTab === 'accessories') {
            if (p.department !== 'bags') return false;
          } else if (p.subCategory !== activeTab) {
            return false;
          }
        }
        if (q && !`${p.name} ${p.shortDesc} ${p.searchKeywords}`.toLowerCase().includes(q)) {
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
  }, [departmentProducts, activeTab, search, sortBy, department]);

  const showAccessoriesBack = ACCESSORY_DEPARTMENTS.includes(department);

  return (
    <div className="flex-1 max-w-7xl mx-auto w-full px-gutter-lg lg:px-gutter-2xl py-gutter-2xl">
      {showAccessoriesBack && (
        <button
          type="button"
          onClick={() => navigate('/accessories')}
          className="inline-flex items-center gap-gutter-xs font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant hover:text-light-on-surface mb-gutter-lg cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Accessories &amp; Lifestyle</span>
        </button>
      )}

      {/* Header */}
      <div className="ut-fade-up border-b border-light-outline-variant pb-gutter-xl mb-gutter-xl">
        <span className="font-label text-label-md uppercase tracking-widest text-light-on-surface-variant">
          {config.eyebrow}
        </span>
        <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface mt-gutter-xs">
          {config.title}
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant mt-gutter-xs max-w-2xl">
          {config.description}
        </p>
      </div>

      {/* Filter Tabs + Search & Sort */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md mb-gutter-xl">
        <div className="flex flex-wrap items-center gap-gutter-xs">
          {config.tabs.map((tab) => {
            const active = activeTab === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                aria-pressed={active}
                onClick={() => setActiveTab(tab.value)}
                className={`ut-btn px-gutter-md py-gutter-xs border font-label text-label-md uppercase tracking-wider whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'border-light-primary bg-light-primary text-light-on-primary'
                    : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-primary'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm">
          <div className="relative flex items-center flex-1 sm:flex-initial">
            <Search
              className="w-[18px] h-[18px] text-light-on-surface-variant absolute left-gutter-md pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={config.searchPlaceholder}
              className="w-full sm:w-64 bg-light-surface-container-lowest border border-light-outline-variant pl-gutter-2xl pr-gutter-md py-gutter-sm rounded-none font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none"
            />
          </div>
          <select
            aria-label="Sort products"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-gutter-sm rounded-none font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
          >
            <option value="newest">Newest Arrivals</option>
            <option value="popular">Popularity</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Product Grid */}
      {filtered.length === 0 ? (
        <div className="border border-light-outline-variant bg-light-surface-container-low p-gutter-2xl text-center">
          <p className="font-headline text-headline-sm text-light-on-surface">
            No items found in this selection.
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveTab('all');
              setSearch('');
            }}
            className="mt-gutter-md bg-light-primary text-light-on-primary px-gutter-xl py-gutter-sm font-label text-label-md uppercase tracking-widest cursor-pointer"
          >
            Show All
          </button>
        </div>
      ) : (
        <div
          className={`grid grid-cols-1 sm:grid-cols-2 ${
            filtered.length === 2 ? 'lg:grid-cols-2 max-w-4xl' : 'lg:grid-cols-4'
          } gap-gutter-lg items-stretch`}
        >
          {filtered.map((product, idx) => (
            <Reveal key={product.slug} delay={(idx % 4) * 70} className="h-full">
              <ProductCard product={product} variant="catalog" />
            </Reveal>
          ))}
        </div>
      )}

      {/* Men's QA Testing Products Section */}
      {testingProducts.length > 0 && (
        <Reveal className="mt-section border-t border-light-outline-variant pt-gutter-xl">
          <div className="mb-gutter-lg">
            <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
              Testing Only · Separate from Regular Catalog
            </span>
            <h2 className="font-headline text-headline-sm text-light-on-surface mt-gutter-xs">
              Checkout QA Items
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch">
            {testingProducts.map((product) => (
              <ProductCard key={product.slug} product={product} variant="catalog" />
            ))}
          </div>
        </Reveal>
      )}
    </div>
  );
}
