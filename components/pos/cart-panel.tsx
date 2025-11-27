"use client"

import { useState } from "react"
import { usePOSStore } from "@/lib/pos-store"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Search, User, Plus, Minus, Trash2, Percent, CreditCard, Banknote, Smartphone, ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"

export function CartPanel() {
  const {
    cart,
    language,
    selectedCustomer,
    setSelectedCustomer,
    recentCustomers,
    updateCartQuantity,
    removeFromCart,
    setItemDiscount,
    cartDiscount,
    setCartDiscount,
    getSubtotal,
    getTax,
    getTotal,
    startPayment,
    holdOrder,
    retrieveOrder,
    voidCart,
    heldOrders,
    setCurrentScreen,
  } = usePOSStore()

  const [customerSearch, setCustomerSearch] = useState("")
  const [showDiscount, setShowDiscount] = useState<string | null>(null)

  const subtotal = getSubtotal()
  const tax = getTax()
  const total = getTotal()

  const filteredCustomers = recentCustomers.filter(
    (c) => c.name.toLowerCase().includes(customerSearch.toLowerCase()) || c.phone.includes(customerSearch),
  )

  return (
    <div className="flex flex-col h-full bg-card">
      {/* Customer selector */}
      <div className="p-3 border-b border-border">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="w-full justify-between bg-transparent">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4" />
                {selectedCustomer ? (
                  <span className="truncate">{selectedCustomer.name}</span>
                ) : (
                  <span className="text-muted-foreground">
                    {language === "bn" ? "কাস্টমার নির্বাচন করুন" : "Select Customer"}
                  </span>
                )}
              </div>
              <ChevronDown className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-72">
            <div className="p-2">
              <div className="relative">
                <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder={language === "bn" ? "খুঁজুন..." : "Search..."}
                  value={customerSearch}
                  onChange={(e) => setCustomerSearch(e.target.value)}
                  className="pl-8 h-8"
                />
              </div>
            </div>
            {selectedCustomer && (
              <DropdownMenuItem onClick={() => setSelectedCustomer(null)}>
                <span className="text-muted-foreground">{language === "bn" ? "কাস্টমার সরান" : "Clear customer"}</span>
              </DropdownMenuItem>
            )}
            {filteredCustomers.map((customer) => (
              <DropdownMenuItem key={customer.id} onClick={() => setSelectedCustomer(customer)}>
                <div>
                  <p className="font-medium">{customer.name}</p>
                  <p className="text-xs text-muted-foreground">{customer.phone}</p>
                </div>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Cart items */}
      <div className="flex-1 overflow-y-auto">
        {cart.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground p-4">
            <Banknote className="w-12 h-12 mb-2 opacity-50" />
            <p className="text-center">{language === "bn" ? "কার্ট খালি" : "Cart is empty"}</p>
            <p className="text-xs text-center mt-1">
              {language === "bn" ? "পণ্য যোগ করতে ট্যাপ করুন" : "Tap products to add"}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {cart.map((item) => (
              <div key={item.product.id} className="p-3 flex gap-3">
                {/* Product image */}
                <div className="w-12 h-12 rounded-md bg-muted overflow-hidden shrink-0">
                  <img
                    src={item.product.image || "/placeholder.svg"}
                    alt={item.product.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Product details */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">
                    {language === "bn" ? item.product.nameBn : item.product.name}
                  </p>
                  <p className="text-sm text-primary font-semibold">
                    ৳{item.product.price}
                    {item.discount > 0 && <span className="text-xs text-destructive ml-1">-৳{item.discount}</span>}
                  </p>

                  {/* Quantity controls */}
                  <div className="flex items-center gap-2 mt-1">
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-7 w-7 bg-transparent"
                      onClick={() => updateCartQuantity(item.product.id, item.quantity - 1)}
                    >
                      <Minus className="w-3 h-3" />
                    </Button>
                    <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-7 w-7 bg-transparent"
                      onClick={() => updateCartQuantity(item.product.id, item.quantity + 1)}
                    >
                      <Plus className="w-3 h-3" />
                    </Button>

                    {/* Item discount */}
                    <Button
                      variant="ghost"
                      size="icon"
                      className={cn("h-7 w-7", item.discount > 0 && "text-destructive")}
                      onClick={() => setShowDiscount(showDiscount === item.product.id ? null : item.product.id)}
                    >
                      <Percent className="w-3 h-3" />
                    </Button>

                    {/* Delete */}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-destructive hover:text-destructive"
                      onClick={() => removeFromCart(item.product.id)}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>

                  {/* Item discount input */}
                  {showDiscount === item.product.id && (
                    <div className="flex items-center gap-2 mt-2">
                      <Input
                        type="number"
                        placeholder="৳"
                        className="h-8 w-20"
                        value={item.discount || ""}
                        onChange={(e) => setItemDiscount(item.product.id, Number(e.target.value) || 0)}
                      />
                      <span className="text-xs text-muted-foreground">
                        {language === "bn" ? "ডিসকাউন্ট" : "discount"}
                      </span>
                    </div>
                  )}
                </div>

                {/* Line total */}
                <div className="text-right">
                  <p className="text-sm font-bold">৳{item.product.price * item.quantity - item.discount}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Totals */}
      {cart.length > 0 && (
        <div className="border-t border-border p-3 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">{language === "bn" ? "সাবটোটাল" : "Subtotal"}</span>
            <span>৳{subtotal}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">{language === "bn" ? "ট্যাক্স (৫%)" : "Tax (5%)"}</span>
            <span>৳{tax}</span>
          </div>
          <div className="flex justify-between text-sm items-center">
            <span className="text-muted-foreground">{language === "bn" ? "ডিসকাউন্ট" : "Discount"}</span>
            <Input
              type="number"
              placeholder="৳"
              className="h-7 w-20 text-right"
              value={cartDiscount || ""}
              onChange={(e) => setCartDiscount(Number(e.target.value) || 0)}
            />
          </div>
          <div className="flex justify-between text-lg font-bold pt-2 border-t border-border">
            <span>{language === "bn" ? "মোট" : "Total"}</span>
            <span className="text-primary">৳{total}</span>
          </div>
        </div>
      )}

      {/* Payment buttons */}
      {cart.length > 0 && (
        <div className="p-3 border-t border-border space-y-2">
          {/* Payment method selector */}
          <div className="grid grid-cols-3 gap-2">
            <Button variant="outline" className="flex-col h-14 bg-transparent" onClick={() => startPayment("cash")}>
              <Banknote className="w-5 h-5 mb-1" />
              <span className="text-xs">{language === "bn" ? "নগদ" : "Cash"}</span>
            </Button>
            <Button
              variant="outline"
              className="flex-col h-14 text-[#E2136E] border-[#E2136E]/30 hover:bg-[#E2136E]/10 bg-transparent"
              onClick={() => startPayment("bkash")}
            >
              <Smartphone className="w-5 h-5 mb-1" />
              <span className="text-xs">bKash</span>
            </Button>
            <Button variant="outline" className="flex-col h-14 bg-transparent" onClick={() => startPayment("card")}>
              <CreditCard className="w-5 h-5 mb-1" />
              <span className="text-xs">{language === "bn" ? "কার্ড" : "Card"}</span>
            </Button>
          </div>

          {/* Charge button */}
          <Button
            className="w-full h-12 text-lg font-bold bg-success hover:bg-success/90 text-success-foreground"
            onClick={() => startPayment("cash")}
          >
            {language === "bn" ? `চার্জ ৳${total}` : `CHARGE ৳${total}`}
          </Button>
        </div>
      )}

      {/* Bottom bar actions */}
      <div className="grid grid-cols-4 border-t border-border">
        <Button variant="ghost" className="h-11 rounded-none text-xs" onClick={holdOrder} disabled={cart.length === 0}>
          {language === "bn" ? "হোল্ড" : "Hold"}
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-11 rounded-none text-xs relative">
              {language === "bn" ? "রিট্রিভ" : "Retrieve"}
              {heldOrders.length > 0 && (
                <span className="absolute top-1 right-1 bg-primary text-primary-foreground text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
                  {heldOrders.length}
                </span>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            {heldOrders.length === 0 ? (
              <DropdownMenuItem disabled>
                {language === "bn" ? "কোনো হোল্ড অর্ডার নেই" : "No held orders"}
              </DropdownMenuItem>
            ) : (
              heldOrders.map((order) => (
                <DropdownMenuItem key={order.id} onClick={() => retrieveOrder(order.id)}>
                  <div>
                    <p className="font-medium">#{order.orderNumber}</p>
                    <p className="text-xs text-muted-foreground">
                      ৳{order.total} • {order.items.length} items
                    </p>
                  </div>
                </DropdownMenuItem>
              ))
            )}
          </DropdownMenuContent>
        </DropdownMenu>
        <Button
          variant="ghost"
          className="h-11 rounded-none text-xs text-destructive hover:text-destructive"
          onClick={voidCart}
          disabled={cart.length === 0}
        >
          {language === "bn" ? "বাতিল" : "Void"}
        </Button>
        <Button variant="ghost" className="h-11 rounded-none text-xs" onClick={() => setCurrentScreen("cash")}>
          {language === "bn" ? "ড্রয়ার" : "Drawer"}
        </Button>
      </div>
    </div>
  )
}
