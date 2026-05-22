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
import {
  ShoppingCart, Heart, Search, TrendingUp, Star, Zap, ArrowRight,
  Package, Shield, Truck, RefreshCw, Users, Award, ChevronLeft, ChevronRight, Tag
} from 'lucide-react';
import RatingStars from '@/components/ui/RatingStars';
import { SkeletonCard } from '@/components/ui/SkeletonCard';

// ─── Hero Carousel ────────────────────────────────────────────────────────────
const heroSlides = [
  {
    badge: 'New Collection 2026',
    title: ['Discover the', 'Future of', 'Shopping'],
    accent: 'Shopping',
    subtitle: 'Premium products curated for the modern lifestyle. Enterprise-grade platform built for scale.',
    cta: 'Explore Collection',
    ctaHref: '/products',
    bgFrom: '#1e1b4b',
    bgTo: '#0d1120',
    accentColor: '#818cf8',
    blob1: '#6366f1',
    blob2: '#8b5cf6',
  },
  {
    badge: '🔥 Flash Deals Live',
    title: ['Up to 40% Off', 'Premium Tech &', 'Lifestyle Gear'],
    accent: 'Lifestyle Gear',
    subtitle: 'Limited time offers on thousands of products. Free shipping on orders over $75.',
    cta: 'Shop Deals',
    ctaHref: '/products?sort=price_asc',
    bgFrom: '#1a0a2e',
    bgTo: '#0d1120',
    accentColor: '#fbbf24',
    blob1: '#f59e0b',
    blob2: '#d97706',
  },
  {
    badge: '⚡ Seller Platform',
    title: ['Sell Smarter,', 'Reach Millions,', 'Grow Faster'],
    accent: 'Grow Faster',
    subtitle: 'Join thousands of sellers on ShopSphere. Real-time analytics, inventory management, and more.',
    cta: 'Start Selling',
    ctaHref: '/signup',
    bgFrom: '#022c22',
    bgTo: '#0d1120',
    accentColor: '#34d399',
    blob1: '#10b981',
    blob2: '#059669',
  },
];

// ─── Stats ────────────────────────────────────────────────────────────────────
const stats = [
  { value: '250K+', label: 'Happy Customers', icon: Users },
  { value: '50K+', label: 'Products Listed', icon: Package },
  { value: '5,000+', label: 'Verified Sellers', icon: Award },
  { value: '99.9%', label: 'Uptime SLA', icon: Shield },
];

// ─── Features ─────────────────────────────────────────────────────────────────
const features = [
  { icon: Truck, title: 'Free Shipping', desc: 'On orders over $75', color: '#818cf8' },
  { icon: Shield, title: 'Secure Payments', desc: 'SSL encrypted checkout', color: '#10b981' },
  { icon: RefreshCw, title: 'Easy Returns', desc: '30-day return policy', color: '#38bdf8' },
  { icon: Zap, title: 'Fast Delivery', desc: '2-5 business days', color: '#fbbf24' },
];

