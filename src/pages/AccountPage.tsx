import React, { useEffect, useState } from 'react';
import { Check, ChevronDown, ChevronUp, Loader2, LogOut, Package } from 'lucide-react';
import { formatINR, OrderItemRecord, resolveProductImage } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { Reveal } from '../components/Reveal';

export function AccountPage() {
  const {
    authReady,
    authUser,
    isSignedIn,
    user,
    profileLoading,
    orders,
    ordersLoading,
    ordersError,
    refreshOrders,
    loadOrderItems,
    saveProfile,
    resendVerificationEmail,
    signOut,
    navigate,
  } = useStore();

  const [editingProfile, setEditingProfile] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [verifyMsg, setVerifyMsg] = useState('');

  const [draftName, setDraftName] = useState('');
  const [draftPhone, setDraftPhone] = useState('');
  const [draftLine1, setDraftLine1] = useState('');
  const [draftLine2, setDraftLine2] = useState('');
  const [draftCity, setDraftCity] = useState('');
  const [draftPostal, setDraftPostal] = useState('');
  const [draftCountry, setDraftCountry] = useState('');

  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [orderItemsMap, setOrderItemsMap] = useState<Record<string, OrderItemRecord[]>>({});
  const [itemsLoadingId, setItemsLoadingId] = useState<string | null>(null);

  useEffect(() => {
    if (authReady && !isSignedIn) {
      navigate('/login');
    }
  }, [authReady, isSignedIn, navigate]);

  // Reset form drafts and expanded order cache whenever active user changes
  useEffect(() => {
    setEditingProfile(false);
    setProfileSaved(false);
    setProfileError('');
    setExpandedOrderId(null);
    setOrderItemsMap({});
    setDraftName(user?.name ?? '');
    setDraftPhone(user?.phone ?? '');
    setDraftLine1(user?.addressLine1 ?? '');
    setDraftLine2(user?.addressLine2 ?? '');
    setDraftCity(user?.city ?? '');
    setDraftPostal(user?.postalCode ?? '');
    setDraftCountry(user?.country ?? '');
  }, [user?.uid, user?.name, user?.phone, user?.addressLine1, user?.addressLine2, user?.city, user?.postalCode, user?.country]);

  if (!authReady || (!isSignedIn && authReady)) {
    return (
      <div className="flex-1 max-w-7xl mx-auto w-full px-gutter-lg lg:px-gutter-2xl py-gutter-2xl flex items-center justify-center">
        <div className="inline-flex items-center gap-gutter-sm text-light-on-surface-variant font-label text-label-md uppercase tracking-widest">
          <Loader2 className="w-4 h-4 ut-spinner" />
          <span>Loading Account...</span>
        </div>
      </div>
    );
  }

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingProfile) return;
    setProfileError('');
    setProfileSaved(false);
    setSavingProfile(true);
    try {
      await saveProfile({
        name: draftName,
        phone: draftPhone,
        addressLine1: draftLine1,
        addressLine2: draftLine2,
        city: draftCity,
        postalCode: draftPostal,
        country: draftCountry,
      });
      setEditingProfile(false);
      setProfileSaved(true);
    } catch (err) {
      setProfileError(
        err instanceof Error ? err.message : 'Unable to save your profile right now.'
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handleToggleOrderDetails = async (orderId: string) => {
    if (expandedOrderId === orderId) {
      setExpandedOrderId(null);
      return;
    }
    setExpandedOrderId(orderId);
    if (!orderItemsMap[orderId]) {
      setItemsLoadingId(orderId);
      try {
        const items = await loadOrderItems(orderId);
        setOrderItemsMap((prev) => ({ ...prev, [orderId]: items }));
      } catch (err) {
        console.error('Failed to load order items:', err);
      } finally {
        setItemsLoadingId(null);
      }
    }
  };

  const handleResendVerification = async () => {
    try {
      await resendVerificationEmail();
      setVerifyMsg('Verification email sent. Please check your inbox.');
    } catch {
      setVerifyMsg('Unable to send verification email right now. Please try again later.');
    }
  };

  const hasAddress = Boolean(user?.addressLine1 || user?.city || user?.postalCode || user?.country);
  const addressSecondary = [user?.addressLine2, user?.city, user?.postalCode, user?.country]
    .filter(Boolean)
    .join(', ');

  return (
    <div className="flex-1 max-w-7xl mx-auto w-full px-gutter-lg lg:px-gutter-2xl py-gutter-2xl">
      <div className="ut-fade-up flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md border-b border-light-outline-variant pb-gutter-lg mb-gutter-xl">
        <div>
          <span className="font-label text-label-md uppercase tracking-widest text-light-on-surface-variant">
            Private Atelier Member
          </span>
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface mt-gutter-xs">
            My Account
          </h1>
        </div>
        <button
          type="button"
          onClick={handleSignOut}
          className="ut-btn self-start inline-flex items-center justify-center gap-gutter-xs border border-light-primary text-light-primary bg-transparent px-gutter-lg py-gutter-sm rounded-none uppercase tracking-widest hover:bg-light-primary hover:text-light-on-primary font-label text-label-md cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>

      {authUser && !authUser.emailVerified && (
        <div className="ut-fade-up mb-gutter-xl bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
          <p className="font-body text-body-sm text-light-on-surface">
            Please verify your email address ({authUser.email}) to keep your account secure.
            {verifyMsg ? ` ${verifyMsg}` : ''}
          </p>
          <button
            type="button"
            onClick={handleResendVerification}
            className="ut-btn self-start sm:self-auto font-label text-label-sm uppercase tracking-wider text-light-primary border border-light-primary px-gutter-md py-gutter-xs hover:bg-light-primary hover:text-light-on-primary cursor-pointer whitespace-nowrap"
          >
            Resend Link
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        {/* Left: Isolated Profile & Default Shipping Address */}
        <section className="lg:col-span-4 flex flex-col gap-gutter-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-lg lg:p-gutter-xl">
          <div className="flex items-start justify-between gap-gutter-sm border-b border-light-outline-variant pb-gutter-md">
            <div className="min-w-0">
              <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
                Profile Details
              </span>
              {profileLoading ? (
                <p className="font-body text-body-sm text-light-on-surface-variant mt-gutter-xs">
                  Loading profile...
                </p>
              ) : (
                <>
                  <h2 className="font-headline text-headline-sm text-light-on-surface mt-gutter-xs truncate">
                    {user?.name || authUser?.displayName || 'Member'}
                  </h2>
                  <p className="font-body text-body-md text-light-on-surface-variant mt-gutter-xs break-all">
                    {user?.email || authUser?.email}
                  </p>
                  {user?.phone && (
                    <p className="font-body text-body-sm text-light-on-surface-variant mt-gutter-xs">
                      {user.phone}
                    </p>
                  )}
                </>
              )}
            </div>
            {!editingProfile && (
              <button
                type="button"
                onClick={() => {
                  setProfileSaved(false);
                  setEditingProfile(true);
                }}
                className="font-label text-label-sm uppercase tracking-wider text-light-on-surface underline hover:text-light-secondary shrink-0 cursor-pointer"
              >
                Edit
              </button>
            )}
          </div>

          {editingProfile ? (
            <form onSubmit={handleSaveProfile} className="flex flex-col gap-gutter-sm">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
                  Full Name
                </span>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  className="w-full bg-light-surface-container-lowest border border-light-outline-variant px-gutter-sm py-gutter-xs font-body text-body-sm focus:border-light-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
                  Phone Number
                </span>
                <input
                  type="tel"
                  maxLength={30}
                  placeholder="+91 98765 43210"
                  value={draftPhone}
                  onChange={(e) => setDraftPhone(e.target.value)}
                  className="w-full bg-light-surface-container-lowest border border-light-outline-variant px-gutter-sm py-gutter-xs font-body text-body-sm focus:border-light-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
                  Street Address
                </span>
                <input
                  type="text"
                  maxLength={200}
                  placeholder="House / Street / Area"
                  value={draftLine1}
                  onChange={(e) => setDraftLine1(e.target.value)}
                  className="w-full bg-light-surface-container-lowest border border-light-outline-variant px-gutter-sm py-gutter-xs font-body text-body-sm focus:border-light-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
                  Apartment / Landmark
                </span>
                <input
                  type="text"
                  maxLength={200}
                  placeholder="Optional"
                  value={draftLine2}
                  onChange={(e) => setDraftLine2(e.target.value)}
                  className="w-full bg-light-surface-container-lowest border border-light-outline-variant px-gutter-sm py-gutter-xs font-body text-body-sm focus:border-light-primary focus:outline-none"
                />
              </label>

              <div className="grid grid-cols-2 gap-gutter-sm">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
                    City
                  </span>
                  <input
                    type="text"
                    maxLength={100}
                    value={draftCity}
                    onChange={(e) => setDraftCity(e.target.value)}
                    className="w-full bg-light-surface-container-lowest border border-light-outline-variant px-gutter-sm py-gutter-xs font-body text-body-sm focus:border-light-primary focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
                    Postal Code
                  </span>
                  <input
                    type="text"
                    maxLength={20}
                    value={draftPostal}
                    onChange={(e) => setDraftPostal(e.target.value)}
                    className="w-full bg-light-surface-container-lowest border border-light-outline-variant px-gutter-sm py-gutter-xs font-body text-body-sm focus:border-light-primary focus:outline-none"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
                  Country
                </span>
                <input
                  type="text"
                  maxLength={80}
                  placeholder="India"
                  value={draftCountry}
                  onChange={(e) => setDraftCountry(e.target.value)}
                  className="w-full bg-light-surface-container-lowest border border-light-outline-variant px-gutter-sm py-gutter-xs font-body text-body-sm focus:border-light-primary focus:outline-none"
                />
              </label>

              {profileError && (
                <p className="font-body text-body-sm text-light-error bg-light-error-container p-gutter-xs">
                  {profileError}
                </p>
              )}

              <div className="flex gap-gutter-sm pt-gutter-xs">
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="ut-btn flex-1 inline-flex items-center justify-center gap-1 bg-light-primary text-light-on-primary py-gutter-xs px-gutter-md font-label text-label-sm uppercase tracking-widest hover:bg-light-primary-container cursor-pointer"
                >
                  {savingProfile ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 ut-spinner" />
                      <span>Saving</span>
                    </>
                  ) : (
                    <span>Save Details</span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setEditingProfile(false)}
                  className="ut-btn border border-light-outline-variant text-light-on-surface py-gutter-xs px-gutter-md font-label text-label-sm uppercase tracking-widest hover:border-light-primary cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
                Default Shipping Address
              </span>
              {hasAddress ? (
                <>
                  {user?.addressLine1 && (
                    <p className="font-body text-body-md text-light-on-surface">
                      {user.addressLine1}
                    </p>
                  )}
                  {addressSecondary && (
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      {addressSecondary}
                    </p>
                  )}
                </>
              ) : (
                <div className="flex flex-col gap-gutter-xs">
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    No default shipping address saved yet.
                  </p>
                  <button
                    type="button"
                    onClick={() => setEditingProfile(true)}
                    className="self-start font-label text-label-sm uppercase tracking-wider text-light-primary underline hover:text-light-secondary cursor-pointer"
                  >
                    Add Shipping Address
                  </button>
                </div>
              )}
              {profileSaved && (
                <p className="inline-flex items-center gap-1 font-body text-body-sm text-success mt-gutter-xs">
                  <Check className="w-3.5 h-3.5" />
                  <span>Profile and shipping address updated.</span>
                </p>
              )}
            </div>
          )}

          <div className="flex flex-col gap-gutter-xs pt-gutter-sm border-t border-light-outline-variant">
            <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
              Membership Tier
            </span>
            <p className="font-body text-body-md text-light-on-surface">
              {user?.tier || 'Atelier Member'}
            </p>
          </div>
        </section>

        {/* Right: Private Order History */}
        <section className="lg:col-span-8 flex flex-col gap-gutter-lg">
          <div className="flex items-center justify-between gap-gutter-md">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Order History
            </h2>
            {!ordersLoading && orders.length > 0 && (
              <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant tabular-nums">
                {orders.length} {orders.length === 1 ? 'Order' : 'Orders'}
              </span>
            )}
          </div>

          {ordersLoading ? (
            <div className="bg-light-surface-container-low border border-light-outline-variant p-gutter-2xl text-center flex flex-col items-center gap-gutter-sm">
              <Loader2 className="w-5 h-5 ut-spinner text-light-on-surface-variant" />
              <p className="font-body text-body-md text-light-on-surface-variant">
                Loading your orders...
              </p>
            </div>
          ) : ordersError ? (
            <div className="bg-light-error-container border border-light-error/30 p-gutter-xl text-center flex flex-col items-center gap-gutter-md">
              <p className="font-body text-body-md text-light-error">{ordersError}</p>
              <button
                type="button"
                onClick={() => void refreshOrders()}
                className="ut-btn border border-light-primary text-light-primary px-gutter-lg py-gutter-xs font-label text-label-sm uppercase tracking-widest hover:bg-light-primary hover:text-light-on-primary cursor-pointer"
              >
                Retry
              </button>
            </div>
          ) : orders.length === 0 ? (
            <div className="ut-fade-up bg-light-surface-container-low border border-light-outline-variant p-gutter-2xl text-center flex flex-col items-center gap-gutter-md">
              <span className="w-12 h-12 rounded-full bg-light-surface-container-lowest border border-light-outline-variant flex items-center justify-center text-light-on-surface-variant">
                <Package className="w-5 h-5" strokeWidth={1.5} />
              </span>
              <p className="font-body text-body-lg text-light-on-surface max-w-md">
                You haven&apos;t placed any orders yet. Start shopping to see your orders here.
              </p>
              <button
                type="button"
                onClick={() => navigate('/collection')}
                className="ut-btn mt-gutter-xs inline-flex items-center justify-center bg-light-primary text-light-on-primary px-gutter-xl py-gutter-md rounded-none uppercase tracking-widest hover:bg-light-primary-container font-label text-label-lg cursor-pointer"
              >
                Start Shopping
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-gutter-md">
              {orders.map((order, idx) => {
                const isExpanded = expandedOrderId === order.id;
                const items = orderItemsMap[order.id];
                const isLoadingItems = itemsLoadingId === order.id;
                return (
                  <Reveal key={order.id} delay={idx * 75}>
                    <article className="ut-card bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
                      <div className="flex flex-wrap items-start justify-between gap-gutter-sm border-b border-light-surface-container pb-gutter-md">
                        <div className="flex flex-col gap-gutter-xs">
                          <span className="font-mono text-mono-sm text-light-on-surface">
                            ORDER #{order.id}
                          </span>
                          <span className="font-body text-body-sm text-light-on-surface-variant">
                            Placed {order.date}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-gutter-sm">
                          <span className="px-gutter-sm py-gutter-xs bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-label text-label-sm uppercase tracking-wider">
                            {order.paymentStatus}
                          </span>
                          <span className="px-gutter-sm py-gutter-xs bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm uppercase tracking-wider">
                            {order.deliveryStatus}
                          </span>
                          <span className="font-title text-title-md text-light-on-surface tabular-nums pl-gutter-xs">
                            {formatINR(order.total)}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-gutter-md">
                        <ImageWithFallback
                          src={resolveProductImage(order.productSlug, order.image)}
                          alt={order.title}
                          className="w-16 h-20 object-cover bg-light-surface-container-low border border-light-surface-container shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <h3 className="font-title text-title-sm text-light-on-surface">
                            {order.title}
                          </h3>
                          <p className="font-body text-body-sm text-light-on-surface-variant">
                            {order.summary}
                          </p>
                          <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                            Ship to: {order.shippingName}, {order.shippingAddress}, {order.shippingCity}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => void handleToggleOrderDetails(order.id)}
                          className="inline-flex items-center gap-1 font-label text-label-sm uppercase tracking-wider text-light-on-surface underline hover:text-light-secondary shrink-0 cursor-pointer"
                        >
                          <span>{isExpanded ? 'Hide Details' : 'Details'}</span>
                          {isExpanded ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>

                      {isExpanded && (
                        <div className="border-t border-light-surface-container pt-gutter-md flex flex-col gap-gutter-sm ut-fade-in">
                          {isLoadingItems ? (
                            <div className="inline-flex items-center gap-2 font-body text-body-sm text-light-on-surface-variant">
                              <Loader2 className="w-3.5 h-3.5 ut-spinner" />
                              <span>Loading purchased items...</span>
                            </div>
                          ) : items && items.length > 0 ? (
                            <div className="flex flex-col gap-gutter-sm">
                              {items.map((item) => (
                                <div
                                  key={item.id}
                                  className="flex items-center justify-between gap-gutter-md bg-light-surface-container-low p-gutter-sm border border-light-outline-variant/60"
                                >
                                  <div className="flex items-center gap-gutter-sm min-w-0">
                                    <ImageWithFallback
                                      src={resolveProductImage(item.slug, item.image, item.color)}
                                      alt={item.name}
                                      className="w-12 h-14 object-cover bg-light-surface-container-lowest shrink-0"
                                    />
                                    <div className="min-w-0">
                                      <button
                                        type="button"
                                        onClick={() => navigate(`/product/${item.slug}`)}
                                        className="font-title text-body-md text-light-on-surface hover:underline text-left truncate block cursor-pointer"
                                      >
                                        {item.name}
                                      </button>
                                      <p className="font-body text-body-sm text-light-on-surface-variant">
                                        {item.size} · {item.color} · Qty: {item.qty} · Unit: {formatINR(item.price)}
                                      </p>
                                    </div>
                                  </div>
                                  <span className="font-body text-body-md text-light-on-surface tabular-nums shrink-0">
                                    {formatINR(item.lineTotal)}
                                  </span>
                                </div>
                              ))}
                              <div className="flex flex-wrap justify-between gap-gutter-sm pt-gutter-xs text-light-on-surface-variant font-body text-body-sm">
                                <span>Subtotal: {formatINR(order.subtotal)}</span>
                                <span>Tax: {formatINR(order.tax)}</span>
                                <span className="text-light-on-surface font-medium">
                                  Total: {formatINR(order.total)}
                                </span>
                              </div>
                            </div>
                          ) : (
                            <p className="font-body text-body-sm text-light-on-surface-variant">
                              {order.summary}
                            </p>
                          )}
                        </div>
                      )}
                    </article>
                  </Reveal>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
