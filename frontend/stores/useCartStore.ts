import { create } from 'zustand';
import { api } from '@/services/api';
import { CartItem, Product, WishlistItem } from '@/types';

interface CartState {
  items: CartItem[];
  wishlist: WishlistItem[];
  subtotal: number;
  totalQuantity: number;
  isLoading: boolean;

  fetchCart: (isAuthenticated: boolean) => Promise<void>;
  addToCart: (product: Product, quantity: number, isAuthenticated: boolean) => Promise<void>;
  updateQuantity: (productId: number, quantity: number, isAuthenticated: boolean) => Promise<void>;
  removeFromCart: (productId: number, isAuthenticated: boolean) => Promise<void>;
  clearCart: (isAuthenticated: boolean) => Promise<void>;

  fetchWishlist: (isAuthenticated: boolean) => Promise<void>;
  addToWishlist: (product: Product, isAuthenticated: boolean) => Promise<void>;
  removeFromWishlist: (productId: number, isAuthenticated: boolean) => Promise<void>;
  isInWishlist: (productId: number) => boolean;
}

export const useCartStore = create<CartState>((set, get) => {
  // Helper to calculate totals for local (guest) cart operations
  const calculateLocalTotals = (items: CartItem[]) => {
    const subtotal = items.reduce((acc, item) => acc + Number(item.product.price) * item.quantity, 0);
    const totalQuantity = items.reduce((acc, item) => acc + item.quantity, 0);
    set({ items, subtotal: Number(subtotal.toFixed(2)), totalQuantity });
  };

  return {
    items: [],
    wishlist: [],
    subtotal: 0.0,
    totalQuantity: 0,
    isLoading: false,

    fetchCart: async (isAuthenticated) => {
      if (!isAuthenticated) {
        // Load from guest localStorage
        const local = localStorage.getItem('shopsphere_guest_cart');
        if (local) {
          calculateLocalTotals(JSON.parse(local));
        }
        return;
      }

      set({ isLoading: true });
      try {
        const response = await api.get('/cart/');
        set({
          items: response.data.items,
          subtotal: response.data.subtotal,
          totalQuantity: response.data.total_quantity,
          isLoading: false
        });
      } catch (err) {
        set({ isLoading: false });
      }
    },

    addToCart: async (product, quantity, isAuthenticated) => {
      if (!isAuthenticated) {
        const currentItems = [...get().items];
        const match = currentItems.find(i => i.product_id === product.id);
        if (match) {
          match.quantity += quantity;
        } else {
          currentItems.push({
            id: Date.now(), // Dummy local ID
            user_id: 0,
            product_id: product.id,
            quantity,
            product
          });
        }
        localStorage.setItem('shopsphere_guest_cart', JSON.stringify(currentItems));
        calculateLocalTotals(currentItems);
        return;
      }

      try {
        const response = await api.post('/cart/', { product_id: product.id, quantity });
        set({
          items: response.data.items,
          subtotal: response.data.subtotal,
          totalQuantity: response.data.total_quantity
        });
      } catch (err) {
        console.error("Cart sync error", err);
      }
    },

    updateQuantity: async (productId, quantity, isAuthenticated) => {
      if (!isAuthenticated) {
        const currentItems = get().items.map(item => {
          if (item.product_id === productId) {
            return { ...item, quantity };
          }
          return item;
        });
        localStorage.setItem('shopsphere_guest_cart', JSON.stringify(currentItems));
        calculateLocalTotals(currentItems);
        return;
      }

      try {
        const response = await api.put(`/cart/${productId}`, { quantity });
        set({
          items: response.data.items,
          subtotal: response.data.subtotal,
          totalQuantity: response.data.total_quantity
        });
      } catch (err) {
        console.error("Cart qty update error", err);
      }
    },

    removeFromCart: async (productId, isAuthenticated) => {
      if (!isAuthenticated) {
        const currentItems = get().items.filter(item => item.product_id !== productId);
        localStorage.setItem('shopsphere_guest_cart', JSON.stringify(currentItems));
        calculateLocalTotals(currentItems);
        return;
      }

      try {
        const response = await api.delete(`/cart/${productId}`);
        set({
          items: response.data.items,
          subtotal: response.data.subtotal,
          totalQuantity: response.data.total_quantity
        });
      } catch (err) {
        console.error("Cart item remove error", err);
      }
    },

    clearCart: async (isAuthenticated) => {
      if (!isAuthenticated) {
        localStorage.removeItem('shopsphere_guest_cart');
        set({ items: [], subtotal: 0, totalQuantity: 0 });
        return;
      }

      try {
        const response = await api.delete('/cart/');
        set({
          items: response.data.items,
          subtotal: response.data.subtotal,
          totalQuantity: response.data.total_quantity
        });
      } catch (err) {
        console.error("Cart clear error", err);
      }
    },

    fetchWishlist: async (isAuthenticated) => {
      if (!isAuthenticated) {
        const local = localStorage.getItem('shopsphere_guest_wishlist');
        if (local) {
          set({ wishlist: JSON.parse(local) });
        }
        return;
      }

      try {
        const response = await api.get('/wishlist/');
        set({ wishlist: response.data });
      } catch (err) {
        console.error("Wishlist fetch error", err);
      }
    },

    addToWishlist: async (product, isAuthenticated) => {
      if (!isAuthenticated) {
        const currentWishlist = [...get().wishlist];
        if (!currentWishlist.some(w => w.product_id === product.id)) {
          currentWishlist.push({
            id: Date.now(),
            user_id: 0,
            product_id: product.id,
            product
          });
          localStorage.setItem('shopsphere_guest_wishlist', JSON.stringify(currentWishlist));
          set({ wishlist: currentWishlist });
        }
        return;
      }

      try {
        await api.post('/wishlist/', { product_id: product.id });
        get().fetchWishlist(true);
      } catch (err) {
        console.error("Wishlist add error", err);
      }
    },

    removeFromWishlist: async (productId, isAuthenticated) => {
      if (!isAuthenticated) {
        const currentWishlist = get().wishlist.filter(w => w.product_id !== productId);
        localStorage.setItem('shopsphere_guest_wishlist', JSON.stringify(currentWishlist));
        set({ wishlist: currentWishlist });
        return;
      }

      try {
        await api.delete(`/wishlist/${productId}`);
        get().fetchWishlist(true);
      } catch (err) {
        console.error("Wishlist remove error", err);
      }
    },

    isInWishlist: (productId) => {
      return get().wishlist.some(w => w.product_id === productId);
    }
  };
});
