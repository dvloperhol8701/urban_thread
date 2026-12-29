import { useEffect, useState } from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { formatINR, resolveProductImage } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { ImageWithFallback } from './ImageWithFallback';

export function CartDrawer() {
  const {
    cart,
    cartCount,
    cartDrawerOpen,
    closeCartDrawer,
    updateCartQty,
    removeFromCart,
    navigate,
  } = useStore();

  const [mounted, setMounted] = useState(cartDrawerOpen);
  const [visible, setVisible] = useState(false);
  const [removingKey, setRemovingKey] = useState<string | null>(null);

  useEffect(() => {
    if (cartDrawerOpen) {
      setMounted(true);
      const id = window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => setVisible(true));
      });
      return () => window.cancelAnimationFrame(id);
    }
    setVisible(false);
    const t = window.setTimeout(() => setMounted(false), 320);
    return () => window.clearTimeout(t);
  }, [cartDrawerOpen]);

  useEffect(() => {
    if (!cartDrawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeCartDrawer();
    };
    window.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [cartDrawerOpen, closeCartDrawer]);

  if (!mounted) return null;

  const subtotal = cart.reduce((acc, item) => acc + item.price * item.qty, 0);
  const tax = subtotal * 0.08;
  const total = subtotal + tax;

  const handleRemove = (sku: string, size: string, color: string) => {
    const key = `${sku}-${size}-${color}`;
    setRemovingKey(key);
    window.setTimeout(() => {
      removeFromCart(sku, size, color);
      setRemovingKey(null);
    }, 220);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag drawer"
    >
      {/* Backdrop */}
      <div
        onClick={closeCartDrawer}
        className={`fixed inset-0 bg-charcoal/45 backdrop-blur-[1px] transition-opacity duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          visible ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Slide-over Panel */}
      <aside
        className={`relative z-10 w-full max-w-md bg-light-surface-container-lowest border-l border-light-outline-variant shadow-2xl flex flex-col h-full transition-transform duration-[340ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          visible ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <header className="px-gutter-lg py-gutter-md border-b border-light-outline-variant flex items-center justify-between">
          <div className="flex items-center gap-gutter-sm">
            <ShoppingBag className="w-[18px] h-[18px] text-light-on-surface" strokeWidth={1.75} />
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Shopping Bag
            </h2>
            <span
              key={cartCount}
              className="font-label text-label-sm text-light-on-surface-variant tabular-nums ut-qty-pop"
            >
              ({cartCount})
            </span>
          </div>
          <button
            type="button"
            aria-label="Close shopping bag"
            onClick={closeCartDrawer}
            className="w-9 h-9 inline-flex items-center justify-center rounded-full text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-low transition-colors cursor-pointer ut-btn"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-gutter-lg divide-y divide-light-surface-container">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-gutter-2xl gap-gutter-md">
              <ShoppingBag className="w-8 h-8 text-light-on-surface-variant opacity-50" strokeWidth={1.5} />
              <p className="font-headline text-headline-sm text-light-on-surface">
                Your bag is empty
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant max-w-[220px]">
                Explore tailored outerwear, knitwear, and everyday leather goods.
              </p>
              <button
                type="button"
                onClick={() => navigate('/collection')}
                className="ut-btn bg-light-primary text-light-on-primary px-gutter-xl py-gutter-sm font-label text-label-md uppercase tracking-widest hover:bg-light-primary-container cursor-pointer"
              >
                Explore Collection
              </button>
            </div>
          ) : (
            cart.map((item) => {
              const key = `${item.sku}-${item.size}-${item.color}`;
              const isRemoving = removingKey === key;
              return (
                <article
                  key={key}
                  className={`py-gutter-md flex gap-gutter-md transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isRemoving ? 'opacity-0 -translate-x-3' : 'opacity-100 translate-x-0'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => navigate(`/product/${item.slug}`)}
                    className="w-20 aspect-[3/4] shrink-0 overflow-hidden bg-light-surface-container-low border border-light-surface-container cursor-pointer group"
                  >
                    <ImageWithFallback
                      src={resolveProductImage(item.slug, item.image, item.color)}
                      alt={item.name}
                      className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                    />
                  </button>

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-title text-title-sm text-light-on-surface">
                          <button
                            type="button"
                            onClick={() => navigate(`/product/${item.slug}`)}
                            className="text-left hover:underline cursor-pointer"
                          >
                            {item.name}
                          </button>
                        </h3>
                        <button
                          type="button"
                          aria-label={`Remove ${item.name}`}
                          onClick={() => handleRemove(item.sku, item.size, item.color)}
                          className="p-1 text-light-on-surface-variant hover:text-light-error transition-colors cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                        {item.size} · {item.color}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <div className="inline-flex items-center border border-light-outline-variant bg-light-surface-container-lowest">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          onClick={() =>
                            updateCartQty(item.sku, item.size, item.color, item.qty - 1)
                          }
                          className="w-7 h-7 inline-flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low transition-colors cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span
                          key={item.qty}
                          className="w-8 text-center font-body text-body-sm text-light-on-surface tabular-nums ut-qty-pop"
                        >
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          onClick={() =>
                            updateCartQty(item.sku, item.size, item.color, item.qty + 1)
                          }
                          className="w-7 h-7 inline-flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low transition-colors cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <span
                        key={item.price * item.qty}
                        className="font-title text-title-sm text-light-on-surface tabular-nums ut-qty-pop"
                      >
                        {formatINR(item.price * item.qty)}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>

        {cart.length > 0 && (
          <footer className="border-t border-light-outline-variant bg-light-surface-container-low px-gutter-lg py-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex flex-col gap-1.5 font-body text-body-sm">
              <div className="flex justify-between text-light-on-surface-variant">
                <span>Subtotal</span>
                <span key={subtotal} className="tabular-nums text-light-on-surface ut-qty-pop">
                  {formatINR(subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-light-on-surface-variant">
                <span>Estimated Tax (8%)</span>
                <span key={tax} className="tabular-nums text-light-on-surface ut-qty-pop">
                  {formatINR(tax)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-light-outline-variant font-title text-title-md text-light-on-surface">
                <span>Total</span>
                <span key={total} className="tabular-nums ut-qty-pop">
                  {formatINR(total)}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <button
                type="button"
                onClick={() => navigate('/cart?checkout=1')}
                className="ut-btn w-full bg-light-primary text-light-on-primary py-gutter-md font-label text-label-lg uppercase tracking-widest hover:bg-light-primary-container cursor-pointer"
              >
                Proceed to Checkout
              </button>
              <button
                type="button"
                onClick={() => navigate('/cart')}
                className="ut-btn w-full border border-light-primary text-light-primary bg-transparent py-gutter-sm font-label text-label-md uppercase tracking-widest hover:bg-light-primary hover:text-light-on-primary cursor-pointer"
              >
                View Full Bag
              </button>
            </div>
          </footer>
        )}
      </aside>
    </div>
  );
}
