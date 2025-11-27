'use client';

// =====================================================
// ORDER FORM COMPONENT
// POS order form with offline support and optimistic updates
// =====================================================

import { useState } from 'react';
import { useCreateOrder, useSyncOfflineOrders } from '@/hooks/use-orders';
import { useOfflineSync } from '@/hooks/use-offline-sync';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, Plus, Minus, ShoppingCart, Wifi, WifiOff } from 'lucide-react';
import { toast } from 'sonner';

interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
}

import { useTenant } from '@/context/tenant-context';

// ... imports

interface OrderFormProps {
  tenantId?: string;
  products: any[];
}

export function OrderForm({ tenantId: propTenantId, products }: OrderFormProps) {
  const { tenantId: contextTenantId } = useTenant();
  const tenantId = propTenantId || contextTenantId || '';
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerPhone, setCustomerPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'bkash' | 'nagad' | 'card'>('cash');

  const { isOnline, pendingCount, addOfflineOrder } = useOfflineSync(tenantId);
  const createOrder = useCreateOrder();
  const syncOfflineOrders = useSyncOfflineOrders();

  if (!tenantId) {
    return <div className="flex justify-center p-8"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  const addToCart = (product: any) => {
    const existing = cart.find(item => item.productId === product.id);
    if (existing) {
      setCart(cart.map(item =>
        item.productId === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setCart([...cart, {
        productId: product.id,
        name: product.name_en,
        price: product.price,
        quantity: 1,
      }]);
    }
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart(cart.filter(item => item.productId !== productId));
    } else {
      setCart(cart.map(item =>
        item.productId === productId
          ? { ...item, quantity }
          : item
      ));
    }
  };

  const getTotal = () => {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  };

  const handleSubmit = async () => {
    if (cart.length === 0) {
      toast.error('Cart is empty');
      return;
    }

    const orderData = {
      items: cart.map(item => ({
        product_id: item.productId,
        quantity: item.quantity,
        unit_price: item.price,
        total: item.price * item.quantity,
      })),
      customer_phone: customerPhone || null,
      payment_method: paymentMethod,
      total: getTotal(),
    };

    try {
      if (isOnline) {
        // Create order online
        await createOrder.mutateAsync({ tenantId, order: orderData });
        setCart([]);
        setCustomerPhone('');
        toast.success('Order completed successfully!');
      } else {
        // Add to offline queue
        addOfflineOrder({
          tenantId,
          items: orderData.items,
          total: orderData.total,
          paymentMethod: orderData.payment_method,
          customer: orderData.customer_phone ? { phone: orderData.customer_phone } : null,
        });

        setCart([]);
        setCustomerPhone('');
        toast.success('Order saved offline - will sync when online');
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to process order');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Products Grid */}
      <div className="lg:col-span-2 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">Products</h2>
          <div className="flex items-center gap-2">
            {isOnline ? (
              <Wifi className="h-4 w-4 text-green-600" />
            ) : (
              <WifiOff className="h-4 w-4 text-red-600" />
            )}
            {!isOnline && pendingCount > 0 && (
              <Badge variant="secondary">
                {pendingCount} pending
              </Badge>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {products.map((product) => (
            <Card
              key={product.id}
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => addToCart(product)}
            >
              <CardContent className="p-4 text-center">
                {product.thumbnail_url && (
                  <img
                    src={product.thumbnail_url}
                    alt={product.name_en}
                    className="w-full h-24 object-cover rounded mb-2"
                  />
                )}
                <h3 className="font-semibold text-sm">{product.name_en}</h3>
                <p className="text-lg font-bold text-primary mt-1">
                  ৳{product.price.toLocaleString('en-BD')}
                </p>
                {product.stock_quantity === 0 && (
                  <Badge variant="destructive" className="mt-2">
                    Out of Stock
                  </Badge>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Cart */}
      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5" />
              Cart ({cart.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Customer Phone */}
            <div>
              <label className="text-sm font-medium mb-2 block">
                Customer Phone (optional)
              </label>
              <Input
                placeholder="01XXXXXXXXX"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
              />
            </div>

            {/* Cart Items */}
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {cart.map((item) => (
                <div key={item.productId} className="flex items-center justify-between">
                  <div className="flex-1">
                    <p className="text-sm font-medium">{item.name}</p>
                    <p className="text-xs text-muted-foreground">
                      ৳{item.price.toLocaleString('en-BD')} each
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                    >
                      <Minus className="h-3 w-3" />
                    </Button>
                    <span className="w-8 text-center">{item.quantity}</span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            {cart.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">
                No items in cart
              </p>
            )}

            {/* Total */}
            {cart.length > 0 && (
              <>
                <div className="border-t pt-4">
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total:</span>
                    <span>৳{getTotal().toLocaleString('en-BD')}</span>
                  </div>
                </div>

                {/* Payment Method */}
                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Payment Method
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant={paymentMethod === 'cash' ? 'default' : 'outline'}
                      onClick={() => setPaymentMethod('cash')}
                      size="sm"
                    >
                      Cash
                    </Button>
                    <Button
                      variant={paymentMethod === 'bkash' ? 'default' : 'outline'}
                      onClick={() => setPaymentMethod('bkash')}
                      size="sm"
                    >
                      bKash
                    </Button>
                    <Button
                      variant={paymentMethod === 'nagad' ? 'default' : 'outline'}
                      onClick={() => setPaymentMethod('nagad')}
                      size="sm"
                    >
                      Nagad
                    </Button>
                    <Button
                      variant={paymentMethod === 'card' ? 'default' : 'outline'}
                      onClick={() => setPaymentMethod('card')}
                      size="sm"
                    >
                      Card
                    </Button>
                  </div>
                </div>

                {/* Submit Button */}
                <Button
                  className="w-full"
                  onClick={handleSubmit}
                  disabled={createOrder.isPending || syncOfflineOrders.isPending}
                >
                  {(createOrder.isPending || syncOfflineOrders.isPending) && (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  )}
                  {isOnline ? 'Complete Sale' : 'Save Offline'}
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
