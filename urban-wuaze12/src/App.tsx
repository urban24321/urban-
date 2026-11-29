import React from 'react';
import { AdminDashboard } from './components/AdminDashboard.tsx';
import { CollectionPage } from './components/CollectionPage.tsx';
import { CreateYourOwnPage } from './components/CreateYourOwnPage.tsx';
import { Footer } from './components/Footer.tsx';
import { Header } from './components/Header.tsx';
import { HomePage } from './components/HomePage.tsx';
import { AboutPage, ContactPage } from './components/InfoPages.tsx';
import { Overlays } from './components/Overlays.tsx';
import { ProductDetailPage } from './components/ProductDetailPage.tsx';
import { AppProvider, useApp } from './contexts/AppContext.tsx';
import type { CollectionKey } from './types.ts';

function isValidCollection(val: string): val is CollectionKey {
  return val === 'men' || val === 'women' || val === 'group-trips' || val === 'accessories';
}

function RouterOutlet() {
  const { route } = useApp();
  const segments = route.split('/').filter(Boolean);

  if (segments.length === 0) {
    return <HomePage />;
  }

  if (segments[0] === 'collections' && segments[1] && isValidCollection(segments[1])) {
    return <CollectionPage collectionKey={segments[1]} subcategorySlug={segments[2]} />;
  }

  if (segments[0] === 'create-your-own') {
    return <CreateYourOwnPage />;
  }

  if (segments[0] === 'product' && segments[1]) {
    return <ProductDetailPage slug={segments[1]} />;
  }

  if (segments[0] === 'about') {
    return <AboutPage />;
  }

  if (segments[0] === 'contact') {
    return <ContactPage />;
  }

  if (segments[0] === 'admin') {
    return <AdminDashboard />;
  }

  return <HomePage />;
}

export default function App() {
  return (
    <AppProvider>
      <div className="min-h-screen flex flex-col bg-white text-neutral-950">
        <Header />
        <main className="flex-1">
          <RouterOutlet />
        </main>
        <Footer />
        <Overlays />
      </div>
    </AppProvider>
  );
}
