'use client';

import { useState, useEffect, useCallback } from 'react';
import { useStore, Product, getSessionId } from '@/lib/store';
import {
  Dialog,
  DialogContent,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

export function ProductDetail() {
  const { selectedProduct, setSelectedProduct, setIsCartOpen } = useStore();
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [currentImageType, setCurrentImageType] = useState<'front' | 'back'>('front');
  const [isAdding, setIsAdding] = useState(false);

  const product = selectedProduct;

  useEffect(() => {
    if (product) {
      const colors = [...new Set(product.variants.map((v) => v.color))];
      setSelectedColor(colors[0] || '');
      const sizes = [...new Set(product.variants.filter((v) => v.color === (colors[0] || '')).map((v) => v.size))];
      setSelectedSize(sizes[0] || '');
      setQuantity(1);
      setCurrentImageType('front');
    }
  }, [product]);

  const handleColorChange = useCallback((color: string) => {
    setSelectedColor(color);
    const sizes = [...new Set(product!.variants.filter((v) => v.color === color).map((v) => v.size))];
    if (!sizes.includes(selectedSize)) {
      setSelectedSize(sizes[0] || '');
    }
  }, [product, selectedSize]);

  if (!product) return null;

  const colors = [...new Set(product.variants.map((v) => v.color))];
  const sizes = [...new Set(product.variants.filter((v) => v.color === selectedColor).map((v) => v.size))];
  const currentVariant = product.variants.find((v) => v.color === selectedColor && v.size === selectedSize);
  const stockAvailable = currentVariant?.stock ?? 0;

  const frontImage = product.images.find((img) => img.type === 'front')?.url || product.images[0]?.url;
  const backImage = product.images.find((img) => img.type === 'back')?.url;

  const handleAddToCart = async () => {
    if (!selectedColor || !selectedSize) {
      toast.error('Please select color and size');
      return;
    }
    if (stockAvailable < quantity) {
      toast.error('Not enough stock available');
      return;
    }

    setIsAdding(true);
    try {
      const sessionId = getSessionId();
      const res = await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          productId: product.id,
          color: selectedColor,
          size: selectedSize,
          quantity,
        }),
      });

      if (res.ok) {
        toast.success(`${product.title} added to cart!`);
        // Refresh cart
        const cartRes = await fetch(`/api/cart?sessionId=${sessionId}`);
        if (cartRes.ok) {
          const items = await cartRes.json();
          useStore.getState().setCart(items);
        }
        setSelectedProduct(null);
        setIsCartOpen(true);
      } else {
        toast.error('Failed to add to cart');
      }
    } catch {
      toast.error('Failed to add to cart');
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <Dialog open={!!product} onOpenChange={(open) => !open && setSelectedProduct(null)}>
      <DialogContent className="max-w-4xl w-[95vw] max-h-[90vh] overflow-y-auto p-0 gap-0">
        <div className="grid md:grid-cols-2">
          {/* Image Section */}
          <div className="relative bg-gray-50 p-4 md:p-8">
            {/* Image type toggle */}
            {backImage && (
              <div className="absolute top-4 right-4 z-10 flex gap-1 rounded-lg bg-white/90 p-1 shadow-sm backdrop-blur-sm md:top-6 md:right-6">
                <Button
                  variant={currentImageType === 'front' ? 'default' : 'ghost'}
                  size="sm"
                  className={currentImageType === 'front' ? 'bg-emerald-600 hover:bg-emerald-700 h-7 text-xs' : 'h-7 text-xs'}
                  onClick={() => setCurrentImageType('front')}
                >
                  Front
                </Button>
                <Button
                  variant={currentImageType === 'back' ? 'default' : 'ghost'}
                  size="sm"
                  className={currentImageType === 'back' ? 'bg-emerald-600 hover:bg-emerald-700 h-7 text-xs' : 'h-7 text-xs'}
                  onClick={() => setCurrentImageType('back')}
                >
                  Back
                </Button>
              </div>
            )}
            <AnimatePresence mode="wait">
              <motion.div
                key={currentImageType}
                initial={{ opacity: 0, x: currentImageType === 'front' ? -20 : 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: currentImageType === 'front' ? 20 : -20 }}
                transition={{ duration: 0.3 }}
                className="aspect-square overflow-hidden rounded-lg"
              >
                <img
                  src={currentImageType === 'front' ? frontImage : (backImage || frontImage)}
                  alt={`${product.title} - ${currentImageType}`}
                  className="h-full w-full object-cover"
                />
              </motion.div>
            </AnimatePresence>
            {/* Thumbnail strip */}
            {product.images.length > 1 && (
              <div className="mt-3 flex gap-2">
                {product.images.map((img) => (
                  <button
                    key={img.id}
                    onClick={() => setCurrentImageType(img.type as 'front' | 'back')}
                    className={`h-16 w-16 overflow-hidden rounded-md border-2 transition-all ${
                      currentImageType === img.type ? 'border-emerald-600' : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <img src={img.url} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info Section */}
          <div className="flex flex-col p-5 md:p-8">
            <div className="mb-1 flex items-start justify-between">
              <div>
                <Badge variant="secondary" className="mb-2 bg-emerald-50 text-emerald-700 text-xs">
                  {product.category?.name}
                </Badge>
                <h2 className="text-2xl font-bold text-gray-900">{product.title}</h2>
              </div>
            </div>

            {/* Price */}
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-gray-900">
                ${product.price.toFixed(2)} USD
              </span>
              {product.compareAt && (
                <span className="text-base text-gray-400 line-through">
                  ${product.compareAt.toFixed(2)} USD
                </span>
              )}
              {product.compareAt && (
                <Badge className="bg-red-500 text-white text-xs">
                  {Math.round((1 - product.price / product.compareAt) * 100)}% OFF
                </Badge>
              )}
            </div>

            {/* Color Selection */}
            <div className="mt-6">
              <label className="text-sm font-semibold text-gray-700">
                Color: <span className="font-normal text-gray-500">{selectedColor}</span>
              </label>
              <div className="mt-2 flex flex-wrap gap-2">
                {colors.map((color) => (
                  <button
                    key={color}
                    onClick={() => handleColorChange(color)}
                    className={`flex items-center gap-2 rounded-lg border-2 px-3 py-2 text-sm transition-all ${
                      selectedColor === color
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                        : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <span
                      className="h-4 w-4 rounded-full border border-gray-200"
                      style={{ backgroundColor: getColorHex(color) }}
                    />
                    {color}
                  </button>
                ))}
              </div>
            </div>

            {/* Size Selection */}
            <div className="mt-5">
              <label className="text-sm font-semibold text-gray-700">Size</label>
              <div className="mt-2 flex flex-wrap gap-2">
                {sizes.map((size) => {
                  const variant = product.variants.find((v) => v.color === selectedColor && v.size === size);
                  const outOfStock = (variant?.stock ?? 0) === 0;
                  return (
                    <button
                      key={size}
                      onClick={() => !outOfStock && setSelectedSize(size)}
                      disabled={outOfStock}
                      className={`rounded-lg border-2 px-4 py-2 text-sm font-medium transition-all ${
                        outOfStock
                          ? 'cursor-not-allowed border-gray-100 bg-gray-50 text-gray-300'
                          : selectedSize === size
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                          : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Stock info */}
            {selectedSize && (
              <p className="mt-2 text-xs text-gray-500">
                {stockAvailable > 0 ? (
                  <span className="text-emerald-600">{stockAvailable} in stock</span>
                ) : (
                  <span className="text-red-500">Out of stock</span>
                )}
              </p>
            )}

            {/* Quantity */}
            <div className="mt-5">
              <label className="text-sm font-semibold text-gray-700">Quantity</label>
              <div className="mt-2 flex items-center gap-3">
                <div className="flex items-center rounded-lg border border-gray-200">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="h-10 w-10 rounded-none"
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="w-10 text-center text-sm font-semibold">{quantity}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setQuantity(Math.min(stockAvailable, quantity + 1))}
                    className="h-10 w-10 rounded-none"
                    disabled={quantity >= stockAvailable}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>

            {/* Add to Cart */}
            <Button
              onClick={handleAddToCart}
              disabled={isAdding || stockAvailable === 0}
              className="mt-6 h-12 bg-emerald-600 text-base font-semibold hover:bg-emerald-700 disabled:opacity-50"
              size="lg"
            >
              {isAdding ? (
                <span className="flex items-center gap-2">
                  <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Adding...
                </span>
              ) : stockAvailable === 0 ? (
                'Out of Stock'
              ) : (
                <>
                  <ShoppingBag className="mr-2 h-5 w-5" />
                  Add to Cart
                </>
              )}
            </Button>

            {/* Description */}
            <div className="mt-6 flex-1">
              <h3 className="text-sm font-semibold text-gray-700 mb-2">Description</h3>
              <p className="text-sm leading-relaxed text-gray-600">{product.description}</p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function getColorHex(color: string): string {
  const map: Record<string, string> = {
    Black: '#1a1a1a',
    Navy: '#1e3a5f',
    'Forest Green': '#2d5a27',
    White: '#f5f5f5',
    Charcoal: '#36454f',
    Default: '#e5e7eb',
  };
  return map[color] || '#9ca3af';
}
