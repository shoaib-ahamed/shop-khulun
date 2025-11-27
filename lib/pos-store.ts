import { create } from "zustand"

export type Product = {
  id: string
  name: string
  nameBn: string
  price: number
  stock: number
  category: "food" | "beverages" | "grocery" | "all"
  image: string
  isFavorite?: boolean
}

export type CartItem = {
  product: Product
  quantity: number
  discount: number
}

export type Customer = {
  id: string
  name: string
  phone: string
}

export type PaymentMethod = "cash" | "bkash" | "card"

export type Order = {
  id: string
  orderNumber: number
  items: CartItem[]
  customer: Customer | null
  subtotal: number
  tax: number
  discount: number
  total: number
  paymentMethod: PaymentMethod
  status: "completed" | "refunded" | "held"
  createdAt: Date
  receivedAmount?: number
  changeAmount?: number
}

export type CashMovement = {
  id: string
  type: "opening" | "sale" | "refund" | "adjustment" | "closing"
  amount: number
  description: string
  createdAt: Date
}

export type RegisterSession = {
  id: string
  openedAt: Date
  closedAt?: Date
  startingCash: number
  expectedCash: number
  actualCash?: number
  movements: CashMovement[]
}

type POSState = {
  // Settings
  language: "en" | "bn"
  soundEnabled: boolean
  isOffline: boolean
  unsyncedOrders: number

  // Products
  products: Product[]

  // Cart
  cart: CartItem[]
  selectedCustomer: Customer | null
  cartDiscount: number
  taxRate: number

  // Orders
  orders: Order[]
  heldOrders: Order[]
  orderCounter: number

  // Register
  currentSession: RegisterSession | null

  // Customers
  recentCustomers: Customer[]

  // Screen navigation
  currentScreen: "pos" | "payment" | "orders" | "cash"
  pendingPayment: { method: PaymentMethod; total: number } | null

  // Actions
  setLanguage: (lang: "en" | "bn") => void
  toggleSound: () => void
  setOffline: (offline: boolean) => void

  addToCart: (product: Product) => void
  updateCartQuantity: (productId: string, quantity: number) => void
  removeFromCart: (productId: string) => void
  setItemDiscount: (productId: string, discount: number) => void
  setCartDiscount: (discount: number) => void
  clearCart: () => void
  setSelectedCustomer: (customer: Customer | null) => void

  holdOrder: () => void
  retrieveOrder: (orderId: string) => void
  voidCart: () => void

  setCurrentScreen: (screen: "pos" | "payment" | "orders" | "cash") => void
  startPayment: (method: PaymentMethod) => void
  completePayment: (receivedAmount?: number) => Order
  refundOrder: (orderId: string) => void

  openRegister: (startingCash: number) => void
  closeRegister: (actualCash: number) => void
  addCashMovement: (movement: Omit<CashMovement, "id" | "createdAt">) => void

  getSubtotal: () => number
  getTax: () => number
  getTotal: () => number
}

// Sample products
const sampleProducts: Product[] = [
  {
    id: "1",
    name: "Rice (5kg)",
    nameBn: "চাল (৫ কেজি)",
    price: 450,
    stock: 25,
    category: "grocery",
    image: "/rice-bag.png",
  },
  {
    id: "2",
    name: "Cooking Oil",
    nameBn: "রান্নার তেল",
    price: 180,
    stock: 30,
    category: "grocery",
    image: "/cooking-oil-bottle.png",
  },
  {
    id: "3",
    name: "Sugar (1kg)",
    nameBn: "চিনি (১ কেজি)",
    price: 120,
    stock: 40,
    category: "grocery",
    image: "/sugar-packet.jpg",
  },
  {
    id: "4",
    name: "Tea (500g)",
    nameBn: "চা (৫০০ গ্রাম)",
    price: 280,
    stock: 20,
    category: "beverages",
    image: "/tea-packet.jpg",
  },
  {
    id: "5",
    name: "Milk (1L)",
    nameBn: "দুধ (১ লিটার)",
    price: 85,
    stock: 15,
    category: "beverages",
    image: "/milk-carton.png",
  },
  {
    id: "6",
    name: "Bread",
    nameBn: "পাউরুটি",
    price: 60,
    stock: 12,
    category: "food",
    image: "/rustic-bread-loaf.png",
  },
  {
    id: "7",
    name: "Eggs (12pc)",
    nameBn: "ডিম (১২টি)",
    price: 180,
    stock: 20,
    category: "food",
    image: "/open-egg-carton.png",
  },
  {
    id: "8",
    name: "Chips",
    nameBn: "চিপস",
    price: 25,
    stock: 50,
    category: "food",
    image: "/potato-chips-packet.png",
    isFavorite: true,
  },
  {
    id: "9",
    name: "Soft Drink",
    nameBn: "কোমল পানীয়",
    price: 35,
    stock: 60,
    category: "beverages",
    image: "/soft-drink-bottle.jpg",
    isFavorite: true,
  },
  {
    id: "10",
    name: "Biscuits",
    nameBn: "বিস্কুট",
    price: 40,
    stock: 45,
    category: "food",
    image: "/biscuit-packet.jpg",
  },
  {
    id: "11",
    name: "Salt (1kg)",
    nameBn: "লবণ (১ কেজি)",
    price: 45,
    stock: 35,
    category: "grocery",
    image: "/salt-packet.jpg",
  },
  {
    id: "12",
    name: "Water (1L)",
    nameBn: "পানি (১ লিটার)",
    price: 20,
    stock: 100,
    category: "beverages",
    image: "/reusable-water-bottle.png",
  },
]

