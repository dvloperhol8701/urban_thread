import React, { useState } from 'react';
import { Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CartDrawer } from './CartDrawer';

export function Layout({ children }: { children: React.ReactNode }) {
  const { route, navigate, cartCount, cartPulseKey, openCartDrawer, isSignedIn } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchDraft, setSearchDraft] = useState('');

  const accountPath = isSignedIn ? '/account' : '/login';

  const navItems = [
    { label: 'Women', path: '/women' },
    { label: 'Men', path: '/men' },
    { label: 'Shoes', path: '/shoes' },
    { label: 'Accessories', path: '/accessories' },
  ];

  const isAccessoriesSection = [
    '/accessories',
    '/perfumes',
    '/eyewear',
    '/watches',
    '/bags',
    '/everyday-accessories',
  ].includes(route);

  const handleNav = (path: string) => {
    setMobileOpen(false);
    setSearchOpen(false);
    navigate(path);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchDraft.trim();
    setSearchOpen(false);
    if (q) {
      navigate(`/collection?q=${encodeURIComponent(q)}`);
    } else {
      navigate('/collection');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      {/* Announcement Bar */}
      <div className="bg-light-primary text-light-on-primary py-gutter-sm px-gutter-lg text-center">
        <p className="font-label text-label-sm uppercase tracking-widest">
          Complimentary Express Shipping on Orders Over ₹15,000 · Autumn / Winter Collection
        </p>
      </div>

      {/* Primary Navigation Shell */}
      <header className="sticky top-0 z-40 bg-light-surface-container-lowest/95 backdrop-blur-sm border-b border-light-outline-variant transition-colors duration-state-change">
        <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-2xl h-20 flex items-center justify-between gap-gutter-xs sm:gap-gutter-md">
          {/* Mobile Menu Toggle */}
          <div className="flex items-center lg:hidden">
            <button
              type="button"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              onClick={() => {
                setSearchOpen(false);
                setMobileOpen((o) => !o);
              }}
              className="ut-btn inline-flex items-center justify-center w-10 h-10 rounded-full text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
            >
              <span className="transition-transform duration-200">
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </span>
            </button>
          </div>

          {/* Desktop Left Categories */}
          <nav aria-label="Primary categories" className="hidden lg:flex items-center gap-gutter-xl">
            {navItems.map((item) => {
              const active =
                route === item.path ||
                (item.path === '/accessories' && isAccessoriesSection);
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => handleNav(item.path)}
                  className={`ut-nav-link font-label text-label-lg uppercase tracking-widest whitespace-nowrap shrink-0 transition-colors duration-state-change cursor-pointer ${
                    active
                      ? 'is-active text-light-primary'
                      : 'text-light-on-surface hover:text-light-secondary'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => handleNav('/')}
            className="font-display text-title-lg sm:text-headline-sm lg:text-headline-md tracking-wider text-light-on-surface uppercase whitespace-nowrap shrink-0 cursor-pointer transition-opacity duration-state-change hover:opacity-80"
          >
            URBAN THREAD
          </button>

          {/* Right Utility Actions */}
          <div className="flex items-center gap-0 sm:gap-gutter-xs shrink-0">
            <button
              type="button"
              aria-label="Search collection"
              aria-expanded={searchOpen}
              onClick={() => {
                setMobileOpen(false);
                setSearchOpen((o) => !o);
              }}
              className={`ut-btn inline-flex items-center justify-center w-10 h-10 rounded-full cursor-pointer ${
                searchOpen
                  ? 'bg-light-surface-container-low text-light-primary'
                  : 'text-light-on-surface hover:bg-light-surface-container-low'
              }`}
            >
              <Search className="w-[18px] h-[18px]" strokeWidth={1.75} />
            </button>
            <button
              type="button"
              aria-label={isSignedIn ? 'My Account' : 'Sign In'}
              onClick={() => handleNav(accountPath)}
              className={`ut-btn inline-flex items-center justify-center w-10 h-10 rounded-full cursor-pointer ${
                route === '/account' || route === '/login' || route === '/register'
                  ? 'bg-light-surface-container-low text-light-primary'
                  : 'text-light-on-surface hover:bg-light-surface-container-low'
              }`}
            >
              <User className="w-[18px] h-[18px]" strokeWidth={1.75} />
            </button>
            <button
              type="button"
              aria-label={`Open shopping bag with ${cartCount} items`}
              onClick={() => {
                setMobileOpen(false);
                setSearchOpen(false);
                openCartDrawer();
              }}
              className={`ut-btn relative inline-flex items-center justify-center w-10 h-10 rounded-full cursor-pointer ${
                route === '/cart'
                  ? 'bg-light-surface-container-low text-light-primary'
                  : 'text-light-on-surface hover:bg-light-surface-container-low'
              }`}
            >
              <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.75} />
              <span
                key={cartPulseKey}
                className="ut-badge-pop absolute top-1 right-1 min-w-4 h-4 px-1 rounded-full bg-light-primary text-light-on-primary font-label text-[10px] leading-none flex items-center justify-center tabular-nums"
              >
                {cartCount}
              </span>
            </button>
          </div>
        </div>

        {/* Smooth Animated Editorial Search Dropdown */}
        <div
          className={`ut-collapse ${searchOpen ? 'is-open border-t border-light-outline-variant' : ''}`}
          aria-hidden={!searchOpen}
        >
          <div className="bg-light-surface-container-lowest">
            <form
              onSubmit={handleSearchSubmit}
              className="max-w-7xl mx-auto px-gutter-lg lg:px-gutter-2xl py-gutter-md flex items-center gap-gutter-md"
            >
              <Search className="w-4 h-4 text-light-on-surface-variant shrink-0" />
              <input
                type="search"
                tabIndex={searchOpen ? 0 : -1}
                value={searchDraft}
                onChange={(e) => setSearchDraft(e.target.value)}
                placeholder="Search wool coats, cashmere, fragrances, eyewear..."
                className="flex-1 bg-transparent border-0 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:ring-0"
              />
              <button
                type="submit"
                tabIndex={searchOpen ? 0 : -1}
                className="ut-btn bg-light-primary text-light-on-primary px-gutter-lg py-gutter-xs font-label text-label-sm uppercase tracking-widest hover:bg-light-primary-container cursor-pointer whitespace-nowrap shrink-0"
              >
                Search
              </button>
              <button
                type="button"
                aria-label="Close search"
                tabIndex={searchOpen ? 0 : -1}
                onClick={() => setSearchOpen(false)}
                className="p-1 text-light-on-surface-variant hover:text-light-on-surface transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>

        {/* Smooth Animated Mobile Navigation Drawer */}
        <div
          className={`lg:hidden ut-collapse ${mobileOpen ? 'is-open border-t border-light-outline-variant' : ''}`}
          aria-hidden={!mobileOpen}
        >
          <div className="bg-light-surface-container-lowest px-gutter-lg">
            <nav aria-label="Mobile navigation" className="flex flex-col gap-gutter-md py-gutter-lg">
              {navItems.map((item) => (
                <button
                  key={item.path}
                  type="button"
                  tabIndex={mobileOpen ? 0 : -1}
                  onClick={() => handleNav(item.path)}
                  className="text-left font-label text-label-lg uppercase tracking-widest text-light-on-surface py-gutter-xs border-b border-light-surface-container transition-colors hover:text-light-secondary"
                >
                  {item.label}
                </button>
              ))}
              <button
                type="button"
                tabIndex={mobileOpen ? 0 : -1}
                onClick={() => handleNav(accountPath)}
                className="text-left font-label text-label-lg uppercase tracking-widest text-light-on-surface py-gutter-xs border-b border-light-surface-container transition-colors hover:text-light-secondary"
              >
                {isSignedIn ? 'My Account' : 'Account'}
              </button>
              <button
                type="button"
                tabIndex={mobileOpen ? 0 : -1}
                onClick={() => {
                  setMobileOpen(false);
                  openCartDrawer();
                }}
                className="text-left font-label text-label-lg uppercase tracking-widest text-light-on-surface py-gutter-xs transition-colors hover:text-light-secondary"
              >
                Shopping Bag ({cartCount})
              </button>
            </nav>
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col">
        <div key={route} className="flex-1 flex flex-col ut-fade-in">
          {children}
        </div>
      </main>

      {/* Slide-Over Cart Drawer */}
      <CartDrawer />

      {/* Professional Footer */}
      <footer className="bg-light-primary text-light-on-primary border-t border-light-primary-container">
        <div className="max-w-7xl mx-auto px-gutter-lg lg:px-gutter-2xl py-gutter-2xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-xl">
          <div className="flex flex-col gap-gutter-sm">
            <span className="font-display text-headline-sm uppercase tracking-wider">
              URBAN THREAD
            </span>
            <p className="font-body text-body-sm text-light-surface-container-highest max-w-xs text-pretty">
              Contemporary menswear and womenswear crafted with architectural precision and natural, enduring textiles.
            </p>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <h3 className="font-label text-label-md uppercase tracking-widest text-beige-subtle">
              Shop
            </h3>
            <ul className="flex flex-col gap-gutter-xs font-body text-body-sm text-light-surface-container-low">
              <li>
                <button type="button" onClick={() => handleNav('/women')} className="ut-subtle-link hover:text-beige-subtle transition-colors cursor-pointer">
                  Women&apos;s Collection
                </button>
              </li>
              <li>
                <button type="button" onClick={() => handleNav('/men')} className="ut-subtle-link hover:text-beige-subtle transition-colors cursor-pointer">
                  Men&apos;s Collection
                </button>
              </li>
              <li>
                <button type="button" onClick={() => handleNav('/shoes')} className="ut-subtle-link hover:text-beige-subtle transition-colors cursor-pointer">
                  Footwear
                </button>
              </li>
              <li>
                <button type="button" onClick={() => handleNav('/accessories')} className="ut-subtle-link hover:text-beige-subtle transition-colors cursor-pointer">
                  Accessories &amp; Lifestyle
                </button>
              </li>
            </ul>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <h3 className="font-label text-label-md uppercase tracking-widest text-beige-subtle">
              {isAccessoriesSection ? 'Lifestyle' : 'Client Care'}
            </h3>
            {isAccessoriesSection ? (
              <ul className="flex flex-col gap-gutter-xs font-body text-body-sm text-light-surface-container-low">
                <li>
                  <button type="button" onClick={() => handleNav('/perfumes')} className="ut-subtle-link hover:text-beige-subtle transition-colors cursor-pointer">
                    Perfumes &amp; Fragrances
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleNav('/eyewear')} className="ut-subtle-link hover:text-beige-subtle transition-colors cursor-pointer">
                    Eyewear
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleNav('/watches')} className="ut-subtle-link hover:text-beige-subtle transition-colors cursor-pointer">
                    Watches
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleNav('/bags')} className="ut-subtle-link hover:text-beige-subtle transition-colors cursor-pointer">
                    Bags &amp; Backpacks
                  </button>
                </li>
              </ul>
            ) : (
              <ul className="flex flex-col gap-gutter-xs font-body text-body-sm text-light-surface-container-low">
                <li>
                  <button type="button" onClick={() => handleNav('/cart')} className="ut-subtle-link hover:text-beige-subtle transition-colors cursor-pointer">
                    Shipping &amp; Delivery
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleNav('/cart')} className="ut-subtle-link hover:text-beige-subtle transition-colors cursor-pointer">
                    Returns &amp; Exchanges
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleNav('/product/double-breasted-wool-overcoat')} className="ut-subtle-link hover:text-beige-subtle transition-colors cursor-pointer">
                    Garment Care Guide
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleNav('/collection')} className="ut-subtle-link hover:text-beige-subtle transition-colors cursor-pointer">
                    All Collections
                  </button>
                </li>
              </ul>
            )}
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <h3 className="font-label text-label-md uppercase tracking-widest text-beige-subtle">
              Atelier
            </h3>
            <ul className="flex flex-col gap-gutter-xs font-body text-body-sm text-light-surface-container-low">
              <li>142 Mercer Street, New York</li>
              <li>Mon – Sat: 10:00 – 19:00</li>
              <li>atelier@urbanthread.com</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-light-primary-container">
          <div className="max-w-7xl mx-auto px-gutter-lg lg:px-gutter-2xl py-gutter-md flex flex-col sm:flex-row items-center justify-between gap-gutter-sm">
            <p className="font-body text-body-sm text-light-surface-container-highest">
              © 2026 URBAN THREAD. All rights reserved.
            </p>
            <p className="font-label text-label-sm uppercase tracking-widest text-light-surface-container-highest">
              INR (₹) · Worldwide Express
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
