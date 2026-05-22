'use client';

import { useStore, CartItemWithProduct, getSessionId } from '@/lib/store';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Minus, Plus, Trash2, CreditCard, ShoppingBag } from 'lucide-react';
import { toast } from 'sonner';

export function CartSidebar() {
  const { cart, isCartOpen, setIsCartOpen, setCart, paymentConfigs } = useStore();

  const subtotal = cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  const stripeConfig = paymentConfigs.find((c) => c.provider === 'stripe');
  const paypalConfig = paymentConfigs.find((c) => c.provider === 'paypal');

  const updateQuantity = async (itemId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      await removeItem(itemId);
      return;
    }
    try {
      const res = await fetch('/api/cart', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: itemId, quantity: newQuantity }),
      });
      if (res.ok) {
        const sessionId = getSessionId();
        const cartRes = await fetch(`/api/cart?sessionId=${sessionId}`);
        if (cartRes.ok) {
          const items = await cartRes.json();
          setCart(items);
        }
      }
    } catch {
      toast.error('Failed to update cart');
    }
  };

  const removeItem = async (itemId: string) => {
    try {
      const res = await fetch(`/api/cart?id=${itemId}`, { method: 'DELETE' });
      if (res.ok) {
        const sessionId = getSessionId();
        const cartRes = await fetch(`/api/cart?sessionId=${sessionId}`);
        if (cartRes.ok) {
          const items = await cartRes.json();
          setCart(items);
        }
        toast.success('Item removed from cart');
      }
    } catch {
      toast.error('Failed to remove item');
    }
  };

  const handleCheckout = (provider: 'stripe' | 'paypal') => {
    const config = provider === 'stripe' ? stripeConfig : paypalConfig;

    if (!config?.isActive) {
      toast.error(`${provider === 'stripe' ? 'Stripe' : 'PayPal'} is not configured. Please set up payment in Admin panel.`);
      return;
    }

    if (config.link) {
      window.open(config.link, '_blank');
    } else if (config.apiKey) {
      toast.info(`Checkout via ${provider === 'stripe' ? 'Stripe' : 'PayPal'} - Integration ready with API key`);
    } else {
      toast.error(`No payment link or API key configured for ${provider}`);
    }
  };

  return (
    <Sheet open={isCartOpen} onOpenChange={setIsCartOpen}>
      <SheetContent className="w-full sm:max-w-md flex flex-col">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-emerald-600" />
            Shopping Cart ({cart.length})
          </SheetTitle>
        </SheetHeader>

        {cart.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center text-gray-400">
            <ShoppingBag className="h-16 w-16 mb-4" />
            <p className="text-lg font-medium">Your cart is empty</p>
            <p className="text-sm">Add some products to get started</p>
          </div>
        ) : (
          <>
            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto py-4 space-y-4">
              {cart.map((item: CartItemWithProduct) => {
                const frontImage = item.product.images.find((img) => img.type === 'front')?.url || item.product.images[0]?.url;
                return (
                  <div key={item.id} className="flex gap-3 rounded-lg border border-gray-100 bg-gray-50/50 p-3">
                    <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-lg">
                      <img
                        src={frontImage}
                        alt={item.product.title}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex flex-1 flex-col">
                      <div className="flex items-start justify-between">
                        <h4 className="text-sm font-semibold text-gray-900 line-clamp-1">{item.product.title}</h4>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeItem(item.id)}
                          className="h-6 w-6 p-0 text-gray-400 hover:text-red-500"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                      <p className="text-xs text-gray-500">
                        {item.color} / {item.size}
                      </p>
                      <div className="mt-auto flex items-center justify-between">
                        <div className="flex items-center gap-1 rounded-md border border-gray-200 bg-white">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="h-7 w-7 p-0"
                          >
                            <Minus className="h-3 w-3" />
                          </Button>
                          <span className="w-6 text-center text-xs font-semibold">{item.quantity}</span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="h-7 w-7 p-0"
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                        </div>
                        <span className="text-sm font-bold text-gray-900">
                          ${(item.product.price * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Subtotal & Checkout */}
            <div className="border-t pt-4 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">Subtotal</span>
                <span className="text-lg font-bold text-gray-900">${subtotal.toFixed(2)} USD</span>
              </div>
              <p className="text-xs text-gray-400">Shipping and taxes calculated at checkout</p>

              <Separator />

              {/* Checkout Buttons */}
              <div className="space-y-2">
                <Button
                  onClick={() => handleCheckout('stripe')}
                  className="w-full h-11 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold"
                  size="lg"
                >
                  <CreditCard className="mr-2 h-4 w-4" />
                  Pay with Stripe
                </Button>
                <Button
                  onClick={() => handleCheckout('paypal')}
                  className="w-full h-11 bg-amber-500 hover:bg-amber-600 text-white font-semibold"
                  size="lg"
                >
                  <CreditCard className="mr-2 h-4 w-4" />
                  Pay with PayPal
                </Button>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
