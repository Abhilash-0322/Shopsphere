'use client';
import React from 'react';
import Link from 'next/link';
import { useCartStore } from '@/stores/useCartStore';
import { useAuthStore } from '@/stores/useAuthStore';
import { useToast } from '@/components/ui/Toast';
import Breadcrumb from '@/components/ui/Breadcrumb';
import { Heart, ShoppingCart, Trash2, Package, ArrowRight, Sparkles } from 'lucide-react';

export default function WishlistPage() {
  const isAuthenticated = useAuthStore(s => s.isAuthenticated);
  const { wishlist, removeFromWishlist, addToCart } = useCartStore();
  const toast = useToast();

  const handleAddToCart = (item: typeof wishlist[0]) => {
    addToCart(item.product, 1, isAuthenticated);
    toast.success(`${item.product.name} added to cart!`, 'Added to Cart');
  };

  const handleRemove = (productId: number, name: string) => {
    removeFromWishlist(productId, isAuthenticated);
    toast.info(`${name} removed from wishlist`);
  };

  const handleMoveAllToCart = () => {
    wishlist.forEach(item => addToCart(item.product, 1, isAuthenticated));
    toast.success(`${wishlist.length} items added to cart!`, 'Cart Updated 🛒');
  };

  if (wishlist.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6 py-12">
        <div className="h-24 w-24 rounded-3xl flex items-center justify-center animate-float"
          style={{ background: 'rgba(244,63,94,0.08)', border: '1px solid rgba(244,63,94,0.2)' }}>
          <Heart className="h-12 w-12 text-rose-400" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-slate-200">Your Wishlist is Empty</h2>
          <p className="text-sm text-slate-500 max-w-sm mx-auto">
            Save your favorite products to your wishlist and come back to them later.
          </p>
        </div>
        <Link href="/products" className="btn btn-primary btn-lg btn-shine">
          Discover Products <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Breadcrumb items={[{ label: 'Wishlist' }]} />

      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
            <Heart className="h-6 w-6 text-rose-400" />
            My Wishlist
            <span className="badge badge-danger">{wishlist.length} items</span>
          </h1>
          <p className="text-sm text-slate-500 mt-1">Products you've saved for later</p>
        </div>
        <button onClick={handleMoveAllToCart} className="btn btn-primary btn-sm btn-shine">
          <ShoppingCart className="h-4 w-4" /> Move All to Cart
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
        {wishlist.map((item) => (
          <div key={item.id} className="glass-card group relative flex flex-col overflow-hidden animate-fade-up"
            style={{ borderRadius: '18px' }}>
            {/* Remove button */}
            <button onClick={() => handleRemove(item.product_id, item.product.name)}
              className="absolute top-3 right-3 z-10 h-8 w-8 rounded-full flex items-center justify-center transition-all text-rose-400 hover:scale-110"
              style={{ background: 'rgba(244,63,94,0.15)', border: '1px solid rgba(244,63,94,0.3)', backdropFilter: 'blur(8px)' }}>
              <Trash2 className="h-3.5 w-3.5" />
            </button>

            {/* Image */}
            <Link href={`/product/${item.product.slug}`}
              className="relative overflow-hidden" style={{ aspectRatio: '1 / 1', background: '#0d1120' }}>
              {item.product.image_url ? (
                <img src={item.product.image_url} alt={item.product.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Package className="h-10 w-10 text-slate-800" />
                </div>
              )}
              {item.product.stock === 0 && (
                <div className="absolute inset-0 flex items-center justify-center"
                  style={{ background: 'rgba(0,0,0,0.5)' }}>
                  <span className="badge badge-muted">Sold Out</span>
                </div>
              )}
            </Link>

            {/* Content */}
            <div className="flex flex-col flex-1 p-4 gap-2">
              <span className="text-xs font-bold uppercase tracking-widest text-indigo-400">
                {item.product.category?.name}
              </span>
              <Link href={`/product/${item.product.slug}`}
                className="text-sm font-bold text-slate-200 hover:text-white transition-colors line-clamp-2 leading-tight flex-1">
                {item.product.name}
              </Link>
              <div className="flex items-center justify-between pt-3 border-t mt-auto" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
                <span className="text-base font-black text-slate-100">
                  ${Number(item.product.price).toFixed(2)}
                </span>
                <button
                  onClick={() => handleAddToCart(item)}
                  disabled={item.product.stock === 0}
                  className="btn btn-primary btn-sm"
                  style={{ borderRadius: '10px', padding: '0.4rem 0.75rem' }}>
                  <ShoppingCart className="h-3.5 w-3.5" />
                  <span className="text-xs">Add</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recommendations CTA */}
      <div className="text-center py-8 space-y-4">
        <div className="flex items-center justify-center gap-2">
          <Sparkles className="h-4 w-4 text-amber-400" />
          <span className="text-sm text-slate-400 font-medium">Discover more products you might love</span>
          <Sparkles className="h-4 w-4 text-amber-400" />
        </div>
        <Link href="/products" className="btn btn-secondary btn-md mx-auto">
          Browse More Products <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
