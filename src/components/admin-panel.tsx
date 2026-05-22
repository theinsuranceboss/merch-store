'use client';

import { useState, useEffect, useCallback } from 'react';
import { useStore, Product, Category, PaymentConfig } from '@/lib/store';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Plus,
  Pencil,
  Trash2,
  Package,
  Tag,
  CreditCard,
  Save,
  X,
  GripVertical,
  ImagePlus,
} from 'lucide-react';
import { toast } from 'sonner';

export function AdminPanel() {
  const { products, categories, paymentConfigs, setProducts, setCategories, setPaymentConfigs } = useStore();

  const refreshData = useCallback(async () => {
    const [productsRes, categoriesRes, paymentRes] = await Promise.all([
      fetch('/api/products'),
      fetch('/api/categories'),
      fetch('/api/admin/payment-config'),
    ]);
    if (productsRes.ok) setProducts(await productsRes.json());
    if (categoriesRes.ok) setCategories(await categoriesRes.json());
    if (paymentRes.ok) setPaymentConfigs(await paymentRes.json());
  }, [setProducts, setCategories, setPaymentConfigs]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Admin Panel</h1>
          <p className="text-sm text-gray-500">Manage your store products, categories, and payments</p>
        </div>
        <Badge variant="secondary" className="bg-emerald-50 text-emerald-700">
          {products.length} Products
        </Badge>
      </div>

      <Tabs defaultValue="inventory" className="space-y-4">
        <TabsList className="bg-gray-100">
          <TabsTrigger value="inventory" className="data-[state=active]:bg-emerald-600 data-[state=active]:text-white">
            <Package className="mr-1.5 h-4 w-4" />
            Inventory
          </TabsTrigger>
          <TabsTrigger value="categories" className="data-[state=active]:bg-emerald-600 data-[state=active]:text-white">
            <Tag className="mr-1.5 h-4 w-4" />
            Categories
          </TabsTrigger>
          <TabsTrigger value="payments" className="data-[state=active]:bg-emerald-600 data-[state=active]:text-white">
            <CreditCard className="mr-1.5 h-4 w-4" />
            Payments
          </TabsTrigger>
        </TabsList>

        <TabsContent value="inventory">
          <InventoryTab products={products} categories={categories} onRefresh={refreshData} />
        </TabsContent>
        <TabsContent value="categories">
          <CategoriesTab categories={categories} onRefresh={refreshData} />
        </TabsContent>
        <TabsContent value="payments">
          <PaymentsTab configs={paymentConfigs} onRefresh={refreshData} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

/* ========================================
   INVENTORY TAB
   ======================================== */
function InventoryTab({
  products,
  categories,
  onRefresh,
}: {
  products: Product[];
  categories: Category[];
  onRefresh: () => Promise<void>;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [form, setForm] = useState({
    title: '',
    description: '',
    price: '',
    compareAt: '',
    categoryId: '',
  });
  const [imageInputs, setImageInputs] = useState<{ url: string; type: string; order: number }[]>([
    { url: '', type: 'front', order: 0 },
  ]);
  const [variantInputs, setVariantInputs] = useState<{ color: string; size: string; stock: number; sku: string }[]>([
    { color: '', size: 'S', stock: 0, sku: '' },
  ]);
  const [isSaving, setIsSaving] = useState(false);

  const resetForm = () => {
    setForm({ title: '', description: '', price: '', compareAt: '', categoryId: '' });
    setImageInputs([{ url: '', type: 'front', order: 0 }]);
    setVariantInputs([{ color: '', size: 'S', stock: 0, sku: '' }]);
    setEditingProduct(null);
    setIsEditing(false);
  };

  const openForEdit = (product: Product) => {
    setEditingProduct(product);
    setForm({
      title: product.title,
      description: product.description,
      price: String(product.price),
      compareAt: product.compareAt ? String(product.compareAt) : '',
      categoryId: product.categoryId,
    });
    setImageInputs(
      product.images.length > 0
        ? product.images.map((img) => ({ url: img.url, type: img.type, order: img.order }))
        : [{ url: '', type: 'front', order: 0 }]
    );
    setVariantInputs(
      product.variants.length > 0
        ? product.variants.map((v) => ({ color: v.color, size: v.size, stock: v.stock, sku: v.sku || '' }))
        : [{ color: '', size: 'S', stock: 0, sku: '' }]
    );
    setIsEditing(true);
  };

  const handleSave = async () => {
    if (!form.title || !form.price || !form.categoryId) {
      toast.error('Title, price, and category are required');
      return;
    }
    setIsSaving(true);
    try {
      const body = {
        ...form,
        id: editingProduct?.id,
        images: imageInputs.filter((i) => i.url),
        variants: variantInputs.filter((v) => v.color),
      };
      const res = await fetch('/api/admin/products', {
        method: editingProduct ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        toast.success(editingProduct ? 'Product updated!' : 'Product created!');
        resetForm();
        await onRefresh();
      } else {
        toast.error('Failed to save product');
      }
    } catch {
      toast.error('Failed to save product');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this product?')) return;
    try {
      const res = await fetch(`/api/admin/products?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success('Product deleted');
        await onRefresh();
      }
    } catch {
      toast.error('Failed to delete product');
    }
  };

  const filteredCategories = categories.filter((c) => c.slug !== 'all');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">Product Inventory</h2>
        <Button onClick={() => { resetForm(); setIsEditing(true); }} className="bg-emerald-600 hover:bg-emerald-700">
          <Plus className="mr-1.5 h-4 w-4" />
          Add Product
        </Button>
      </div>

      {/* Product List */}
      <div className="grid gap-3">
        {products.map((product) => {
          const frontImage = product.images.find((img) => img.type === 'front')?.url;
          return (
            <Card key={product.id} className="overflow-hidden">
              <div className="flex items-center gap-4 p-4">
                {frontImage ? (
                  <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg bg-gray-50">
                    <img src={frontImage} alt="" className="h-full w-full object-cover" />
                  </div>
                ) : (
                  <div className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-lg bg-gray-100">
                    <Package className="h-6 w-6 text-gray-400" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-900 truncate">{product.title}</h3>
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <span>${product.price.toFixed(2)}</span>
                    <span>•</span>
                    <span>{product.variants.length} variants</span>
                    <span>•</span>
                    <span>{product.category?.name}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={() => openForEdit(product)}>
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handleDelete(product.id)} className="text-red-500 hover:text-red-700 hover:bg-red-50">
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Edit/Create Dialog */}
      <Dialog open={isEditing} onOpenChange={(open) => !open && resetForm()}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingProduct ? 'Edit Product' : 'New Product'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-6 py-2">
            {/* Basic Info */}
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Title</Label>
                  <Input
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="Product title"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select value={form.categoryId} onValueChange={(v) => setForm({ ...form, categoryId: v })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {filteredCategories.map((cat) => (
                        <SelectItem key={cat.id} value={cat.id}>
                          {cat.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Product description"
                  rows={3}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Price (USD)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    placeholder="0.00"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Compare at Price (optional)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={form.compareAt}
                    onChange={(e) => setForm({ ...form, compareAt: e.target.value })}
                    placeholder="0.00"
                  />
                </div>
              </div>
            </div>

            <Separator />

            {/* Images */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-base font-semibold">Images</Label>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setImageInputs([...imageInputs, { url: '', type: 'gallery', order: imageInputs.length }])}
                >
                  <ImagePlus className="mr-1 h-3.5 w-3.5" />
                  Add Image
                </Button>
              </div>
              {imageInputs.map((img, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <Select value={img.type} onValueChange={(v) => {
                    const newImgs = [...imageInputs];
                    newImgs[idx] = { ...newImgs[idx], type: v };
                    setImageInputs(newImgs);
                  }}>
                    <SelectTrigger className="w-28">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="front">Front</SelectItem>
                      <SelectItem value="back">Back</SelectItem>
                      <SelectItem value="gallery">Gallery</SelectItem>
                    </SelectContent>
                  </Select>
                  <Input
                    value={img.url}
                    onChange={(e) => {
                      const newImgs = [...imageInputs];
                      newImgs[idx] = { ...newImgs[idx], url: e.target.value };
                      setImageInputs(newImgs);
                    }}
                    placeholder="/products/image.png"
                    className="flex-1"
                  />
                  {imageInputs.length > 1 && (
                    <Button variant="ghost" size="sm" onClick={() => setImageInputs(imageInputs.filter((_, i) => i !== idx))}>
                      <X className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              ))}
            </div>

            <Separator />

            {/* Variants */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-base font-semibold">Variants (Color / Size / Stock)</Label>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setVariantInputs([...variantInputs, { color: '', size: 'S', stock: 0, sku: '' }])}
                >
                  <Plus className="mr-1 h-3.5 w-3.5" />
                  Add Variant
                </Button>
              </div>
              <div className="max-h-64 overflow-y-auto space-y-2">
                {variantInputs.map((v, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <Input
                      value={v.color}
                      onChange={(e) => {
                        const newVariants = [...variantInputs];
                        newVariants[idx] = { ...newVariants[idx], color: e.target.value };
                        setVariantInputs(newVariants);
                      }}
                      placeholder="Color"
                      className="w-28"
                    />
                    <Select value={v.size} onValueChange={(val) => {
                      const newVariants = [...variantInputs];
                      newVariants[idx] = { ...newVariants[idx], size: val };
                      setVariantInputs(newVariants);
                    }}>
                      <SelectTrigger className="w-20">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {['S', 'M', 'L', 'XL', 'XXL', 'One Size'].map((s) => (
                          <SelectItem key={s} value={s}>{s}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Input
                      type="number"
                      value={v.stock}
                      onChange={(e) => {
                        const newVariants = [...variantInputs];
                        newVariants[idx] = { ...newVariants[idx], stock: parseInt(e.target.value) || 0 };
                        setVariantInputs(newVariants);
                      }}
                      placeholder="Stock"
                      className="w-20"
                    />
                    <Input
                      value={v.sku}
                      onChange={(e) => {
                        const newVariants = [...variantInputs];
                        newVariants[idx] = { ...newVariants[idx], sku: e.target.value };
                        setVariantInputs(newVariants);
                      }}
                      placeholder="SKU"
                      className="w-28"
                    />
                    {variantInputs.length > 1 && (
                      <Button variant="ghost" size="sm" onClick={() => setVariantInputs(variantInputs.filter((_, i) => i !== idx))}>
                        <X className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Save Button */}
            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" onClick={resetForm}>
                Cancel
              </Button>
              <Button onClick={handleSave} disabled={isSaving} className="bg-emerald-600 hover:bg-emerald-700">
                <Save className="mr-1.5 h-4 w-4" />
                {isSaving ? 'Saving...' : editingProduct ? 'Update Product' : 'Create Product'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ========================================
   CATEGORIES TAB
   ======================================== */
function CategoriesTab({
  categories,
  onRefresh,
}: {
  categories: Category[];
  onRefresh: () => Promise<void>;
}) {
  const [isAdding, setIsAdding] = useState(false);
  const [form, setForm] = useState({ name: '', slug: '', order: 0 });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const displayCategories = categories.filter((c) => c.slug !== 'all');

  const resetForm = () => {
    setForm({ name: '', slug: '', order: 0 });
    setEditingId(null);
    setIsAdding(false);
  };

  const startEdit = (cat: Category) => {
    setForm({ name: cat.name, slug: cat.slug, order: cat.order });
    setEditingId(cat.id);
    setIsAdding(true);
  };

  const handleSave = async () => {
    if (!form.name || !form.slug) {
      toast.error('Name and slug are required');
      return;
    }
    setIsSaving(true);
    try {
      const res = await fetch('/api/admin/categories', {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, id: editingId }),
      });
      if (res.ok) {
        toast.success(editingId ? 'Category updated!' : 'Category created!');
        resetForm();
        await onRefresh();
      } else {
        toast.error('Failed to save category');
      }
    } catch {
      toast.error('Failed to save category');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this category and all its products?')) return;
    try {
      const res = await fetch(`/api/admin/categories?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success('Category deleted');
        await onRefresh();
      }
    } catch {
      toast.error('Failed to delete category');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">Category Management</h2>
        <Button onClick={() => { resetForm(); setIsAdding(true); }} className="bg-emerald-600 hover:bg-emerald-700">
          <Plus className="mr-1.5 h-4 w-4" />
          Add Category
        </Button>
      </div>

      {/* Category List */}
      <div className="space-y-2">
        {displayCategories.map((cat) => (
          <Card key={cat.id}>
            <div className="flex items-center gap-3 p-4">
              <GripVertical className="h-4 w-4 text-gray-400 cursor-grab" />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-gray-900">{cat.name}</span>
                  <Badge variant="secondary" className="text-xs">{cat.slug}</Badge>
                </div>
                <span className="text-xs text-gray-500">Order: {cat.order}</span>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => startEdit(cat)}>
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                <Button variant="outline" size="sm" onClick={() => handleDelete(cat.id)} className="text-red-500 hover:text-red-700 hover:bg-red-50">
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={isAdding} onOpenChange={(open) => !open && resetForm()}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingId ? 'Edit Category' : 'New Category'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input
                value={form.name}
                onChange={(e) => {
                  const name = e.target.value;
                  setForm({ ...form, name, slug: name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') });
                }}
                placeholder="Category name"
              />
            </div>
            <div className="space-y-2">
              <Label>Slug</Label>
              <Input
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                placeholder="category-slug"
              />
            </div>
            <div className="space-y-2">
              <Label>Display Order</Label>
              <Input
                type="number"
                value={form.order}
                onChange={(e) => setForm({ ...form, order: parseInt(e.target.value) || 0 })}
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" onClick={resetForm}>Cancel</Button>
              <Button onClick={handleSave} disabled={isSaving} className="bg-emerald-600 hover:bg-emerald-700">
                <Save className="mr-1.5 h-4 w-4" />
                {isSaving ? 'Saving...' : editingId ? 'Update' : 'Create'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ========================================
   PAYMENTS TAB
   ======================================== */
function PaymentsTab({
  configs,
  onRefresh,
}: {
  configs: PaymentConfig[];
  onRefresh: () => Promise<void>;
}) {
  const [stripeForm, setStripeForm] = useState({ apiKey: '', link: '', isActive: false });
  const [paypalForm, setPaypalForm] = useState({ apiKey: '', link: '', isActive: false });
  const [isSaving, setIsSaving] = useState<string | null>(null);

  useEffect(() => {
    const stripe = configs.find((c) => c.provider === 'stripe');
    const paypal = configs.find((c) => c.provider === 'paypal');
    if (stripe) setStripeForm({ apiKey: stripe.apiKey || '', link: stripe.link || '', isActive: stripe.isActive });
    if (paypal) setPaypalForm({ apiKey: paypal.apiKey || '', link: paypal.link || '', isActive: paypal.isActive });
  }, [configs]);

  const handleSave = async (provider: 'stripe' | 'paypal') => {
    setIsSaving(provider);
    const form = provider === 'stripe' ? stripeForm : paypalForm;
    try {
      const res = await fetch('/api/admin/payment-config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider, ...form }),
      });
      if (res.ok) {
        toast.success(`${provider === 'stripe' ? 'Stripe' : 'PayPal'} configuration saved!`);
        await onRefresh();
      } else {
        toast.error('Failed to save configuration');
      }
    } catch {
      toast.error('Failed to save configuration');
    } finally {
      setIsSaving(null);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-lg font-semibold text-gray-900">Payment Gateway Configuration</h2>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Stripe Config */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100">
                  <CreditCard className="h-5 w-5 text-indigo-600" />
                </div>
                <div>
                  <CardTitle className="text-base">Stripe</CardTitle>
                  <CardDescription>Accept card payments via Stripe</CardDescription>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  checked={stripeForm.isActive}
                  onCheckedChange={(checked) => setStripeForm({ ...stripeForm, isActive: checked })}
                />
                <Label className="text-xs">{stripeForm.isActive ? 'Active' : 'Inactive'}</Label>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>API Key (Publishable Key)</Label>
              <Input
                type="password"
                value={stripeForm.apiKey}
                onChange={(e) => setStripeForm({ ...stripeForm, apiKey: e.target.value })}
                placeholder="pk_live_..."
              />
              <p className="text-xs text-gray-400">Your Stripe publishable key for client-side integration</p>
            </div>
            <div className="space-y-2">
              <Label>Payment Link (optional)</Label>
              <Input
                value={stripeForm.link}
                onChange={(e) => setStripeForm({ ...stripeForm, link: e.target.value })}
                placeholder="https://buy.stripe.com/..."
              />
              <p className="text-xs text-gray-400">Direct Stripe Payment Link for quick checkout</p>
            </div>
            <Button
              onClick={() => handleSave('stripe')}
              disabled={isSaving === 'stripe'}
              className="w-full bg-indigo-600 hover:bg-indigo-700"
            >
              <Save className="mr-1.5 h-4 w-4" />
              {isSaving === 'stripe' ? 'Saving...' : 'Save Stripe Config'}
            </Button>
          </CardContent>
        </Card>

        {/* PayPal Config */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100">
                  <CreditCard className="h-5 w-5 text-amber-600" />
                </div>
                <div>
                  <CardTitle className="text-base">PayPal</CardTitle>
                  <CardDescription>Accept payments via PayPal</CardDescription>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  checked={paypalForm.isActive}
                  onCheckedChange={(checked) => setPaypalForm({ ...paypalForm, isActive: checked })}
                />
                <Label className="text-xs">{paypalForm.isActive ? 'Active' : 'Inactive'}</Label>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>API Key (Client ID)</Label>
              <Input
                type="password"
                value={paypalForm.apiKey}
                onChange={(e) => setPaypalForm({ ...paypalForm, apiKey: e.target.value })}
                placeholder="AXs1w..."
              />
              <p className="text-xs text-gray-400">Your PayPal Client ID for SDK integration</p>
            </div>
            <div className="space-y-2">
              <Label>Payment Link (optional)</Label>
              <Input
                value={paypalForm.link}
                onChange={(e) => setPaypalForm({ ...paypalForm, link: e.target.value })}
                placeholder="https://paypal.me/..."
              />
              <p className="text-xs text-gray-400">Direct PayPal.me link for quick checkout</p>
            </div>
            <Button
              onClick={() => handleSave('paypal')}
              disabled={isSaving === 'paypal'}
              className="w-full bg-amber-500 hover:bg-amber-600"
            >
              <Save className="mr-1.5 h-4 w-4" />
              {isSaving === 'paypal' ? 'Saving...' : 'Save PayPal Config'}
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card className="border-dashed border-gray-200 bg-gray-50/50">
        <CardContent className="p-4">
          <p className="text-sm text-gray-500">
            <strong>Note:</strong> API Keys and Payment Links configured here will automatically bind to the checkout buttons in the customer cart. 
            When a payment link is provided, clicking checkout will redirect the customer to the payment page.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
