import { StoreProvider, useStore } from './context/StoreContext';
import { Layout } from './components/Layout';
import { ThreadAI } from './components/ThreadAI';
import { HomePage } from './pages/HomePage';
import { ProductListingPage } from './pages/ProductListingPage';
import { DepartmentCollectionPage } from './pages/DepartmentCollectionPage';
import { AccessoriesHubPage } from './pages/AccessoriesHubPage';
import { ProductDetailsPage } from './pages/ProductDetailsPage';
import { ShoppingCartPage } from './pages/ShoppingCartPage';
import { CreateAccountPage, SignInPage } from './pages/AuthPages';
import { AccountPage } from './pages/AccountPage';
import { ErrorBoundary } from './components/ErrorBoundary';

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
      {page}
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