// ─── Product Card ─────────────────────────────────────────────────────────────
function ProductCard({ product, isAuthenticated }: { product: Product; isAuthenticated: boolean }) {
  const { addToCart, addToWishlist, removeFromWishlist, isInWishlist } = useCartStore();
  const { openQuickView } = useUIStore();
  const toast = useToast();
  const inWishlist = isInWishlist(product.id);
  const discountPct = product.compare_price && product.compare_price > product.price
    ? Math.round((1 - product.price / product.compare_price) * 100)
    : null;

  const handleCart = (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    addToCart(product, 1, isAuthenticated);
    toast.success(`${product.name} added to cart!`, 'Added to Cart');
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    if (inWishlist) { removeFromWishlist(product.id, isAuthenticated); toast.info('Removed from wishlist'); }
    else { addToWishlist(product, isAuthenticated); toast.success('Added to wishlist!'); }
  };

  return (
    <Link href={`/product/${product.slug}`}
      className="glass-card group relative flex flex-col overflow-hidden cursor-pointer focus-ring"
      style={{ borderRadius: '20px' }}>
      {/* Badges */}
      <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5">
        {product.is_featured && <span className="badge badge-new">Featured</span>}
        {discountPct && <span className="badge badge-sale">-{discountPct}%</span>}
        {product.stock <= 5 && product.stock > 0 && <span className="badge badge-danger">Low Stock</span>}
        {product.stock === 0 && <span className="badge badge-muted">Sold Out</span>}
      </div>

      {/* Wishlist */}
      <button onClick={handleWishlist}
        className="absolute top-3 right-3 z-10 h-9 w-9 rounded-full flex items-center justify-center transition-all"
        style={{
          background: inWishlist ? 'rgba(244,63,94,0.15)' : 'rgba(0,0,0,0.4)',
          border: `1px solid ${inWishlist ? 'rgba(244,63,94,0.4)' : 'rgba(255,255,255,0.1)'}`,
          backdropFilter: 'blur(8px)',
          color: inWishlist ? '#f43f5e' : '#64748b',
        }}>
        <Heart className={`h-4 w-4 ${inWishlist ? 'fill-current' : ''}`} />
      </button>

      {/* Image */}
      <div className="relative overflow-hidden" style={{ aspectRatio: '1 / 1', background: '#0d1120' }}>
        {product.image_url ? (
          <img src={product.image_url} alt={product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Package className="h-12 w-12 text-slate-800" />
          </div>
        )}
        {/* Quick view overlay */}
        <div className="absolute inset-0 flex items-end justify-center pb-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.6) 0%, transparent 60%)' }}>
          <button onClick={e => { e.preventDefault(); e.stopPropagation(); openQuickView(product.slug); }}
            className="px-4 py-2 text-xs font-semibold rounded-full transition-transform duration-200 hover:scale-105"
            style={{ background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.2)', color: 'white' }}>
            Quick View
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-col flex-1 p-4 gap-2">
        <span className="text-xs font-bold uppercase tracking-widest" style={{ color: '#818cf8' }}>
          {product.category?.name}
        </span>
        <h3 className="text-sm font-bold text-slate-200 group-hover:text-white transition-colors line-clamp-1">
          {product.name}
        </h3>
        {(product.avg_rating !== undefined && product.avg_rating > 0) ? (
          <div className="flex items-center gap-1.5">
            <RatingStars rating={product.avg_rating} size="xs" />
            <span className="text-xs text-slate-600">({product.review_count || 0})</span>
          </div>
        ) : (
          <p className="text-xs text-slate-600 line-clamp-1">
            {product.description || 'Premium curated product'}
          </p>
        )}
        <div className="flex items-center justify-between mt-auto pt-3 border-t" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
          <div>
            <span className="text-base font-black text-slate-100">${Number(product.price).toFixed(2)}</span>
            {product.compare_price && (
              <span className="text-xs text-slate-600 line-through ml-1.5">${Number(product.compare_price).toFixed(2)}</span>
            )}
          </div>
          <button onClick={handleCart}
            disabled={product.stock === 0}
            className="btn btn-primary btn-sm btn-shine"
            style={{ borderRadius: '10px', padding: '0.5rem' }}>
            <ShoppingCart className="h-4 w-4" />
          </button>
        </div>
      </div>
    </Link>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function HomePage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const isAuthenticated = useAuthStore(s => s.isAuthenticated);
  const [heroSlide, setHeroSlide] = useState(0);
  const [categoryId, setCategoryId] = useState<number | null>(null);

  const { data: categoriesData, isLoading: catLoading } = useCategoriesQuery();
  const { data: productsData, isLoading: prodLoading } = useProductsQuery({
    page: 1, size: 8, categoryId, sort: 'newest'
  });
  const { data: trendingData } = useProductsQuery({ page: 1, size: 4, sort: 'popular' });

  // Auto-advance hero
  useEffect(() => {
    const t = setInterval(() => setHeroSlide(s => (s + 1) % heroSlides.length), 5000);
    return () => clearInterval(t);
  }, []);

  const slide = heroSlides[heroSlide];

  return (
    <div className="space-y-16 -mt-2">

      {/* ── Hero Carousel ── */}
      <section className="relative rounded-3xl overflow-hidden min-h-[480px] sm:min-h-[560px] flex items-center"
        style={{ background: `linear-gradient(135deg, ${slide.bgFrom} 0%, ${slide.bgTo} 100%)`, transition: 'background 0.8s ease' }}>
        {/* Blobs */}
        <div className="absolute -right-24 top-0 h-96 w-96 rounded-full opacity-20 blur-3xl animate-blob"
          style={{ background: slide.blob1 }} />
        <div className="absolute -left-24 bottom-0 h-64 w-64 rounded-full opacity-15 blur-3xl animate-blob"
          style={{ background: slide.blob2, animationDelay: '3s' }} />

        <div className="relative z-10 w-full px-8 sm:px-12 md:px-16 py-12">
          <div className="max-w-2xl space-y-5">
            <span className="badge badge-primary text-xs animate-fade-up">
              {slide.badge}
            </span>
            <h1 className="text-display-xl text-white leading-tight animate-fade-up delay-100">
              {slide.title.map((line, i) => (
                <span key={i} className="block">
                  {line === slide.accent
                    ? <span style={{ color: slide.accentColor }}>{line}</span>
                    : line}
                </span>
              ))}
            </h1>
            <p className="text-slate-400 text-sm sm:text-base max-w-lg animate-fade-up delay-200">
              {slide.subtitle}
            </p>
            <div className="flex items-center gap-4 animate-fade-up delay-300">
              <Link href={slide.ctaHref} className="btn btn-primary btn-lg btn-shine">
                {slide.cta} <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/products" className="btn btn-secondary btn-lg">
                Browse All
              </Link>
            </div>
          </div>
        </div>

        {/* Slide Indicators */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 z-10">
          {heroSlides.map((_, i) => (
            <button key={i} onClick={() => setHeroSlide(i)}
              className="transition-all duration-300"
              style={{
                height: '6px',
                width: i === heroSlide ? '24px' : '6px',
                borderRadius: '3px',
                background: i === heroSlide ? slide.accentColor : 'rgba(255,255,255,0.2)',
              }} />
          ))}
        </div>

        {/* Arrows */}
        <button onClick={() => setHeroSlide(s => (s - 1 + heroSlides.length) % heroSlides.length)}
          className="absolute left-4 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full flex items-center justify-center transition-all hover:bg-white/10 z-10"
          style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}>
          <ChevronLeft className="h-5 w-5 text-white" />
        </button>
        <button onClick={() => setHeroSlide(s => (s + 1) % heroSlides.length)}
          className="absolute right-4 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full flex items-center justify-center transition-all hover:bg-white/10 z-10"
          style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}>
          <ChevronRight className="h-5 w-5 text-white" />
        </button>
      </section>

      {/* ── Stats Bar ── */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div key={stat.label} className="glass-card-flat p-5 flex items-center gap-4 animate-fade-up"
            style={{ animationDelay: `${i * 100}ms` }}>
            <div className="h-11 w-11 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: 'rgba(99,102,241,0.1)' }}>
              <stat.icon className="h-5 w-5 text-indigo-400" />
            </div>
            <div>
              <p className="text-xl font-black gradient-text">{stat.value}</p>
              <p className="text-xs text-slate-500">{stat.label}</p>
            </div>
          </div>
        ))}
      </section>

      {/* ── Categories ── */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-100">Browse by Category</h2>
            <p className="text-sm text-slate-500 mt-1">Explore our curated product collections</p>
          </div>
          <Link href="/products" className="btn btn-ghost btn-sm text-indigo-400 hover:text-indigo-300">
            View All <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          <button onClick={() => setCategoryId(null)}
            className="flex flex-col items-center gap-2 p-4 rounded-2xl transition-all group"
            style={{
              background: categoryId === null ? 'rgba(99,102,241,0.12)' : 'rgba(255,255,255,0.03)',
              border: `1px solid ${categoryId === null ? 'rgba(99,102,241,0.3)' : 'rgba(255,255,255,0.06)'}`,
            }}>
            <div className="h-10 w-10 rounded-xl flex items-center justify-center"
              style={{ background: categoryId === null ? 'rgba(99,102,241,0.2)' : 'rgba(255,255,255,0.05)' }}>
              <Package className="h-5 w-5 text-indigo-400" />
            </div>
            <span className="text-xs font-semibold text-slate-300">All</span>
          </button>
          {catLoading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-24 skeleton rounded-2xl" />
            ))
          ) : categoriesData?.map(cat => (
            <button key={cat.id} onClick={() => setCategoryId(cat.id)}
              className="flex flex-col items-center gap-2 p-4 rounded-2xl transition-all group"
              style={{
                background: categoryId === cat.id ? 'rgba(99,102,241,0.12)' : 'rgba(255,255,255,0.03)',
                border: `1px solid ${categoryId === cat.id ? 'rgba(99,102,241,0.3)' : 'rgba(255,255,255,0.06)'}`,
              }}>
              <div className="h-10 w-10 rounded-xl flex items-center justify-center transition-all group-hover:scale-110"
                style={{ background: categoryId === cat.id ? 'rgba(99,102,241,0.2)' : 'rgba(255,255,255,0.05)' }}>
                <Tag className="h-5 w-5" style={{ color: categoryId === cat.id ? '#818cf8' : '#64748b' }} />
              </div>
              <span className={`text-xs font-semibold text-center leading-tight ${categoryId === cat.id ? 'text-indigo-300' : 'text-slate-400'}`}>
                {cat.name}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* ── Products Grid ── */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-100">
              {categoryId ? categoriesData?.find(c => c.id === categoryId)?.name || 'Products' : 'Latest Products'}
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              {productsData ? `${productsData.total?.toLocaleString() || productsData.items.length} products available` : 'Loading...'}
            </p>
          </div>
          <Link href={`/products${categoryId ? `?category_id=${categoryId}` : ''}`}
            className="btn btn-secondary btn-sm">
            View All <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {prodLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : !productsData?.items.length ? (
          <div className="text-center py-16 glass-card-flat rounded-2xl">
            <Package className="h-12 w-12 text-slate-700 mx-auto mb-3" />
            <p className="text-slate-500 text-sm">No products found in this category.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {productsData.items.map((product: Product) => (
              <ProductCard key={product.id} product={product} isAuthenticated={isAuthenticated} />
            ))}
          </div>
        )}
      </section>

      {/* ── Features Strip ── */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {features.map((f, i) => (
          <div key={f.title} className="flex items-center gap-3 p-5 rounded-2xl animate-fade-up"
            style={{ animationDelay: `${i * 80}ms`, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
            <div className="h-10 w-10 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: `${f.color}15` }}>
              <f.icon className="h-5 w-5" style={{ color: f.color }} />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-200">{f.title}</p>
              <p className="text-xs text-slate-600">{f.desc}</p>
            </div>
          </div>
        ))}
      </section>

      {/* ── CTA Banner ── */}
      <section className="relative rounded-3xl overflow-hidden p-10 sm:p-14 text-center"
        style={{ background: 'linear-gradient(135deg, #312e81 0%, #4338ca 50%, #6366f1 100%)' }}>
        <div className="absolute -left-10 -top-10 h-40 w-40 rounded-full opacity-20 blur-2xl" style={{ background: '#818cf8' }} />
        <div className="absolute -right-10 -bottom-10 h-40 w-40 rounded-full opacity-20 blur-2xl" style={{ background: '#fbbf24' }} />
        <div className="relative z-10 space-y-4">
          <span className="badge" style={{ background: 'rgba(255,255,255,0.15)', color: 'white', border: '1px solid rgba(255,255,255,0.25)' }}>
            🚀 Join 250,000+ Shoppers
          </span>
          <h2 className="text-display-md text-white">Ready to Start Shopping?</h2>
          <p className="text-indigo-200 text-sm max-w-md mx-auto">
            Create your free account and unlock exclusive deals, fast checkout, and personalized recommendations.
          </p>
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Link href="/signup" className="btn btn-accent btn-lg btn-shine">
              Get Started Free
            </Link>
            <Link href="/products" className="btn btn-lg" style={{ background: 'rgba(255,255,255,0.1)', color: 'white', border: '1px solid rgba(255,255,255,0.2)' }}>
              Browse Products
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
}
