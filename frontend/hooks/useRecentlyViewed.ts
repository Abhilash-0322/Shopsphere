'use client';
import { useEffect, useState, useCallback } from 'react';
import { Product } from '@/types';

const KEY = 'shopsphere_recently_viewed';
const MAX_ITEMS = 12;

export function useRecentlyViewed() {
  const [items, setItems] = useState<Product[]>([]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(KEY);
      if (stored) setItems(JSON.parse(stored));
    } catch { }
  }, []);

  const addItem = useCallback((product: Product) => {
    setItems(prev => {
      const filtered = prev.filter(p => p.id !== product.id);
      const updated = [product, ...filtered].slice(0, MAX_ITEMS);
      try { localStorage.setItem(KEY, JSON.stringify(updated)); } catch { }
      return updated;
    });
  }, []);

  const clearHistory = useCallback(() => {
    setItems([]);
    try { localStorage.removeItem(KEY); } catch { }
  }, []);

  return { items, addItem, clearHistory };
}
