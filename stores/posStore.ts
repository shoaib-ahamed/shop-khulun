import create from 'zustand';

interface Product {
    id: string;
    name: string;
    price: number;
    // add other fields as needed
}

interface POSState {
    cart: Product[];
    addItem: (product: Product) => void;
    removeItem: (productId: string) => void;
    clearCart: () => void;
    isOffline: boolean;
    setOffline: (offline: boolean) => void;
    syncQueue: Product[];
    enqueueSync: (order: any) => void;
    dequeueSync: () => void;
}

export const usePOSStore = create<POSState>((set, get) => ({
    cart: [],
    addItem: (product) => set((state) => ({ cart: [...state.cart, product] })),
    removeItem: (productId) =>
        set((state) => ({ cart: state.cart.filter((p) => p.id !== productId) })),
    clearCart: () => set({ cart: [] }),
    isOffline: false,
    setOffline: (offline) => set({ isOffline: offline }),
    syncQueue: [],
    enqueueSync: (order) =>
        set((state) => ({ syncQueue: [...state.syncQueue, order] })),
    dequeueSync: () =>
        set((state) => ({ syncQueue: state.syncQueue.slice(1) })),
}));
