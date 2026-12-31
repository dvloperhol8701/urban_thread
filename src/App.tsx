import { lazy, Suspense } from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { Layout } from './components/Layout';
import { ThreadAI } from './components/ThreadAI';
import { ErrorBoundary } from './components/ErrorBoundary';

const HomePage = lazy(() =>
  import('./pages/HomePage').then((m) => ({ default: m.HomePage }))
);
const ProductListingPage = lazy(() =>
  import('./pages/ProductListingPage').then((m) => ({ default: m.ProductListingPage }))
);
const DepartmentCollectionPage = lazy(() =>
  import('./pages/DepartmentCollectionPage').then((m) => ({
    default: m.DepartmentCollectionPage,
  }))
);
const AccessoriesHubPage = lazy(() =>
  import('./pages/AccessoriesHubPage').then((m) => ({ default: m.AccessoriesHubPage }))
);
const ProductDetailsPage = lazy(() =>
  import('./pages/ProductDetailsPage').then((m) => ({ default: m.ProductDetailsPage }))
);
const ShoppingCartPage = lazy(() =>
  import('./pages/ShoppingCartPage').then((m) => ({ default: m.ShoppingCartPage }))
);
const SignInPage = lazy(() =>
  import('./pages/AuthPages').then((m) => ({ default: m.SignInPage }))
);
const CreateAccountPage = lazy(() =>
  import('./pages/AuthPages').then((m) => ({ default: m.CreateAccountPage }))
);
const AccountPage = lazy(() =>
  import('./pages/AccountPage').then((m) => ({ default: m.AccountPage }))
);

function RouteLoadingFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex-1 min-h-[50vh] flex flex-col items-center justify-center px-gutter-lg py-gutter-2xl bg-light-surface text-light-on-surface-variant"
    >
      <div className="w-6 h-6 border border-light-outline-variant border-t-light-primary rounded-full animate-spin mb-gutter-md" />
      <span className="font-label text-label-sm uppercase tracking-widest">
        Loading Collection
      </span>
    </div>
  );
}

function StoreRouter() {
  const { route } = useStore();

  let page;
  if (route === '/' || route === '/home') {
    page = <HomePage />;
  } else if (route === '/collection' || route === '/products') {
    page = <ProductListingPage />;
  } else if (route === '/men') {
    page = <DepartmentCollectionPage department="men" />;
  } else if (route === '/women') {
    page = <DepartmentCollectionPage department="women" />;
  } else if (route === '/shoes') {
    page = <DepartmentCollectionPage department="shoes" />;
  } else if (route === '/accessories') {
    page = <AccessoriesHubPage />;
  } else if (route === '/perfumes') {
    page = <DepartmentCollectionPage department="perfumes" />;
  } else if (route === '/eyewear') {
    page = <DepartmentCollectionPage department="eyewear" />;
  } else if (route === '/watches') {
    page = <DepartmentCollectionPage department="watches" />;
  } else if (route === '/bags') {
    page = <DepartmentCollectionPage department="bags" />;
  } else if (route === '/everyday-accessories') {
    page = <DepartmentCollectionPage department="everyday-accessories" />;
  } else if (route.startsWith('/product/')) {
    const slug = route.replace('/product/', '');
    page = <ProductDetailsPage slug={slug} />;
  } else if (route === '/cart') {
    page = <ShoppingCartPage />;
  } else if (route === '/login') {
    page = <SignInPage />;
  } else if (route === '/register') {
    page = <CreateAccountPage />;
  } else if (route === '/account') {
    page = <AccountPage />;
  } else {
    page = <HomePage />;
  }

  return (
    <Layout>
      <Suspense fallback={<RouteLoadingFallback />}>{page}</Suspense>
      <ThreadAI />
    </Layout>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StoreProvider>
        <StoreRouter />
      </StoreProvider>
    </ErrorBoundary>
  );
}
