'use client';

import { useEffect, useState } from 'react';
import { useStore, getSessionId } from '@/lib/store';
import { StoreHeader } from '@/components/store-header';
import { ProductGrid } from '@/components/product-grid';
import { ProductDetail } from '@/components/product-detail';
import { CartSidebar } from '@/components/cart-sidebar';
import { AdminPanel } from '@/components/admin-panel';

export default function Home() {
  const { view, setProducts, setCategories, setCart, setPaymentConfigs } = useStore();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        // Seed the database first
        await fetch('/api/seed');

        // Load all data
        const [productsRes, categoriesRes, paymentRes] = await Promise.all([
          fetch('/api/products'),
          fetch('/api/categories'),
          fetch('/api/admin/payment-config'),
        ]);

        if (productsRes.ok) setProducts(await productsRes.json());
        if (categoriesRes.ok) setCategories(await categoriesRes.json());
        if (paymentRes.ok) setPaymentConfigs(await paymentRes.json());

        // Load cart
        const sessionId = getSessionId();
        const cartRes = await fetch(`/api/cart?sessionId=${sessionId}`);
        if (cartRes.ok) setCart(await cartRes.json());
      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, [setProducts, setCategories, setCart, setPaymentConfigs]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-4">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-emerald-600 border-t-transparent" />
          <p className="text-sm text-gray-500">Loading store...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <StoreHeader />
      <main className="flex-1 container mx-auto px-4 md:px-6 py-6 md:py-10">
        {view === 'store' ? (
          <ProductGrid />
        ) : (
          <AdminPanel />
        )}
      </main>
      <footer className="mt-auto border-t bg-gray-50 py-6">
        <div className="container mx-auto px-4 md:px-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm text-gray-500">
              &copy; {new Date().getFullYear()} MERCHSTORE. All rights reserved.
            </p>
            <div className="flex items-center gap-4 text-sm text-gray-400">
              <span>Privacy Policy</span>
              <span>Terms of Service</span>
              <span>Contact</span>
            </div>
          </div>
        </div>
      </footer>
      <ProductDetail />
      <CartSidebar />
    </div>
  );
}
