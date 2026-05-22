'use client';
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Search, ArrowRight, Package, Tag, LayoutDashboard, ShoppingCart, Heart, User, X, Command } from 'lucide-react';
import { useUIStore } from '@/stores/useUIStore';
import { useCategoriesQuery } from '@/hooks/useProducts';

interface CommandItem {
  id: string;
  label: string;
  description?: string;
  icon: React.ElementType;
  action: () => void;
  category: string;
}

export default function CommandPalette() {
  const router = useRouter();
  const { commandPaletteOpen, closeCommandPalette } = useUIStore();
  const { data: categories } = useCategoriesQuery();
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const navigate = useCallback((href: string) => {
    router.push(href);
    closeCommandPalette();
    setQuery('');
  }, [router, closeCommandPalette]);

  const staticItems: CommandItem[] = [
    { id: 'shop', label: 'Browse All Products', icon: Package, action: () => navigate('/products'), category: 'Navigation', description: 'View the full catalog' },
    { id: 'cart', label: 'View Cart', icon: ShoppingCart, action: () => navigate('/cart'), category: 'Navigation' },
    { id: 'wishlist', label: 'My Wishlist', icon: Heart, action: () => navigate('/wishlist'), category: 'Navigation' },
    { id: 'orders', label: 'My Orders', icon: Package, action: () => navigate('/orders'), category: 'Account' },
    { id: 'profile', label: 'My Profile', icon: User, action: () => navigate('/profile'), category: 'Account' },
    { id: 'dashboard', label: 'Seller Dashboard', icon: LayoutDashboard, action: () => navigate('/dashboard'), category: 'Account' },
    ...(categories?.map(cat => ({
      id: `cat-${cat.id}`,
      label: cat.name,
      description: 'Browse category',
      icon: Tag,
      action: () => navigate(`/products?category_id=${cat.id}`),
      category: 'Categories',
    })) || []),
  ];

  const filtered = query
    ? staticItems.filter(i =>
        i.label.toLowerCase().includes(query.toLowerCase()) ||
        i.category.toLowerCase().includes(query.toLowerCase())
      )
    : staticItems.slice(0, 8);

  const searchAction: CommandItem = {
    id: 'search', label: `Search for "${query}"`, icon: Search,
    action: () => navigate(`/products?search=${encodeURIComponent(query)}`),
    category: 'Search',
  };

  const allItems = query ? [searchAction, ...filtered] : filtered;

  useEffect(() => { setSelected(0); }, [query]);
  useEffect(() => {
    if (commandPaletteOpen) { setTimeout(() => inputRef.current?.focus(), 50); setQuery(''); }
  }, [commandPaletteOpen]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (!commandPaletteOpen) return;
      if (e.key === 'Escape') closeCommandPalette();
      if (e.key === 'ArrowDown') { e.preventDefault(); setSelected(s => Math.min(s + 1, allItems.length - 1)); }
      if (e.key === 'ArrowUp')   { e.preventDefault(); setSelected(s => Math.max(s - 1, 0)); }
      if (e.key === 'Enter') { e.preventDefault(); allItems[selected]?.action(); setQuery(''); }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [commandPaletteOpen, allItems, selected, closeCommandPalette]);

  if (!commandPaletteOpen) return null;

  return (
    <div className="fixed inset-0 z-[600] flex items-start justify-center pt-24 px-4"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}
      onClick={closeCommandPalette}>
      <div className="w-full max-w-xl animate-scale-in overflow-hidden rounded-2xl shadow-2xl"
        style={{ background: 'rgba(8,12,24,0.98)', border: '1px solid rgba(255,255,255,0.1)', maxHeight: '70vh' }}
        onClick={e => e.stopPropagation()}>
        <div className="flex items-center gap-3 px-4 py-3.5 border-b" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
          <Search className="h-5 w-5 text-slate-500 flex-shrink-0" />
          <input ref={inputRef} type="text" placeholder="Search, navigate, or browse categories..."
            value={query} onChange={e => setQuery(e.target.value)}
            className="flex-1 bg-transparent outline-none text-slate-100 placeholder-slate-600 text-sm" />
          <button onClick={closeCommandPalette} className="text-slate-600 hover:text-slate-300 transition-colors">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="overflow-y-auto" style={{ maxHeight: 'calc(70vh - 110px)' }}>
          {allItems.map((item, idx) => {
            const Icon = item.icon;
            return (
              <button key={item.id} className="w-full flex items-center gap-3 px-4 py-3 text-left transition-colors"
                style={{ background: idx === selected ? 'rgba(99,102,241,0.12)' : 'transparent', borderLeft: `2px solid ${idx === selected ? '#6366f1' : 'transparent'}` }}
                onMouseEnter={() => setSelected(idx)}
                onClick={() => { item.action(); setQuery(''); }}>
                <div className="h-8 w-8 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: idx === selected ? 'rgba(99,102,241,0.2)' : 'rgba(255,255,255,0.04)' }}>
                  <Icon className="h-4 w-4" style={{ color: idx === selected ? '#818cf8' : '#64748b' }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-medium truncate ${idx === selected ? 'text-slate-100' : 'text-slate-400'}`}>{item.label}</p>
                  {item.description && <p className="text-xs text-slate-600">{item.description}</p>}
                </div>
                {idx === selected && <ArrowRight className="h-4 w-4 text-indigo-400 flex-shrink-0" />}
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-4 px-4 py-2.5 border-t text-xs text-slate-700" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
          <span>↑↓ Navigate</span><span>↵ Select</span><span>Esc Close</span>
          <span className="ml-auto flex items-center gap-1"><Command className="h-3 w-3" />K to open</span>
        </div>
      </div>
    </div>
  );
}
