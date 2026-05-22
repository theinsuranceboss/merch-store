'use client';

import { ShoppingBag, Shield, Store } from 'lucide-react';
import { useStore } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export function StoreHeader() {
  const { view, setView, cart, setIsCartOpen } = useStore();
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Store className="h-6 w-6 text-emerald-600" />
            <span className="text-xl font-bold tracking-tight text-gray-900">MERCH<span className="text-emerald-600">STORE</span></span>
          </div>
        </div>

        <nav className="flex items-center gap-2">
          <Button
            variant={view === 'store' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setView('store')}
            className={view === 'store' ? 'bg-emerald-600 hover:bg-emerald-700' : ''}
          >
            <Store className="mr-1.5 h-4 w-4" />
            Store
          </Button>
          <Button
            variant={view === 'admin' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setView('admin')}
            className={view === 'admin' ? 'bg-emerald-600 hover:bg-emerald-700' : ''}
          >
            <Shield className="mr-1.5 h-4 w-4" />
            Admin
          </Button>
          <div className="ml-2 h-6 w-px bg-gray-200" />
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsCartOpen(true)}
            className="relative"
          >
            <ShoppingBag className="h-4 w-4" />
            {cartCount > 0 && (
              <Badge className="absolute -right-2 -top-2 h-5 w-5 items-center justify-center rounded-full bg-emerald-600 p-0 text-[10px] text-white">
                {cartCount}
              </Badge>
            )}
          </Button>
        </nav>
      </div>
    </header>
  );
}
