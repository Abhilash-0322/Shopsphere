'use client';
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';

// Debounce hook
function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState<T>(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

export function useSearch(initialQuery = '') {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const debouncedQuery = useDebounce(query, 350);

  const submitSearch = useCallback((q: string) => {
    const trimmed = q.trim();
    if (trimmed) {
      router.push(`/products?search=${encodeURIComponent(trimmed)}&page=1`);
    }
  }, [router]);

  const clearSearch = useCallback(() => setQuery(''), []);

  return {
    query,
    setQuery,
    debouncedQuery,
    submitSearch,
    clearSearch,
  };
}
