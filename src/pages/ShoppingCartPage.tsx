import React, { useEffect, useState } from 'react';
import { Check, Loader2, Minus, Plus, Trash2, X } from 'lucide-react';
import { formatINR, OrderRecord, resolveProductImage } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { ImageWithFallback } from '../components/ImageWithFallback';

export function ShoppingCartPage() {
  const {
    cart,
    query,
    updateCartQty,
    removeFromCart,
    navigate,
    authReady,
    isSignedIn,
    user,
    placeOrder,
  } = useStore();

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [shippingName, setShippingName] = useState('');
  const [shippingPhone, setShippingPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [shippingCity, setShippingCity] = useState('');
  const [saveAsDefault, setSaveAsDefault] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'cod'>('card');
  const [placing, setPlacing] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const [removingKey, setRemovingKey] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  // Sync checkout form strictly to the currently authenticated user's own profile (never another user's)
  useEffect(() => {
    setShippingName(user?.name ?? '');
    setShippingPhone(user?.phone ?? '');
    setShippingAddress(user?.addressLine1 ?? '');
    const combinedCity = [user?.city, user?.postalCode].filter(Boolean).join(' ');
    setShippingCity(combinedCity);
    setSaveAsDefault(!user?.addressLine1);
  }, [user?.uid, user?.name, user?.phone, user?.addressLine1, user?.city, user?.postalCode]);

  useEffect(() => {
    const params = new URLSearchParams(query);
    if (params.get('checkout') === '1' && cart.length > 0 && authReady) {
      if (!isSignedIn) {
        navigate('/login?redirect=checkout');
        return;
      }
      setCheckoutOpen(true);
    }
  }, [query, cart.length, authReady, isSignedIn, navigate]);

  const subtotal = Math.round(cart.reduce((acc, item) => acc + item.price * item.qty, 0) * 100) / 100;
  const tax = Math.round(subtotal * 0.08 * 100) / 100;
  const total = Math.round((subtotal + tax) * 100) / 100;

  const handleOpenCheckout = () => {
    if (cart.length === 0) return;
    if (!isSignedIn) {
      navigate('/login?redirect=checkout');
      return;
    }
    setCheckoutError('');
    setCheckoutOpen(true);
  };

  const handleRemove = (sku: string, size: string, color: string) => {
    const key = `${sku}-${size}-${color}`;
    setRemovingKey(key);
    window.setTimeout(() => {
      removeFromCart(sku, size, color);
      setRemovingKey(null);
    }, 220);
  };

  const handleConfirmOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (placing) return;
    setCheckoutError('');
    setPlacing(true);
    try {
      const record = await placeOrder(
        {
          shippingName: shippingName.trim(),
          shippingPhone: shippingPhone.trim(),
          shippingAddress: shippingAddress.trim(),
          shippingCity: shippingCity.trim(),
          paymentMethod,
        },
        saveAsDefault
      );
      setCheckoutOpen(false);
      setConfirmedOrder(record);
    } catch (err) {
      setCheckoutError(
        err instanceof Error
          ? err.message
          : 'Unable to record your order right now. Please try again.'
      );
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="flex-1 max-w-7xl mx-auto w-full px-gutter-lg lg:px-gutter-2xl py-gutter-2xl">
      <div className="ut-fade-up flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md border-b border-light-outline-variant pb-gutter-lg mb-gutter-xl">
        <div>
          <span className="font-label text-label-md uppercase tracking-widest text-light-on-surface-variant">
            Your Selection
          </span>
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface mt-gutter-xs">
            Shopping Bag
          </h1>
        </div>
        <button
          type="button"
          onClick={() => navigate('/collection')}
          className="ut-nav-link is-active font-label text-label-md uppercase tracking-widest text-light-on-surface self-start hover:text-light-secondary transition-colors cursor-pointer"
        >
          Continue Shopping
        </button>
      </div>

      {confirmedOrder ? (
        <div className="ut-modal-in max-w-2xl mx-auto border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl lg:p-gutter-2xl text-center flex flex-col items-center gap-gutter-md">
          <span className="w-12 h-12 rounded-full bg-light-secondary-container text-success flex items-center justify-center">
            <Check className="w-6 h-6" />
          </span>
          <span className="font-mono text-mono-sm text-light-on-surface-variant">
            ORDER #{confirmedOrder.id}
          </span>
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Order Confirmed — Preparing Shipment
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
            Thank you for shopping with URBAN THREAD. Your order total of{' '}
            <strong className="text-light-on-surface tabular-nums">
              {formatINR(confirmedOrder.total)}
            </strong>{' '}
            ({confirmedOrder.paymentStatus}) has been securely saved to your account.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-gutter-md pt-gutter-sm">
            <button
              type="button"
              onClick={() => navigate('/account')}
              className="ut-btn bg-light-primary text-light-on-primary px-gutter-xl py-gutter-md font-label text-label-lg uppercase tracking-widest hover:bg-light-primary-container cursor-pointer"
            >
              View Order History
            </button>
            <button
              type="button"
              onClick={() => navigate('/collection')}
              className="ut-btn border border-light-primary text-light-primary px-gutter-xl py-gutter-md font-label text-label-lg uppercase tracking-widest hover:bg-light-primary hover:text-light-on-primary cursor-pointer"
            >
              Continue Browsing
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl lg:gap-gutter-2xl items-start">
          {/* Left: Cart Items or Empty State */}
          {cart.length === 0 ? (
            <div className="ut-fade-up lg:col-span-8 py-gutter-2xl px-gutter-lg text-center border border-light-outline-variant bg-light-surface-container-low">
              <p className="font-headline text-headline-sm text-light-on-surface">
                Your shopping bag is currently empty.
              </p>
              <button
                type="button"
                onClick={() => navigate('/collection')}
                className="ut-btn inline-flex items-center justify-center bg-light-primary text-light-on-primary px-gutter-xl py-gutter-md mt-gutter-lg uppercase tracking-widest font-label text-label-lg hover:bg-light-primary-container cursor-pointer"
              >
                Explore Collection
              </button>
            </div>
          ) : (
            <div className="lg:col-span-8 flex flex-col divide-y divide-light-outline-variant border-b border-light-outline-variant">
              {cart.map((item) => {
                const key = `${item.sku}-${item.size}-${item.color}`;
                const isRemoving = removingKey === key;
                return (
                  <article
                    key={key}
                    className={`py-gutter-lg flex gap-gutter-md sm:gap-gutter-lg transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isRemoving ? 'opacity-0 -translate-x-4' : 'opacity-100 translate-x-0'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => navigate(`/product/${item.slug}`)}
                      className="w-24 sm:w-32 aspect-[3/4] bg-light-surface-container-low shrink-0 overflow-hidden border border-light-surface-container cursor-pointer group"
                    >
                      <ImageWithFallback
                        src={resolveProductImage(item.slug, item.image, item.color)}
                        alt={item.name}
                        className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                      />
                    </button>

                    <div className="flex-1 flex flex-col justify-between gap-gutter-md">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-gutter-xs">
                        <div>
                          <h2 className="font-title text-title-md text-light-on-surface">
                            <button
                              type="button"
                              onClick={() => navigate(`/product/${item.slug}`)}
                              className="hover:underline text-left cursor-pointer"
                            >
                              {item.name}
                            </button>
                          </h2>
                          <p className="font-body text-body-sm text-light-on-surface-variant mt-gutter-xs">
                            Size: {item.size} · Color: {item.color}
                          </p>
                          <p className="font-body text-body-sm text-light-on-surface-variant mt-gutter-xs tabular-nums">
                            Unit Price: {formatINR(item.price)}
                          </p>
                          <p className="font-mono text-mono-sm text-light-on-surface-variant mt-gutter-xs">
                            SKU: {item.sku}
                          </p>
                        </div>
                        <span
                          key={item.price * item.qty}
                          className="font-title text-title-md text-light-on-surface tabular-nums shrink-0 ut-qty-pop"
                        >
                          {formatINR(item.price * item.qty)}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-gutter-md">
                        <div
                          role="group"
                          aria-label={`Quantity for ${item.name}`}
                          className="inline-flex items-center border border-light-outline-variant bg-light-surface-container-lowest"
                        >
                          <button
                            type="button"
                            aria-label="Decrease quantity"
                            onClick={() =>
                              updateCartQty(item.sku, item.size, item.color, item.qty - 1)
                            }
                            className="ut-btn w-9 h-9 inline-flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span
                            key={item.qty}
                            className="w-10 h-9 inline-flex items-center justify-center font-body text-body-md text-light-on-surface tabular-nums ut-qty-pop"
                          >
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            aria-label="Increase quantity"
                            onClick={() =>
                              updateCartQty(item.sku, item.size, item.color, item.qty + 1)
                            }
                            className="ut-btn w-9 h-9 inline-flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemove(item.sku, item.size, item.color)}
                          className="inline-flex items-center gap-gutter-xs font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant hover:text-light-error transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Right: Order Summary */}
          <aside className="lg:col-span-4 ut-fade-up" style={{ animationDelay: '90ms' }}>
            <article className="flex flex-col gap-gutter-lg bg-light-surface-container-low p-gutter-lg lg:p-gutter-xl border border-light-outline-variant lg:sticky lg:top-28">
              <header>
                <h2 className="font-title text-title-lg text-light-on-surface">
                  Order Summary
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant mt-gutter-xs">
                  {subtotal >= 15000 || subtotal === 0
                    ? 'Complimentary express shipping applied'
                    : 'Free express shipping on orders over ₹15,000'}
                </p>
              </header>

              <div className="flex flex-col gap-gutter-sm border-y border-light-outline-variant py-gutter-md">
                <div className="flex justify-between">
                  <span className="font-body text-body-md text-light-on-surface-variant">
                    Subtotal
                  </span>
                  <span key={subtotal} className="font-body text-body-md text-light-on-surface tabular-nums ut-qty-pop">
                    {formatINR(subtotal)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="font-body text-body-md text-light-on-surface-variant">
                    Express Shipping
                  </span>
                  <span className="font-body text-body-md text-light-on-surface">
                    Complimentary
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="font-body text-body-md text-light-on-surface-variant">
                    Estimated Tax
                  </span>
                  <span key={tax} className="font-body text-body-md text-light-on-surface tabular-nums ut-qty-pop">
                    {formatINR(tax)}
                  </span>
                </div>
                <div className="flex justify-between pt-gutter-sm border-t border-light-outline-variant mt-gutter-xs">
                  <span className="font-title text-title-md text-light-on-surface">
                    Total
                  </span>
                  <span key={total} className="font-title text-title-md text-light-on-surface tabular-nums ut-qty-pop">
                    {formatINR(total)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                disabled={cart.length === 0}
                onClick={handleOpenCheckout}
                className={`ut-btn w-full inline-flex items-center justify-center py-gutter-md px-gutter-lg rounded-none uppercase tracking-widest font-label text-label-lg ${
                  cart.length === 0
                    ? 'bg-light-surface-container-highest text-light-on-surface-variant cursor-not-allowed'
                    : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container cursor-pointer'
                }`}
              >
                {isSignedIn ? 'Proceed to Checkout' : 'Sign In to Checkout'}
              </button>
            </article>
          </aside>
        </div>
      )}

      {/* Checkout Dialog */}
      {checkoutOpen && (
        <div
          className="fixed inset-0 z-50 bg-charcoal/50 backdrop-blur-[1px] flex items-center justify-center p-gutter-md ut-fade-in"
          onClick={() => setCheckoutOpen(false)}
        >
          <div
            className="bg-light-surface-container-lowest border border-light-outline-variant w-full max-w-lg p-gutter-xl max-h-[90vh] overflow-y-auto ut-modal-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-gutter-md mb-gutter-lg">
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                Express Checkout
              </h2>
              <button
                type="button"
                aria-label="Close checkout"
                onClick={() => setCheckoutOpen(false)}
                className="ut-btn p-1 text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmOrder} className="flex flex-col gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm uppercase tracking-wider text-light-on-surface">
                  Full Name
                </span>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={shippingName}
                  onChange={(e) => setShippingName(e.target.value)}
                  placeholder="Recipient full name"
                  className="w-full border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md transition-colors focus:border-light-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm uppercase tracking-wider text-light-on-surface">
                  Phone Number
                </span>
                <input
                  type="tel"
                  required
                  maxLength={30}
                  placeholder="+91 98765 43210"
                  value={shippingPhone}
                  onChange={(e) => setShippingPhone(e.target.value)}
                  className="w-full border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md transition-colors focus:border-light-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm uppercase tracking-wider text-light-on-surface">
                  Street Address
                </span>
                <input
                  type="text"
                  required
                  maxLength={250}
                  placeholder="House number, street, area"
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  className="w-full border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md transition-colors focus:border-light-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm uppercase tracking-wider text-light-on-surface">
                  City &amp; Postal Code
                </span>
                <input
                  type="text"
                  required
                  maxLength={120}
                  placeholder="Mumbai 400001"
                  value={shippingCity}
                  onChange={(e) => setShippingCity(e.target.value)}
                  className="w-full border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md transition-colors focus:border-light-primary focus:outline-none"
                />
              </label>

              <label className="inline-flex items-center gap-gutter-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={saveAsDefault}
                  onChange={(e) => setSaveAsDefault(e.target.checked)}
                  className="accent-charcoal w-4 h-4"
                />
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Save as my default shipping address
                </span>
              </label>

              <div className="flex flex-col gap-gutter-xs pt-gutter-xs">
                <span className="font-label text-label-sm uppercase tracking-wider text-light-on-surface">
                  Payment Method
                </span>
                <div className="grid grid-cols-2 gap-gutter-sm">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('card')}
                    className={`ut-btn py-gutter-sm px-gutter-md border font-label text-label-sm uppercase tracking-wider cursor-pointer ${
                      paymentMethod === 'card'
                        ? 'border-light-primary bg-light-primary text-light-on-primary'
                        : 'border-light-outline-variant text-light-on-surface'
                    }`}
                  >
                    Card / UPI
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cod')}
                    className={`ut-btn py-gutter-sm px-gutter-md border font-label text-label-sm uppercase tracking-wider cursor-pointer ${
                      paymentMethod === 'cod'
                        ? 'border-light-primary bg-light-primary text-light-on-primary'
                        : 'border-light-outline-variant text-light-on-surface'
                    }`}
                  >
                    Cash on Delivery
                  </button>
                </div>
              </div>

              {checkoutError && (
                <p className="font-body text-body-sm text-light-error bg-light-error-container p-gutter-sm border border-light-error/30">
                  {checkoutError}
                </p>
              )}

              <div className="flex items-center justify-between border-t border-light-outline-variant pt-gutter-md mt-gutter-xs">
                <span className="font-label text-label-md uppercase tracking-wider text-light-on-surface-variant">
                  Total Due
                </span>
                <span className="font-title text-title-lg text-light-on-surface tabular-nums">
                  {formatINR(total)}
                </span>
              </div>

              <button
                type="submit"
                disabled={placing}
                className="ut-btn w-full inline-flex items-center justify-center gap-2 bg-light-primary text-light-on-primary py-gutter-md font-label text-label-lg uppercase tracking-widest hover:bg-light-primary-container cursor-pointer disabled:opacity-60"
              >
                {placing ? (
                  <>
                    <Loader2 className="w-4 h-4 ut-spinner" />
                    <span>Confirming Order...</span>
                  </>
                ) : (
                  <span>Place Order</span>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
