import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Loader2, Minus, Plus, Ruler, X } from 'lucide-react';
import { formatINR, Product, PRODUCTS } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { ProductCard } from '../components/ProductCard';
import { Reveal } from '../components/Reveal';

export function ProductDetailsPage({ slug }: { slug: string }) {
  const { navigate } = useStore();
  const product = PRODUCTS.find((p) => p.slug === slug);

  if (!product) {
    return (
      <div className="flex-1 max-w-4xl mx-auto w-full px-gutter-lg lg:px-gutter-2xl py-section flex flex-col items-center justify-center text-center">
        <span className="font-label text-label-md uppercase tracking-widest text-light-on-surface-variant">
          404 · Unavailable
        </span>
        <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface mt-gutter-sm text-balance">
          Product Not Found
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant mt-gutter-md max-w-lg text-pretty">
          The piece you are looking for is not available in the current URBAN THREAD collection or the link may be outdated.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-gutter-md mt-gutter-xl">
          <button
            type="button"
            onClick={() => navigate('/collection')}
            className="ut-btn bg-light-primary text-light-on-primary px-gutter-xl py-gutter-md rounded-none uppercase tracking-widest font-label text-label-md hover:bg-light-primary-container cursor-pointer"
          >
            Browse Collection
          </button>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="ut-btn border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface px-gutter-xl py-gutter-md rounded-none uppercase tracking-widest font-label text-label-md hover:border-light-primary cursor-pointer"
          >
            Return Home
          </button>
        </div>
      </div>
    );
  }

  return <ProductDetailsContent slug={slug} product={product} />;
}

