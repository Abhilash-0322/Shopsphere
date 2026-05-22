'use client';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { useProductsQuery, useCategoriesQuery } from '@/hooks/useProducts';
import { useCartStore } from '@/stores/useCartStore';
import { useAuthStore } from '@/stores/useAuthStore';
import { useUIStore } from '@/stores/useUIStore';
import { useToast } from '@/components/ui/Toast';
import { Product } from '@/types';
import { SkeletonCard } from '@/components/ui/SkeletonCard';
import RatingStars from '@/components/ui/RatingStars';
import Breadcrumb from '@/components/ui/Breadcrumb';
import {
  Search, SlidersHorizontal, LayoutGrid, List, ShoppingCart, Heart,
  Package, X, ChevronLeft, ChevronRight, Filter, Tag, ArrowUpDown
} from 'lucide-react';

function ProductListItem({ product, isAuthenticated }: { product: Product; isAuthenticated: boolean }) {
  const { addToCart, addToWishlist, removeFromWishlist, isInWishlist } = useCartStore();
  const toast = useToast();
  const inWishlist = isInWishlist(product.id);

  return (
    <Link href={`/product/${product.slug}`}
      className="flex gap-5 p-4 rounded-2xl transition-all group cursor-pointer"
      style={{ background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.06)' }}
      onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = 'rgba(99,102,241,0.3)'; }}
      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'rgba(255,255,255,0.06)'; }}>
      <div className="h-28 w-28 rounded-xl overflow-hidden flex-shrink-0" style={{ background: '#0d1120' }}>
        {product.image_url ? (
          <img src={product.image_url} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        ) : (
          <div className="w-full h-full flex items-center justify-center"><Package className="h-8 w-8 text-slate-800" /></div>
        )}
      </div>
      <div className="flex-1 min-w-0 flex flex-col justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-indigo-400">{product.category?.name}</span>
          <h3 className="text-sm font-bold text-slate-200 group-hover:text-white mt-1 line-clamp-1">{product.name}</h3>
          {product.avg_rating !== undefined && product.avg_rating > 0 && (
            <div className="flex items-center gap-1.5 mt-1">
              <RatingStars rating={product.avg_rating} size="xs" />
              <span className="text-xs text-slate-600">({product.review_count || 0})</span>
            </div>
          )}
          <p className="text-xs text-slate-500 mt-1.5 line-clamp-2">{product.description || 'Premium curated product.'}</p>
        </div>
        <div className="flex items-center gap-4 mt-3">
          <span className="text-lg font-black text-slate-100">${Number(product.price).toFixed(2)}</span>
          {product.stock <= 5 && product.stock > 0 && <span className="badge badge-danger">Only {product.stock} left</span>}
          {product.stock === 0 && <span className="badge badge-muted">Sold Out</span>}
        </div>
      </div>
      <div className="flex flex-col gap-2 justify-center">
        <button onClick={e => { e.preventDefault(); e.stopPropagation(); addToCart(product, 1, isAuthenticated); toast.success('Added to cart!'); }}
          className="btn btn-primary btn-sm" disabled={product.stock === 0}>
          <ShoppingCart className="h-4 w-4" />
        </button>
        <button onClick={e => { e.preventDefault(); e.stopPropagation(); inWishlist ? removeFromWishlist(product.id, isAuthenticated) : addToWishlist(product, isAuthenticated); }}
          className="h-8 w-8 rounded-lg flex items-center justify-center transition-all"
          style={{ background: inWishlist ? 'rgba(244,63,94,0.1)' : 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', color: inWishlist ? '#f43f5e' : '#64748b' }}>
          <Heart className={`h-4 w-4 ${inWishlist ? 'fill-current' : ''}`} />
        </button>
      </div>
    </Link>
  );
}

