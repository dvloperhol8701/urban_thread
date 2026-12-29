import { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { PRODUCTS, STITCH_IMAGES } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { Reveal } from '../components/Reveal';

const SUB_DEPARTMENTS = [
  {
    label: 'Perfumes & Fragrances',
    path: '/perfumes',
    image: STITCH_IMAGES.perfumeMen,
  },
  {
    label: 'Eyewear',
    path: '/eyewear',
    image: STITCH_IMAGES.eyewearAviator,
  },
  {
    label: 'Watches',
    path: '/watches',
    image: STITCH_IMAGES.watchMen,
  },
  {
    label: 'Bags & Backpacks',
    path: '/bags',
    image: STITCH_IMAGES.bagHandbag,
  },
  {
    label: 'Everyday Accessories',
    path: '/everyday-accessories',
    image: STITCH_IMAGES.walletBelt,
  },
];

export function AccessoriesHubPage() {
  const { navigate } = useStore();
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'popular' | 'price-asc' | 'price-desc'>('newest');

  const highlights = useMemo(() => {
    const q = search.trim().toLowerCase();
    return PRODUCTS.filter((p) => p.accessoryHighlight)
      .filter((p) =>
        !q ? true : `${p.name} ${p.shortDesc} ${p.searchKeywords}`.toLowerCase().includes(q)
      )
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.price - b.price;
        if (sortBy === 'price-desc') return b.price - a.price;
        if (sortBy === 'popular') return b.popularity - a.popularity;
        return b.newest - a.newest;
      });
  }, [search, sortBy]);

  return (
    <div className="flex-1 max-w-7xl mx-auto w-full px-gutter-lg lg:px-gutter-2xl py-gutter-2xl">
      {/* Header */}
      <div className="ut-fade-up border-b border-light-outline-variant pb-gutter-xl mb-gutter-xl">
        <span className="font-label text-label-md uppercase tracking-widest text-light-on-surface-variant">
          Expanded Department
        </span>
        <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface mt-gutter-xs">
          Accessories &amp; Lifestyle
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant mt-gutter-xs max-w-2xl">
          Explore five curated lifestyle departments—from botanical fragrances and titanium eyewear to Swiss-movement timepieces, architectural bags, and everyday leather goods.
        </p>
      </div>

      {/* 5 Dedicated Sub-Category Entry Cards */}
      <section className="mb-section">
        <h2 className="font-label text-label-md uppercase tracking-widest text-light-on-surface-variant mb-gutter-md">
          Explore Departments
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-gutter-md">
          {SUB_DEPARTMENTS.map((dept, idx) => (
            <Reveal key={dept.path} delay={idx * 70} className="h-full">
              <button
                type="button"
                onClick={() => navigate(dept.path)}
                className="ut-card group flex flex-col w-full h-full bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-primary text-left cursor-pointer"
              >
                <div className="aspect-[3/4] w-full overflow-hidden bg-light-surface-container-low">
                  <ImageWithFallback
                    src={dept.image}
                    alt={dept.label}
                    className="w-full h-full object-cover transition-transform duration-image-hover ease-image-hover group-hover:scale-[1.04]"
                  />
                </div>
                <div className="p-gutter-md flex items-center justify-between gap-gutter-xs w-full">
                  <span className="font-title text-title-sm text-light-on-surface">
                    {dept.label}
                  </span>
                  <ArrowRight className="w-[18px] h-[18px] shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
                </div>
              </button>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Search & Featured Accessories Grid */}
      <section>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md mb-gutter-xl">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            All Accessories Highlights
          </h2>
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <div className="relative flex items-center">
              <Search
                className="w-[18px] h-[18px] text-light-on-surface-variant absolute left-gutter-md pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search fragrances, watches, bags..."
                className="bg-light-surface-container-lowest border border-light-outline-variant pl-gutter-2xl pr-gutter-md py-gutter-sm rounded-none font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none"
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

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch">
          {highlights.map((product, idx) => (
            <Reveal key={product.slug} delay={idx * 75} className="h-full">
              <ProductCard product={product} variant="catalog" />
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  );
}