function ProductDetailsContent({ slug, product }: { slug: string; product: Product }) {
  const { navigate, addToCart, openCartDrawer } = useStore();

  const gallery = product.gallery?.length
    ? product.gallery
    : [{ src: product.image, alt: product.name }];

  const initialImg = product.colors[0]?.image ?? gallery[0].src;
  const initialColor = product.colors[0]?.name ?? 'Charcoal Black';

  const [activeImg, setActiveImg] = useState(initialImg);
  const [displayedImg, setDisplayedImg] = useState(initialImg);
  const [displayedAltColor, setDisplayedAltColor] = useState(initialColor);
  const [incomingImg, setIncomingImg] = useState<string | null>(null);
  const [incomingAltColor, setIncomingAltColor] = useState(initialColor);
  const [incomingVisible, setIncomingVisible] = useState(false);

  const [selectedColor, setSelectedColor] = useState(initialColor);
  const [selectedSize, setSelectedSize] = useState(product.defaultSize);
  const [qty, setQty] = useState(1);
  const [addState, setAddState] = useState<'idle' | 'adding' | 'added'>('idle');
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  const preloadedUrlsRef = useRef<Set<string>>(new Set());
  const transitionIdRef = useRef(0);
  const fadeTimerRef = useRef<number | null>(null);
  const raf1Ref = useRef<number | null>(null);
  const raf2Ref = useRef<number | null>(null);
  const activeLoaderRef = useRef<HTMLImageElement | null>(null);

  const cancelPendingTransition = useCallback(() => {
    transitionIdRef.current += 1;
    if (fadeTimerRef.current !== null) {
      window.clearTimeout(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
    if (raf1Ref.current !== null) {
      window.cancelAnimationFrame(raf1Ref.current);
      raf1Ref.current = null;
    }
    if (raf2Ref.current !== null) {
      window.cancelAnimationFrame(raf2Ref.current);
      raf2Ref.current = null;
    }
    if (activeLoaderRef.current) {
      activeLoaderRef.current.onload = null;
      activeLoaderRef.current.onerror = null;
      activeLoaderRef.current = null;
    }
  }, []);

  // Cancel any pending timers/frames/image listeners on unmount
  useEffect(() => cancelPendingTransition, [cancelPendingTransition]);

  // Reset product selections and transition state on product navigation
  useEffect(() => {
    cancelPendingTransition();
    const nextImg = product.colors[0]?.image ?? gallery[0].src;
    const nextColor = product.colors[0]?.name ?? 'Charcoal Black';
    setActiveImg(nextImg);
    setDisplayedImg(nextImg);
    setDisplayedAltColor(nextColor);
    setIncomingImg(null);
    setIncomingAltColor(nextColor);
    setIncomingVisible(false);
    setSelectedColor(nextColor);
    setSelectedSize(product.defaultSize);
    setQty(1);
    setAddState('idle');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug, cancelPendingTransition]);

  // Preload and decode all colour variant images once when the product slug changes
  useEffect(() => {
    const urls = Array.from(
      new Set(product.colors.map((c) => c.image).filter((src): src is string => Boolean(src)))
    );
    const loaders: HTMLImageElement[] = [];

    for (const url of urls) {
      if (preloadedUrlsRef.current.has(url)) continue;
      preloadedUrlsRef.current.add(url);
      const img = new Image();
      img.onload = () => {
        void img.decode?.().catch(() => {});
      };
      img.onerror = () => {
        preloadedUrlsRef.current.delete(url);
      };
      img.src = url;
      loaders.push(img);
    }

    return () => {
      for (const img of loaders) {
        img.onload = null;
        img.onerror = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const transitionToImage = useCallback(
    (targetUrl: string, targetAltColor: string) => {
      setActiveImg(targetUrl);

      // Cancel any in-flight load/fade and keep whatever layer the user currently sees
      const currentlyShownUrl = incomingImg && incomingVisible ? incomingImg : displayedImg;
      const currentlyShownAlt =
        incomingImg && incomingVisible ? incomingAltColor : displayedAltColor;

      cancelPendingTransition();

      if (incomingImg && incomingVisible) {
        setDisplayedImg(incomingImg);
        setDisplayedAltColor(incomingAltColor);
        setIncomingImg(null);
        setIncomingVisible(false);
      }

      if (targetUrl === currentlyShownUrl) {
        setIncomingImg(null);
        setIncomingVisible(false);
        return;
      }

      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (prefersReducedMotion || !targetUrl) {
        setDisplayedImg(targetUrl);
        setDisplayedAltColor(targetAltColor);
        setIncomingImg(null);
        setIncomingVisible(false);
        return;
      }

      const txId = transitionIdRef.current;

      const startFade = () => {
        if (transitionIdRef.current !== txId) return;
        setDisplayedImg(currentlyShownUrl);
        setDisplayedAltColor(currentlyShownAlt);
        setIncomingImg(targetUrl);
        setIncomingAltColor(targetAltColor);
        setIncomingVisible(false);

        raf1Ref.current = window.requestAnimationFrame(() => {
          raf1Ref.current = null;
          raf2Ref.current = window.requestAnimationFrame(() => {
            raf2Ref.current = null;
            if (transitionIdRef.current !== txId) return;
            setIncomingVisible(true);
            fadeTimerRef.current = window.setTimeout(() => {
              fadeTimerRef.current = null;
              if (transitionIdRef.current !== txId) return;
              setDisplayedImg(targetUrl);
              setDisplayedAltColor(targetAltColor);
              setIncomingImg(null);
              setIncomingVisible(false);
            }, 380);
          });
        });
      };

      const loader = new Image();
      activeLoaderRef.current = loader;
      const clearLoader = () => {
        if (activeLoaderRef.current === loader) {
          activeLoaderRef.current.onload = null;
          activeLoaderRef.current.onerror = null;
          activeLoaderRef.current = null;
        }
      };

      const finishReady = () => {
        clearLoader();
        if (typeof loader.decode === 'function') {
          loader.decode().then(startFade, startFade);
        } else {
          startFade();
        }
      };

      loader.onload = finishReady;
      loader.onerror = () => {
        clearLoader();
        if (transitionIdRef.current !== txId) return;
        // Commit immediately so ImageWithFallback renders its fallback UI
        setDisplayedImg(targetUrl);
        setDisplayedAltColor(targetAltColor);
        setIncomingImg(null);
        setIncomingVisible(false);
      };
      loader.src = targetUrl;

      if (loader.complete && loader.naturalWidth > 0) {
        loader.onload = null;
        loader.onerror = null;
        finishReady();
      }
    },
    [
      cancelPendingTransition,
      displayedImg,
      displayedAltColor,
      incomingImg,
      incomingAltColor,
      incomingVisible,
    ]
  );

  const hasVariantImages = product.colors.some((c) => Boolean(c.image));
  const selectedColorImage =
    product.colors.find((c) => c.name === selectedColor)?.image ?? product.image;

  const handleSelectColor = (colorOption: (typeof product.colors)[number]) => {
    setSelectedColor(colorOption.name);
    if (colorOption.image) {
      transitionToImage(colorOption.image, colorOption.name);
    } else if (hasVariantImages) {
      transitionToImage(product.image, colorOption.name);
    }
  };

  const relatedSlugs: Record<string, string[]> = {
    'double-breasted-wool-overcoat': [
      'pleated-wide-leg-trousers',
      'relaxed-cashmere-crewneck',
      'calfskin-chelsea-boots',
      'architectural-leather-tote',
    ],
    'women-pleated-wide-leg-trousers': [
      'relaxed-linen-wool-blazer',
      'relaxed-cashmere-crewneck',
      'belted-gabardine-trench',
      'structured-calfskin-handbag',
    ],
    'belted-gabardine-trench': [
      'women-pleated-wide-leg-trousers',
      'relaxed-cashmere-crewneck',
      'structured-calfskin-handbag',
      'relaxed-linen-wool-blazer',
    ],
    'relaxed-linen-wool-blazer': [
      'women-pleated-wide-leg-trousers',
      'relaxed-cashmere-crewneck',
      'structured-calfskin-handbag',
      'belted-gabardine-trench',
    ],
    'relaxed-cashmere-crewneck': [
      'women-pleated-wide-leg-trousers',
      'belted-gabardine-trench',
      'relaxed-linen-wool-blazer',
      'structured-calfskin-handbag',
    ],
  };

  const curatedSlugs = relatedSlugs[product.slug];
  const related = PRODUCTS.filter((p) => !p.testingOnly && p.slug !== product.slug)
    .filter((p) => (curatedSlugs ? curatedSlugs.includes(p.slug) : true))
    .slice(0, 4);

  const handleAddToCart = () => {
    if (addState === 'adding') return;
    setAddState('adding');
    window.setTimeout(() => {
      addToCart(product, {
        size: selectedSize,
        color: selectedColor,
        qty,
        image: selectedColorImage,
      });
      setAddState('added');
      window.setTimeout(() => setAddState('idle'), 2600);
    }, 260);
  };

  const handleBuyNow = () => {
    addToCart(product, {
      size: selectedSize,
      color: selectedColor,
      qty,
      image: selectedColorImage,
    });
    navigate('/cart');
  };

  return (
    <div className="flex-1 max-w-7xl mx-auto w-full px-gutter-lg lg:px-gutter-2xl py-gutter-xl">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-gutter-lg ut-fade-in">
        <ol className="flex flex-wrap items-center gap-gutter-xs font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
          <li>
            <button type="button" onClick={() => navigate('/')} className="hover:text-light-on-surface transition-colors cursor-pointer">
              Home
            </button>
          </li>
          <li>/</li>
          <li>
            <button
              type="button"
              onClick={() => navigate(product.breadcrumbDeptRoute)}
              className="hover:text-light-on-surface transition-colors cursor-pointer"
            >
              {product.breadcrumbDeptLabel}
            </button>
          </li>
          <li>/</li>
          <li>
            <button
              type="button"
              onClick={() => navigate('/collection')}
              className="hover:text-light-on-surface transition-colors cursor-pointer"
            >
              {product.subLabel}
            </button>
          </li>
          <li>/</li>
          <li className="text-light-on-surface">{product.name}</li>
        </ol>
      </nav>

      {/* Split Product Layout */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl lg:gap-gutter-2xl pb-section border-b border-light-outline-variant items-start">
        {/* Left: Images */}
        <div className="lg:col-span-7 flex flex-col-reverse md:flex-row gap-gutter-md ut-fade-up">
          {gallery.length > 1 && (
            <div className="flex md:flex-col gap-gutter-sm md:w-24 shrink-0">
              {gallery.map((img) => {
                const isActive = activeImg === img.src;
                return (
                  <button
                    key={img.src}
                    type="button"
                    onClick={() => transitionToImage(img.src, selectedColor)}
                    aria-label={img.alt}
                    className={`ut-btn aspect-[3/4] w-20 md:w-full overflow-hidden border bg-light-surface-container-low cursor-pointer ${
                      isActive
                        ? 'border-light-primary ring-1 ring-light-primary/20'
                        : 'border-light-outline-variant opacity-80 hover:opacity-100 hover:border-light-primary'
                    }`}
                  >
                    <ImageWithFallback
                      src={img.src}
                      alt={img.alt}
                      className="w-full h-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
          )}

          <div className="relative flex-1 aspect-[3/4] overflow-hidden bg-light-surface-container-low border border-light-surface-container">
            <ImageWithFallback
              src={displayedImg}
              alt={`${product.name} in ${displayedAltColor}`}
              loading="eager"
              className="w-full h-full object-cover"
            />
            {incomingImg !== null && (
              <div
                key={incomingImg}
                className={`absolute inset-0 pointer-events-none transition-opacity duration-[360ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                  incomingVisible ? 'opacity-100' : 'opacity-0'
                }`}
              >
                <ImageWithFallback
                  src={incomingImg}
                  alt={`${product.name} in ${incomingAltColor}`}
                  loading="eager"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
          </div>
        </div>

        {/* Right: Info & Purchase Controls */}
        <div
          style={{ animationDelay: '100ms' }}
          className="ut-fade-up lg:col-span-5 flex flex-col gap-gutter-lg lg:sticky lg:top-28"
        >
          <div className="border-b border-light-outline-variant pb-gutter-lg">
            <div className="flex items-center justify-between gap-gutter-sm mb-gutter-xs">
              <span className="font-label text-label-md uppercase tracking-widest text-light-on-surface-variant">
                {product.testingOnly
                  ? 'Testing Only · In Stock'
                  : 'Autumn / Winter Tailoring · In Stock'}
              </span>
              <span className="font-mono text-mono-sm text-light-on-surface-variant">
                {product.sku}
              </span>
            </div>
            <h1 className="font-headline text-headline-lg-mobile lg:text-headline-md text-light-on-surface text-balance">
              {product.name}
            </h1>
            <p className="font-title text-title-lg text-light-on-surface tabular-nums mt-gutter-sm">
              {formatINR(product.price)}
            </p>
            <p className="font-body text-body-md text-light-on-surface-variant mt-gutter-md text-pretty">
              {product.description}
            </p>
          </div>

          {/* Color Selection */}
          <div className="flex flex-col gap-gutter-sm">
            <span className="font-label text-label-md uppercase tracking-wider text-light-on-surface">
              Color:{' '}
              <strong key={selectedColor} className="font-semibold inline-block ut-qty-pop">
                {selectedColor}
              </strong>
            </span>
            <div className="flex items-center gap-gutter-sm">
              {product.colors.map((c) => {
                const active = selectedColor === c.name;
                return (
                  <button
                    key={c.name}
                    type="button"
                    title={c.name}
                    aria-label={`Select ${c.name}`}
                    aria-pressed={active}
                    onClick={() => handleSelectColor(c)}
                    style={{ backgroundColor: c.hex }}
                    className={`w-8 h-8 rounded-full border border-light-outline-variant transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer ${
                      active
                        ? 'ring-2 ring-offset-2 ring-light-primary scale-105'
                        : 'hover:ring-2 hover:ring-offset-2 hover:ring-light-outline hover:scale-105'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* Size Selection */}
          <div className="flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md uppercase tracking-wider text-light-on-surface">
                Size:{' '}
                <strong key={selectedSize} className="font-semibold inline-block ut-qty-pop">
                  {selectedSize}
                </strong>
              </span>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(true)}
                className="inline-flex items-center gap-gutter-xs font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant hover:text-light-on-surface underline transition-colors cursor-pointer"
              >
                <Ruler className="w-4 h-4" />
                <span>Size Guide</span>
              </button>
            </div>
            <div
              className={`grid gap-gutter-sm ${
                product.sizes.length >= 5
                  ? 'grid-cols-5'
                  : product.sizes.length === 4
                    ? 'grid-cols-4'
                    : 'grid-cols-3'
              }`}
            >
              {product.sizes.map((size) => {
                const active = selectedSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedSize(size)}
                    className={`ut-btn py-gutter-sm border font-label text-label-md cursor-pointer ${
                      active
                        ? 'border-light-primary bg-light-primary text-light-on-primary shadow-sm'
                        : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-primary'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity Selector */}
          <div className="flex flex-col gap-gutter-sm">
            <span className="font-label text-label-md uppercase tracking-wider text-light-on-surface">
              Quantity
            </span>
            <div
              role="group"
              aria-label="Quantity"
              className="inline-flex items-center self-start border border-light-outline-variant bg-light-surface-container-lowest"
            >
              <button
                type="button"
                aria-label="Decrease quantity"
                disabled={qty <= 1}
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className={`ut-btn w-10 h-10 inline-flex items-center justify-center ${
                  qty <= 1
                    ? 'text-light-on-surface-variant opacity-40 cursor-not-allowed'
                    : 'text-light-on-surface hover:bg-light-surface-container-low cursor-pointer'
                }`}
              >
                <Minus className="w-4 h-4" />
              </button>
              <span
                key={qty}
                className="w-12 h-10 inline-flex items-center justify-center font-body text-body-md text-light-on-surface tabular-nums ut-qty-pop"
              >
                {qty}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                disabled={qty >= 10}
                onClick={() => setQty((q) => Math.min(10, q + 1))}
                className={`ut-btn w-10 h-10 inline-flex items-center justify-center ${
                  qty >= 10
                    ? 'text-light-on-surface-variant opacity-40 cursor-not-allowed'
                    : 'text-light-on-surface hover:bg-light-surface-container-low cursor-pointer'
                }`}
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row gap-gutter-md pt-gutter-sm">
            <button
              type="button"
              disabled={addState === 'adding'}
              onClick={handleAddToCart}
              className={`ut-btn flex-1 inline-flex items-center justify-center gap-2 px-gutter-xl py-gutter-md rounded-none uppercase tracking-widest font-label text-label-lg cursor-pointer whitespace-nowrap ${
                addState === 'added'
                  ? 'bg-success text-on-success'
                  : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
              }`}
            >
              {addState === 'adding' && (
                <>
                  <Loader2 className="w-4 h-4 ut-spinner" />
                  <span>Adding...</span>
                </>
              )}
              {addState === 'added' && (
                <>
                  <Check className="w-4 h-4" />
                  <span>Added to Bag</span>
                </>
              )}
              {addState === 'idle' && <span>Add to Cart</span>}
            </button>
            <button
              type="button"
              onClick={handleBuyNow}
              className="ut-btn flex-1 inline-flex items-center justify-center bg-light-secondary-container text-light-on-secondary-container px-gutter-xl py-gutter-md rounded-none uppercase tracking-widest hover:bg-beige-warm font-label text-label-lg cursor-pointer whitespace-nowrap"
            >
              Buy Now
            </button>
          </div>

          <div
            className={`ut-collapse ${addState === 'added' ? 'is-open' : ''}`}
            aria-live="polite"
          >
            <div>
              <div className="flex items-center justify-between gap-2 bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-sm">
                <span className="text-success">
                  Added {qty} × {product.name} ({selectedSize}, {selectedColor}) to your bag.
                </span>
                <button
                  type="button"
                  onClick={openCartDrawer}
                  className="font-label text-label-sm uppercase tracking-wider text-light-primary underline shrink-0 cursor-pointer"
                >
                  View Bag
                </button>
              </div>
            </div>
          </div>

          {/* Accordions */}
          <div className="border-t border-light-outline-variant pt-gutter-md flex flex-col gap-gutter-sm">
            <details open className="border-b border-light-surface-container pb-gutter-sm">
              <summary className="font-label text-label-md uppercase tracking-wider text-light-on-surface cursor-pointer py-gutter-xs hover:text-light-secondary transition-colors">
                Composition &amp; Care
              </summary>
              <p className="font-body text-body-sm text-light-on-surface-variant pt-gutter-xs text-pretty ut-fade-in">
                {product.composition}
                {product.department === 'perfumes' && product.sizes.length > 1
                  ? ` Selected volume: ${selectedSize}.`
                  : ''}
              </p>
            </details>
            <details className="border-b border-light-surface-container pb-gutter-sm">
              <summary className="font-label text-label-md uppercase tracking-wider text-light-on-surface cursor-pointer py-gutter-xs hover:text-light-secondary transition-colors">
                Shipping &amp; Returns
              </summary>
              <p className="font-body text-body-sm text-light-on-surface-variant pt-gutter-xs text-pretty ut-fade-in">
                Free shipping on orders of ₹15,000 or more. 30-day unworn returns with pre-paid label.
              </p>
            </details>
          </div>
        </div>
      </section>

      {/* Related Products */}
      <section className="py-section">
        <Reveal className="flex items-end justify-between mb-gutter-xl">
          <div>
            <span className="font-label text-label-md uppercase tracking-widest text-light-on-surface-variant">
              Complete the Silhouette
            </span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-md text-light-on-surface mt-gutter-xs">
              Related Pieces
            </h2>
          </div>
        </Reveal>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md lg:gap-gutter-lg items-stretch">
          {related.map((item, idx) => (
            <Reveal key={item.slug} delay={idx * 80} className="h-full">
              <ProductCard product={item} variant="minimal" />
            </Reveal>
          ))}
        </div>
      </section>

      {/* Size Guide Modal */}
      {sizeGuideOpen && (
        <div
          className="fixed inset-0 z-50 bg-charcoal/50 backdrop-blur-[1px] flex items-center justify-center p-gutter-lg ut-fade-in"
          onClick={() => setSizeGuideOpen(false)}
        >
          <div
            className="bg-light-surface-container-lowest border border-light-outline-variant w-full max-w-lg p-gutter-xl ut-modal-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-gutter-md mb-gutter-lg">
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                Size Guide (cm)
              </h2>
              <button
                type="button"
                aria-label="Close size guide"
                onClick={() => setSizeGuideOpen(false)}
                className="ut-btn p-1 text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse font-body text-body-sm tabular-nums">
                <thead>
                  <tr className="border-b border-light-outline-variant font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
                    <th className="py-2 pr-4">Size</th>
                    <th className="py-2 pr-4">Chest</th>
                    <th className="py-2 pr-4">Waist</th>
                    <th className="py-2">Shoulder</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-surface-container">
                  <tr><td className="py-2.5 pr-4 font-semibold">XS</td><td className="py-2.5 pr-4">86–90</td><td className="py-2.5 pr-4">70–74</td><td className="py-2.5">43</td></tr>
                  <tr><td className="py-2.5 pr-4 font-semibold">S</td><td className="py-2.5 pr-4">91–95</td><td className="py-2.5 pr-4">75–79</td><td className="py-2.5">45</td></tr>
                  <tr><td className="py-2.5 pr-4 font-semibold">M</td><td className="py-2.5 pr-4">96–101</td><td className="py-2.5 pr-4">80–85</td><td className="py-2.5">47</td></tr>
                  <tr><td className="py-2.5 pr-4 font-semibold">L</td><td className="py-2.5 pr-4">102–107</td><td className="py-2.5 pr-4">86–91</td><td className="py-2.5">49</td></tr>
                  <tr><td className="py-2.5 pr-4 font-semibold">XL</td><td className="py-2.5 pr-4">108–114</td><td className="py-2.5 pr-4">92–98</td><td className="py-2.5">51</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
