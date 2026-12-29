import { useState } from 'react';
import { Check, Loader2 } from 'lucide-react';
import { formatINR, Product } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { ImageWithFallback } from './ImageWithFallback';

interface ProductCardProps {
  product: Product;
  variant?: 'minimal' | 'catalog';
  showSwatches?: boolean;
}

export function ProductCard({
  product,
  variant = 'catalog',
  showSwatches = false,
}: ProductCardProps) {
  const { navigate, addToCart } = useStore();
  const [btnState, setBtnState] = useState<'idle' | 'adding' | 'added'>('idle');

  const openDetails = () => navigate(`/product/${product.slug}`);

  const handleAdd = () => {
    if (btnState !== 'idle') return;
    setBtnState('adding');
    window.setTimeout(() => {
      addToCart(product);
      setBtnState('added');
      window.setTimeout(() => setBtnState('idle'), 1300);
    }, 240);
  };

  return (
    <article className="ut-card group flex flex-col bg-light-surface-container-lowest border border-light-surface-container hover:border-light-outline-variant h-full">
      <button
        type="button"
        onClick={openDetails}
        className="relative aspect-[3/4] w-full overflow-hidden bg-light-surface-container-low block cursor-pointer text-left"
        aria-label={`View ${product.name}`}
      >
        <ImageWithFallback
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-image-hover ease-image-hover group-hover:scale-[1.04]"
        />
      </button>

      <div className="p-gutter-md flex flex-col gap-gutter-sm flex-1 justify-between">
        <div>
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-gutter-xs sm:gap-gutter-sm">
            <h3 className="font-title text-title-sm text-light-on-surface">
              <button
                type="button"
                onClick={openDetails}
                className="text-left hover:underline cursor-pointer"
              >
                {product.name}
              </button>
            </h3>
            <span className="font-body text-body-md text-light-on-surface tabular-nums shrink-0">
              {formatINR(product.price)}
            </span>
          </div>
          <p className="font-body text-body-sm text-light-on-surface-variant mt-gutter-xs">
            {product.shortDesc}
          </p>
        </div>

        {showSwatches && (
          <div className="flex items-center gap-gutter-xs pt-gutter-sm">
            {product.colors.map((c) => (
              <span
                key={c.name}
                title={c.name}
                style={{ backgroundColor: c.hex }}
                className="w-3 h-3 rounded-full border border-light-outline-variant transition-transform duration-200 group-hover:scale-110"
              />
            ))}
          </div>
        )}

        {variant === 'catalog' && (
          <div className="grid grid-cols-2 gap-gutter-xs pt-gutter-xs">
            <button
              type="button"
              disabled={btnState === 'adding'}
              onClick={handleAdd}
              className={`ut-btn inline-flex items-center justify-center gap-1 py-gutter-xs px-gutter-sm font-label text-label-sm uppercase tracking-wider cursor-pointer whitespace-nowrap ${
                btnState === 'added'
                  ? 'bg-success text-on-success'
                  : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
              }`}
            >
              {btnState === 'adding' && (
                <>
                  <Loader2 className="w-3.5 h-3.5 ut-spinner" />
                  <span>Adding</span>
                </>
              )}
              {btnState === 'added' && (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Added</span>
                </>
              )}
              {btnState === 'idle' && <span>Add to Cart</span>}
            </button>
            <button
              type="button"
              onClick={openDetails}
              className="ut-btn inline-flex items-center justify-center border border-light-outline-variant text-light-on-surface py-gutter-xs px-gutter-sm font-label text-label-sm uppercase tracking-wider hover:border-light-primary cursor-pointer whitespace-nowrap"
            >
              View Details
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