function ProductGridItem({ product, isAuthenticated }: { product: Product; isAuthenticated: boolean }) {
  const { addToCart, addToWishlist, removeFromWishlist, isInWishlist } = useCartStore();
  const toast = useToast();
  const inWishlist = isInWishlist(product.id);

  return (
    <Link href={`/product/${product.slug}`}
      className="glass-card group relative flex flex-col overflow-hidden cursor-pointer"
      style={{ borderRadius: '18px' }}>
      <button onClick={e => { e.preventDefault(); e.stopPropagation(); inWishlist ? removeFromWishlist(product.id, isAuthenticated) : addToWishlist(product, isAuthenticated); }}
        className="absolute top-3 right-3 z-10 h-8 w-8 rounded-full flex items-center justify-center transition-all"
        style={{ background: inWishlist ? 'rgba(244,63,94,0.15)' : 'rgba(0,0,0,0.4)', border: `1px solid ${inWishlist ? 'rgba(244,63,94,0.4)' : 'rgba(255,255,255,0.1)'}`, backdropFilter: 'blur(8px)', color: inWishlist ? '#f43f5e' : '#64748b' }}>
        <Heart className={`h-3.5 w-3.5 ${inWishlist ? 'fill-current' : ''}`} />
      </button>
      {product.stock <= 5 && product.stock > 0 && <span className="absolute top-3 left-3 z-10 badge badge-danger">Low Stock</span>}
      <div className="relative overflow-hidden" style={{ aspectRatio: '1 / 1', background: '#0d1120' }}>
        {product.image_url
          ? <img src={product.image_url} alt={product.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
          : <div className="w-full h-full flex items-center justify-center"><Package className="h-10 w-10 text-slate-800" /></div>
        }
      </div>
      <div className="flex flex-col flex-1 p-4 gap-2">
        <span className="text-xs font-bold uppercase tracking-widest text-indigo-400">{product.category?.name}</span>
        <h3 className="text-sm font-bold text-slate-200 group-hover:text-white line-clamp-1">{product.name}</h3>
        {product.avg_rating !== undefined && product.avg_rating > 0 && (
          <RatingStars rating={product.avg_rating} size="xs" showCount count={product.review_count} />
        )}
        <div className="flex items-center justify-between mt-auto pt-3 border-t" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
          <span className="text-base font-black text-slate-100">${Number(product.price).toFixed(2)}</span>
          <button onClick={e => { e.preventDefault(); e.stopPropagation(); addToCart(product, 1, isAuthenticated); toast.success(`${product.name} added!`); }}
            disabled={product.stock === 0}
            className="btn btn-primary btn-sm" style={{ borderRadius: '10px', padding: '0.4rem 0.6rem' }}>
            <ShoppingCart className="h-4 w-4" />
          </button>
        </div>
      </div>
    </Link>
  );
}

export default function ProductsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const isAuthenticated = useAuthStore(s => s.isAuthenticated);

  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [categoryId, setCategoryId] = useState<number | null>(
    searchParams.get('category_id') ? parseInt(searchParams.get('category_id')!) : null
  );
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');
  const [page, setPage] = useState(parseInt(searchParams.get('page') || '1'));
  const [priceMin, setPriceMin] = useState<string>('');
  const [priceMax, setPriceMax] = useState<string>('');
  const [filterOpen, setFilterOpen] = useState(false);

  const { data: categories } = useCategoriesQuery();
  const { data, isLoading, isError } = useProductsQuery({
    page, size: 12, categoryId,
    search: search || undefined,
    sort,
  });

  const updateURL = (params: Record<string, string | null>) => {
    const p = new URLSearchParams(searchParams.toString());
    Object.entries(params).forEach(([k, v]) => v ? p.set(k, v) : p.delete(k));
    p.set('page', '1');
    router.push(`/products?${p.toString()}`);
    setPage(1);
  };

  const sortOptions = [
    { value: 'newest', label: 'Newest First' },
    { value: 'popular', label: 'Most Popular' },
    { value: 'price_asc', label: 'Price: Low to High' },
    { value: 'price_desc', label: 'Price: High to Low' },
    { value: 'rating', label: 'Highest Rated' },
  ];

  const activeFilterCount = [categoryId, search, priceMin, priceMax].filter(Boolean).length;

  const FilterPanel = () => (
    <div className="space-y-6">
      {/* Search */}
      <div>
        <label className="label">Search</label>
        <form onSubmit={e => { e.preventDefault(); updateURL({ search: search || null }); }} className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
          <input type="text" placeholder="Search products..." value={search}
            onChange={e => setSearch(e.target.value)}
            className="input pl-9" />
        </form>
      </div>

      {/* Categories */}
      <div>
        <label className="label">Category</label>
        <div className="space-y-1">
          <button onClick={() => { setCategoryId(null); updateURL({ category_id: null }); }}
            className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold transition-all"
            style={{ background: categoryId === null ? 'rgba(99,102,241,0.12)' : 'transparent', color: categoryId === null ? '#818cf8' : '#64748b', border: `1px solid ${categoryId === null ? 'rgba(99,102,241,0.25)' : 'transparent'}` }}>
            All Categories
          </button>
          {categories?.map(cat => (
            <button key={cat.id} onClick={() => { setCategoryId(cat.id); updateURL({ category_id: cat.id.toString() }); }}
              className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold transition-all"
              style={{ background: categoryId === cat.id ? 'rgba(99,102,241,0.12)' : 'transparent', color: categoryId === cat.id ? '#818cf8' : '#64748b', border: `1px solid ${categoryId === cat.id ? 'rgba(99,102,241,0.25)' : 'transparent'}` }}>
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <label className="label">Price Range</label>
        <div className="flex gap-2">
          <input type="number" placeholder="Min $" value={priceMin}
            onChange={e => setPriceMin(e.target.value)}
            className="input text-xs" />
          <input type="number" placeholder="Max $" value={priceMax}
            onChange={e => setPriceMax(e.target.value)}
            className="input text-xs" />
        </div>
        <button onClick={() => updateURL({ price_min: priceMin || null, price_max: priceMax || null })}
          className="btn btn-primary btn-sm w-full mt-2">Apply Range</button>
      </div>

      {activeFilterCount > 0 && (
        <button onClick={() => { setCategoryId(null); setSearch(''); setPriceMin(''); setPriceMax(''); router.push('/products'); }}
          className="w-full btn btn-ghost btn-sm text-rose-400 hover:text-rose-300 hover:bg-rose-500/10">
          <X className="h-3.5 w-3.5" /> Clear All Filters
        </button>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      <Breadcrumb items={[{ label: 'Products' }]} />

      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">
            {categoryId ? categories?.find(c => c.id === categoryId)?.name || 'Products' : 'All Products'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {data ? `${data.total?.toLocaleString() || data.items.length} results` : 'Loading...'}
            {search && <span> for "<span className="text-indigo-400">{search}</span>"</span>}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {/* Filter toggle mobile */}
          <button onClick={() => setFilterOpen(!filterOpen)} className="lg:hidden btn btn-secondary btn-sm relative">
            <Filter className="h-4 w-4" />
            Filters
            {activeFilterCount > 0 && (
              <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full text-xs flex items-center justify-center font-bold"
                style={{ background: '#6366f1', color: 'white', fontSize: '10px' }}>
                {activeFilterCount}
              </span>
            )}
          </button>
          {/* Sort */}
          <div className="relative">
            <select value={sort} onChange={e => { setSort(e.target.value); updateURL({ sort: e.target.value }); }}
              className="input text-xs pr-8 appearance-none cursor-pointer" style={{ paddingLeft: '0.75rem', width: 'auto' }}>
              {sortOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
          {/* View toggle */}
          <div className="flex items-center gap-1 p-1 rounded-lg" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <button onClick={() => setView('grid')} className="p-1.5 rounded-md transition-all"
              style={{ background: view === 'grid' ? 'rgba(99,102,241,0.2)' : 'transparent', color: view === 'grid' ? '#818cf8' : '#64748b' }}>
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button onClick={() => setView('list')} className="p-1.5 rounded-md transition-all"
              style={{ background: view === 'list' ? 'rgba(99,102,241,0.2)' : 'transparent', color: view === 'list' ? '#818cf8' : '#64748b' }}>
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="flex gap-8">
        {/* Sidebar Filters - Desktop */}
        <aside className="hidden lg:block w-64 flex-shrink-0">
          <div className="glass-card-flat p-5 sticky top-24">
            <div className="flex items-center gap-2 mb-5">
              <SlidersHorizontal className="h-4 w-4 text-indigo-400" />
              <h2 className="text-sm font-semibold text-slate-200">Filters</h2>
              {activeFilterCount > 0 && (
                <span className="ml-auto badge badge-primary text-xs">{activeFilterCount} active</span>
              )}
            </div>
            <FilterPanel />
          </div>
        </aside>

        {/* Mobile Filter Drawer */}
        {filterOpen && (
          <div className="lg:hidden fixed inset-0 z-50" onClick={() => setFilterOpen(false)}>
            <div className="absolute inset-0" style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }} />
            <div className="absolute left-0 top-0 bottom-0 w-72 p-5 overflow-y-auto animate-slide-left"
              style={{ background: 'rgba(8,12,24,0.98)', borderRight: '1px solid rgba(255,255,255,0.08)' }}
              onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-semibold text-slate-100">Filters</h2>
                <button onClick={() => setFilterOpen(false)} className="text-slate-400 hover:text-slate-100">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <FilterPanel />
            </div>
          </div>
        )}

        {/* Product Grid/List */}
        <div className="flex-1 min-w-0">
          {isLoading ? (
            <div className={view === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5' : 'space-y-4'}>
              {Array.from({ length: 12 }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : isError ? (
            <div className="text-center py-16 rounded-2xl" style={{ background: 'rgba(244,63,94,0.05)', border: '1px solid rgba(244,63,94,0.2)' }}>
              <p className="text-rose-400 text-sm">Failed to load products. Check server connectivity.</p>
            </div>
          ) : !data?.items.length ? (
            <div className="text-center py-20 glass-card-flat rounded-2xl space-y-3">
              <Package className="h-12 w-12 text-slate-700 mx-auto" />
              <h3 className="text-lg font-bold text-slate-400">No Products Found</h3>
              <p className="text-sm text-slate-600">Try adjusting your filters or search query.</p>
              <button onClick={() => { setCategoryId(null); setSearch(''); router.push('/products'); }}
                className="btn btn-primary btn-sm mx-auto mt-2">Clear Filters</button>
            </div>
          ) : (
            <>
              {view === 'grid' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                  {data.items.map((p: Product) => <ProductGridItem key={p.id} product={p} isAuthenticated={isAuthenticated} />)}
                </div>
              ) : (
                <div className="space-y-3">
                  {data.items.map((p: Product) => <ProductListItem key={p.id} product={p} isAuthenticated={isAuthenticated} />)}
                </div>
              )}

              {/* Pagination */}
              {data.pages && data.pages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-10">
                  <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                    className="btn btn-secondary btn-sm">
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  {Array.from({ length: data.pages }, (_, i) => i + 1)
                    .filter(p => p === 1 || p === data.pages || Math.abs(p - page) <= 1)
                    .map((p, i, arr) => (
                      <React.Fragment key={p}>
                        {i > 0 && arr[i - 1] !== p - 1 && <span className="text-slate-600 text-sm">...</span>}
                        <button onClick={() => setPage(p)}
                          className="h-9 w-9 rounded-lg text-sm font-semibold transition-all"
                          style={{
                            background: p === page ? 'rgba(99,102,241,0.2)' : 'transparent',
                            color: p === page ? '#818cf8' : '#64748b',
                            border: `1px solid ${p === page ? 'rgba(99,102,241,0.3)' : 'rgba(255,255,255,0.08)'}`,
                          }}>
                          {p}
                        </button>
                      </React.Fragment>
                    ))}
                  <button onClick={() => setPage(p => Math.min(data.pages!, p + 1))} disabled={page === data.pages}
                    className="btn btn-secondary btn-sm">
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