const sampleCustomers: Customer[] = [
  { id: "1", name: "Rahim Ahmed", phone: "01712345678" },
  { id: "2", name: "Karim Khan", phone: "01898765432" },
  { id: "3", name: "Fatima Begum", phone: "01556789012" },
]

export const usePOSStore = create<POSState>((set, get) => ({
  // Initial state
  language: "en",
  soundEnabled: true,
  isOffline: false,
  unsyncedOrders: 0,

  products: sampleProducts,

  cart: [],
  selectedCustomer: null,
  cartDiscount: 0,
  taxRate: 0.05,

  orders: [],
  heldOrders: [],
  orderCounter: 1000,

  currentSession: null,
  recentCustomers: sampleCustomers,

  currentScreen: "pos",
  pendingPayment: null,

  // Actions
  setLanguage: (lang) => set({ language: lang }),
  toggleSound: () => set((state) => ({ soundEnabled: !state.soundEnabled })),
  setOffline: (offline) => set({ isOffline: offline }),

  addToCart: (product) =>
    set((state) => {
      const existing = state.cart.find((item) => item.product.id === product.id)
      if (existing) {
        return {
          cart: state.cart.map((item) =>
            item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item,
          ),
        }
      }
      return { cart: [...state.cart, { product, quantity: 1, discount: 0 }] }
    }),

  updateCartQuantity: (productId, quantity) =>
    set((state) => {
      if (quantity <= 0) {
        return { cart: state.cart.filter((item) => item.product.id !== productId) }
      }
      return {
        cart: state.cart.map((item) => (item.product.id === productId ? { ...item, quantity } : item)),
      }
    }),

  removeFromCart: (productId) =>
    set((state) => ({
      cart: state.cart.filter((item) => item.product.id !== productId),
    })),

  setItemDiscount: (productId, discount) =>
    set((state) => ({
      cart: state.cart.map((item) => (item.product.id === productId ? { ...item, discount } : item)),
    })),

  setCartDiscount: (discount) => set({ cartDiscount: discount }),

  clearCart: () => set({ cart: [], selectedCustomer: null, cartDiscount: 0 }),

  setSelectedCustomer: (customer) => set({ selectedCustomer: customer }),

  holdOrder: () => {
    const state = get()
    if (state.cart.length === 0) return

    const order: Order = {
      id: crypto.randomUUID(),
      orderNumber: state.orderCounter,
      items: state.cart,
      customer: state.selectedCustomer,
      subtotal: state.getSubtotal(),
      tax: state.getTax(),
      discount: state.cartDiscount,
      total: state.getTotal(),
      paymentMethod: "cash",
      status: "held",
      createdAt: new Date(),
    }

    set({
      heldOrders: [...state.heldOrders, order],
      orderCounter: state.orderCounter + 1,
      cart: [],
      selectedCustomer: null,
      cartDiscount: 0,
    })
  },

  retrieveOrder: (orderId) =>
    set((state) => {
      const order = state.heldOrders.find((o) => o.id === orderId)
      if (!order) return state

      return {
        cart: order.items,
        selectedCustomer: order.customer,
        cartDiscount: order.discount,
        heldOrders: state.heldOrders.filter((o) => o.id !== orderId),
      }
    }),

  voidCart: () => set({ cart: [], selectedCustomer: null, cartDiscount: 0 }),

  setCurrentScreen: (screen) => set({ currentScreen: screen }),

  startPayment: (method) => {
    const state = get()
    set({
      pendingPayment: { method, total: state.getTotal() },
      currentScreen: "payment",
    })
  },

  completePayment: (receivedAmount) => {
    const state = get()
    const total = state.getTotal()

    const order: Order = {
      id: crypto.randomUUID(),
      orderNumber: state.orderCounter,
      items: state.cart,
      customer: state.selectedCustomer,
      subtotal: state.getSubtotal(),
      tax: state.getTax(),
      discount: state.cartDiscount,
      total,
      paymentMethod: state.pendingPayment?.method || "cash",
      status: "completed",
      createdAt: new Date(),
      receivedAmount,
      changeAmount: receivedAmount ? receivedAmount - total : 0,
    }

    // Update product stock
    const updatedProducts = state.products.map((product) => {
      const cartItem = state.cart.find((item) => item.product.id === product.id)
      if (cartItem) {
        return { ...product, stock: product.stock - cartItem.quantity }
      }
      return product
    })

    // Add cash movement if register is open
    if (state.currentSession && state.pendingPayment?.method === "cash") {
      const movement: CashMovement = {
        id: crypto.randomUUID(),
        type: "sale",
        amount: total,
        description: `Sale #${order.orderNumber}`,
        createdAt: new Date(),
      }
      set((s) => ({
        currentSession: s.currentSession
          ? {
              ...s.currentSession,
              expectedCash: s.currentSession.expectedCash + total,
              movements: [...s.currentSession.movements, movement],
            }
          : null,
      }))
    }

    set({
      orders: [order, ...state.orders],
      orderCounter: state.orderCounter + 1,
      cart: [],
      selectedCustomer: null,
      cartDiscount: 0,
      pendingPayment: null,
      currentScreen: "pos",
      products: updatedProducts,
    })

    return order
  },

  refundOrder: (orderId) =>
    set((state) => {
      const order = state.orders.find((o) => o.id === orderId)
      if (!order || order.status === "refunded") return state

      // Restore product stock
      const updatedProducts = state.products.map((product) => {
        const item = order.items.find((i) => i.product.id === product.id)
        if (item) {
          return { ...product, stock: product.stock + item.quantity }
        }
        return product
      })

      return {
        orders: state.orders.map((o) => (o.id === orderId ? { ...o, status: "refunded" as const } : o)),
        products: updatedProducts,
      }
    }),

  openRegister: (startingCash) =>
    set({
      currentSession: {
        id: crypto.randomUUID(),
        openedAt: new Date(),
        startingCash,
        expectedCash: startingCash,
        movements: [
          {
            id: crypto.randomUUID(),
            type: "opening",
            amount: startingCash,
            description: "Opening balance",
            createdAt: new Date(),
          },
        ],
      },
    }),

  closeRegister: (actualCash) =>
    set((state) => {
      if (!state.currentSession) return state

      const closingMovement: CashMovement = {
        id: crypto.randomUUID(),
        type: "closing",
        amount: actualCash,
        description: "Closing balance",
        createdAt: new Date(),
      }

      return {
        currentSession: {
          ...state.currentSession,
          closedAt: new Date(),
          actualCash,
          movements: [...state.currentSession.movements, closingMovement],
        },
      }
    }),

  addCashMovement: (movement) =>
    set((state) => {
      if (!state.currentSession) return state

      const newMovement: CashMovement = {
        ...movement,
        id: crypto.randomUUID(),
        createdAt: new Date(),
      }

      const expectedChange = movement.type === "adjustment" ? movement.amount : 0

      return {
        currentSession: {
          ...state.currentSession,
          expectedCash: state.currentSession.expectedCash + expectedChange,
          movements: [...state.currentSession.movements, newMovement],
        },
      }
    }),

  getSubtotal: () => {
    const state = get()
    return state.cart.reduce((sum, item) => {
      const itemTotal = item.product.price * item.quantity
      return sum + itemTotal - item.discount
    }, 0)
  },

  getTax: () => {
    const state = get()
    return Math.round(state.getSubtotal() * state.taxRate)
  },

  getTotal: () => {
    const state = get()
    return state.getSubtotal() + state.getTax() - state.cartDiscount
  },
}))
