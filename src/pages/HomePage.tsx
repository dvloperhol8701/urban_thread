import React, { useState } from 'react';
import { ArrowRight, Check, Loader2 } from 'lucide-react';
import { PRODUCTS, STITCH_IMAGES } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { Reveal } from '../components/Reveal';

const CATEGORIES = [
  {
    label: 'Men',
    path: '/men',
    image: STITCH_IMAGES.catMen,
    alt: 'Menswear tailored charcoal blazer',
  },
  {
    label: 'Women',
    path: '/women',
    image: STITCH_IMAGES.catWomen,
    alt: 'Womenswear beige linen-wool blazer',
  },
  {
    label: 'Shoes',
    path: '/shoes',
    image: STITCH_IMAGES.catShoes,
    alt: 'Minimalist black leather Chelsea boots and suede loafers',
  },
  {
    label: 'Accessories',
    path: '/accessories',
    image: STITCH_IMAGES.catAccessories,
    alt: 'Structured charcoal leather tote and cashmere scarf',
  },
];

export function HomePage() {
  const { navigate } = useStore();
  const [email, setEmail] = useState('');
  const [subState, setSubState] = useState<'idle' | 'loading' | 'done'>('idle');

  const featuredProducts = PRODUCTS.filter((p) => p.featuredOnHome).slice(0, 4);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || subState === 'loading') return;
    setSubState('loading');
    window.setTimeout(() => {
      setSubState('done');
      setEmail('');
    }, 450);
  };

  return (
    <div>
      {/* Large Hero Banner */}
      <section className="relative w-full min-h-[540px] lg:min-h-[680px] flex items-end lg:items-center overflow-hidden bg-light-surface-container-low">
        <ImageWithFallback
          src={STITCH_IMAGES.heroCampaign}
          alt="Models in tailored charcoal wool overcoat and warm beige trench coat in a minimalist architectural gallery"
          className="ut-hero-img absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal/85 via-charcoal/70 to-charcoal/40 lg:bg-gradient-to-r lg:from-charcoal/85 lg:via-charcoal/60 lg:to-transparent" />
        <div className="relative z-10 max-w-7xl mx-auto w-full px-gutter-lg lg:px-gutter-2xl py-gutter-2xl">
          <div className="max-w-xl flex flex-col gap-gutter-md items-start">
            <span
              style={{ animationDelay: '80ms' }}
              className="ut-fade-up font-label text-label-md uppercase tracking-widest text-beige-subtle"
            >
              Autumn / Winter 2026
            </span>
            <h1
              style={{ animationDelay: '180ms' }}
              className="ut-fade-up font-display text-display-lg-mobile lg:text-display-lg text-light-on-primary text-balance"
            >
              Architectural Tailoring
            </h1>
            <p
              style={{ animationDelay: '300ms' }}
              className="ut-fade-up font-body text-body-md lg:text-body-lg text-light-surface-container-low text-pretty max-w-md"
            >
              Refined silhouettes in double-faced virgin wool, raw organic poplin, and brushed cashmere. Designed for effortless permanence.
            </p>
            <div
              style={{ animationDelay: '420ms' }}
              className="ut-fade-up flex flex-wrap items-center gap-gutter-md pt-gutter-sm"
            >
              <button
                type="button"
                onClick={() => navigate('/collection')}
                className="ut-btn inline-flex items-center justify-center bg-light-secondary-container text-light-on-secondary-container px-gutter-xl py-gutter-md rounded-none uppercase tracking-widest hover:bg-beige-warm cursor-pointer font-label text-label-lg whitespace-nowrap"
              >
                Explore Collection
              </button>
              <button
                type="button"
                onClick={() => navigate('/product/double-breasted-wool-overcoat')}
                className="ut-btn inline-flex items-center justify-center border border-light-on-primary bg-charcoal/60 text-light-on-primary px-gutter-xl py-gutter-md rounded-none uppercase tracking-widest hover:bg-light-on-primary hover:text-light-primary cursor-pointer font-label text-label-lg whitespace-nowrap"
              >
                Shop Outerwear
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Shop by Category */}
      <section className="max-w-7xl mx-auto px-gutter-lg lg:px-gutter-2xl py-section">
        <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md mb-gutter-xl">
          <div>
            <span className="font-label text-label-md uppercase tracking-widest text-light-on-surface-variant">
              Curated Departments
            </span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface mt-gutter-xs">
              Shop by Category
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('/collection')}
            className="ut-nav-link is-active font-label text-label-lg uppercase tracking-widest text-light-on-surface self-start hover:text-light-secondary transition-colors cursor-pointer whitespace-nowrap"
          >
            View All Departments
          </button>
        </Reveal>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md lg:gap-gutter-lg">
          {CATEGORIES.map((cat, idx) => (
            <Reveal key={cat.path} delay={idx * 85} className="h-full">
              <button
                type="button"
                onClick={() => navigate(cat.path)}
                className="ut-card group flex flex-col w-full h-full bg-light-surface-container-lowest border border-light-surface-container hover:border-light-primary text-left cursor-pointer"
              >
                <div className="aspect-[3/4] w-full overflow-hidden bg-light-surface-container-low">
                  <ImageWithFallback
                    src={cat.image}
                    alt={cat.alt}
                    className="w-full h-full object-cover transition-transform duration-image-hover ease-image-hover group-hover:scale-[1.04]"
                  />
                </div>
                <div className="p-gutter-md flex items-center justify-between w-full">
                  <h3 className="font-headline text-headline-sm text-light-on-surface">
                    {cat.label}
                  </h3>
                  <ArrowRight className="w-[18px] h-[18px] text-light-on-surface transition-transform duration-200 group-hover:translate-x-1" />
                </div>
              </button>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="bg-light-surface-container-low py-section">
        <div className="max-w-7xl mx-auto px-gutter-lg lg:px-gutter-2xl">
          <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md mb-gutter-xl">
            <div>
              <span className="font-label text-label-md uppercase tracking-widest text-light-on-surface-variant">
                Trending Collection
              </span>
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface mt-gutter-xs">
                Featured Pieces
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/collection')}
              className="ut-nav-link is-active font-label text-label-lg uppercase tracking-widest text-light-on-surface self-start hover:text-light-secondary transition-colors cursor-pointer whitespace-nowrap"
            >
              Shop All Featured
            </button>
          </Reveal>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md lg:gap-gutter-lg items-stretch">
            {featuredProducts.map((product, idx) => (
              <Reveal key={product.slug} delay={idx * 90} className="h-full">
                <ProductCard
                  product={product}
                  variant="minimal"
                  showSwatches
                />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Promotional Banner & Newsletter Subscription */}
      <section className="max-w-7xl mx-auto px-gutter-lg lg:px-gutter-2xl py-section">
        <Reveal>
          <div className="grid grid-cols-1 lg:grid-cols-12 border border-light-outline-variant bg-light-secondary-container items-stretch overflow-hidden group">
            <div className="lg:col-span-7 aspect-[16/9] lg:aspect-auto overflow-hidden bg-light-surface-container">
              <ImageWithFallback
                src={STITCH_IMAGES.promoAtelier}
                alt="URBAN THREAD textile studio with folded cashmere and tailored wool swatches"
                className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
              />
            </div>
            <div className="lg:col-span-5 p-gutter-xl lg:p-gutter-2xl flex flex-col justify-center gap-gutter-lg">
              <div>
                <span className="font-label text-label-md uppercase tracking-widest text-light-on-secondary-container">
                  The Private Atelier
                </span>
                <h2 className="font-headline text-headline-lg-mobile lg:text-headline-md text-light-on-secondary-container mt-gutter-xs text-balance">
                  First Access to Seasonal Capsules
                </h2>
                <p className="font-body text-body-md text-light-on-secondary-container mt-gutter-sm text-pretty">
                  Join our journal for private invitations to seasonal lookbooks, limited-edition fabric runs, and 10% off your first wardrobe piece.
                </p>
              </div>

              <form onSubmit={handleSubscribe} className="flex flex-col gap-gutter-sm">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-light-on-secondary-container uppercase tracking-wider">
                    Email Address
                  </span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (subState === 'done') setSubState('idle');
                    }}
                    placeholder="name@domain.com"
                    className="w-full bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-gutter-sm rounded-none font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant transition-colors focus:border-light-primary focus:outline-none"
                  />
                </label>
                <button
                  type="submit"
                  disabled={subState === 'loading'}
                  className="ut-btn w-full inline-flex items-center justify-center gap-2 bg-light-primary text-light-on-primary px-gutter-xl py-gutter-md rounded-none uppercase tracking-widest hover:bg-light-primary-container cursor-pointer font-label text-label-lg"
                >
                  {subState === 'loading' ? (
                    <>
                      <Loader2 className="w-4 h-4 ut-spinner" />
                      <span>Subscribing</span>
                    </>
                  ) : subState === 'done' ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Subscribed</span>
                    </>
                  ) : (
                    <span>Subscribe to Journal</span>
                  )}
                </button>
                {subState === 'done' && (
                  <p className="ut-fade-up font-body text-body-sm text-success">
                    Thank you. Your private invitation is on its way.
                  </p>
                )}
              </form>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
