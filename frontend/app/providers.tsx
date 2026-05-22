'use client';

import React, { useState, useEffect } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuthStore } from '@/stores/useAuthStore';
import { useCartStore } from '@/stores/useCartStore';

export default function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            refetchOnWindowFocus: false,
            retry: 1,
            staleTime: 5 * 60 * 1000, // 5 minutes standard stale time
          },
        },
      })
  );

  const loadSession = useAuthStore((state) => state.loadSession);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const fetchCart = useCartStore((state) => state.fetchCart);
  const fetchWishlist = useCartStore((state) => state.fetchWishlist);

  // Sync session and initial carts on app load
  useEffect(() => {
    const initApp = async () => {
      await loadSession();
    };
    initApp();
  }, [loadSession]);

  // Refetch cart & wishlist whenever user auth changes
  useEffect(() => {
    fetchCart(isAuthenticated);
    fetchWishlist(isAuthenticated);
  }, [isAuthenticated, fetchCart, fetchWishlist]);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}
