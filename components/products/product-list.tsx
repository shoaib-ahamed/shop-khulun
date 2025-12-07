'use client';

// =====================================================
// PRODUCT LIST COMPONENT
// Product list with search, filters, and optimistic updates
// =====================================================

import { useState } from 'react';
import { useProducts, useProductSearch, useUpdateProduct } from '@/hooks/use-products';
import { useOfflineSync } from '@/hooks/use-offline-sync';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Loader2, Search, Edit, Plus, Wifi, WifiOff } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ProductListProps {
  tenantId: string;
  showOfflineIndicator?: boolean;
}

export function ProductList({ tenantId, showOfflineIndicator = true }: ProductListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [language, setLanguage] = useState<'en' | 'bn'>('en');
  const [filters, setFilters] = useState<Record<string, any>>({});

  // Offline sync
  const { isOnline, pendingCount } = useOfflineSync(tenantId);

  // Products query
  const { data, isLoading, isError } = useProducts(tenantId, filters);

  // Search query
  const { data: searchResults } = useProductSearch(
    tenantId,
    searchQuery,
    language
  );

  const updateProduct = useUpdateProduct();

  const products = searchQuery ? searchResults?.products || [] : data?.products || [];


  console.log({products})

  const handleStockUpdate = async (productId: string, newStock: number) => {
    try {
      await updateProduct.mutateAsync({
        tenantId,
        id: productId,
        updates: { stock_quantity: newStock },
      });

      // Trigger low stock check
      const product = products.find((p: any) => p.id === productId);
      if (product && newStock <= product.low_stock_threshold) {
        import('@/lib/inngest/functions').then(({ InngestClient }) => {
          InngestClient.checkLowStock({
            tenantId,
            productId,
            productName: product.name_en,
            currentStock: newStock,
            threshold: product.low_stock_threshold,
          });
        });
      }
    } catch (error) {
      console.error('Failed to update stock:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="text-center text-destructive">
        Failed to load products
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header with online/offline status */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-2xl font-bold">Products</h2>
          {showOfflineIndicator && (
            <div className="flex items-center gap-2">
              {isOnline ? (
                <Wifi className="h-4 w-4 text-green-600" />
              ) : (
                <WifiOff className="h-4 w-4 text-red-600" />
              )}
              {!isOnline && pendingCount > 0 && (
                <Badge variant="secondary">
                  {pendingCount} pending sync
                </Badge>
              )}
            </div>
          )}
        </div>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Add Product
        </Button>
      </div>

      {/* Search and Filters */}
      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={`Search products in ${language === 'en' ? 'English' : 'Bangla'}...`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Button
          variant={language === 'en' ? 'default' : 'outline'}
          onClick={() => setLanguage('en')}
        >
          English
        </Button>
        <Button
          variant={language === 'bn' ? 'default' : 'outline'}
          onClick={() => setLanguage('bn')}
        >
          বাংলা
        </Button>
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {products.map((product: any) => (
          <ProductCard
            key={product.id}
            product={product}
            onStockUpdate={handleStockUpdate}
            isUpdating={updateProduct.isPending}
          />
        ))}
      </div>

      {/* Empty State */}
      {products.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No products found</p>
        </div>
      )}
    </div>
  );
}

interface ProductCardProps {
  product: any;
  onStockUpdate: (id: string, stock: number) => void;
  isUpdating: boolean;
}

function ProductCard({ product, onStockUpdate, isUpdating }: ProductCardProps) {
  const [isEditingStock, setIsEditingStock] = useState(false);
  const [stockValue, setStockValue] = useState(product.stock_quantity);

  const isLowStock = product.stock_quantity <= product.low_stock_threshold;
  const isOutOfStock = product.stock_quantity === 0;

  const handleStockSave = () => {
    onStockUpdate(product.id, stockValue);
    setIsEditingStock(false);
  };

  return (
    <Card className={cn(
      'transition-all hover:shadow-md',
      isOutOfStock && 'border-red-500',
      isLowStock && 'border-yellow-500'
    )}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <h3 className="font-semibold">
              {product.name_en || product.name_bn}
            </h3>
            <p className="text-sm text-muted-foreground">SKU: {product.sku}</p>
            <p className="text-lg font-bold mt-2">
              ৳{product.price.toLocaleString('en-BD')}
            </p>
          </div>
          {product.thumbnail_url && (
            <img
              src={product.thumbnail_url}
              alt={product.name_en}
              className="w-16 h-16 object-cover rounded"
            />
          )}
        </div>

        {/* Stock Management */}
        <div className="mt-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">Stock:</span>
            {isEditingStock ? (
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  value={stockValue}
                  onChange={(e) => setStockValue(parseInt(e.target.value))}
                  className="w-20 h-8"
                  autoFocus
                />
                <Button size="sm" onClick={handleStockSave} disabled={isUpdating}>
                  Save
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setIsEditingStock(false);
                    setStockValue(product.stock_quantity);
                  }}
                >
                  Cancel
                </Button>
              </div>
            ) : (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsEditingStock(true)}
                className="h-8"
              >
                {product.stock_quantity}
              </Button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {isOutOfStock && <Badge variant="destructive">Out of Stock</Badge>}
            {isLowStock && !isOutOfStock && (
              <Badge variant="secondary" className="bg-yellow-500 text-white">
                Low Stock
              </Badge>
            )}
            {!isLowStock && !isOutOfStock && (
              <Badge variant="secondary" className="bg-green-500 text-white">
                In Stock
              </Badge>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-4 flex gap-2">
          <Button variant="outline" size="sm" className="flex-1">
            <Edit className="h-4 w-4 mr-2" />
            Edit
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
