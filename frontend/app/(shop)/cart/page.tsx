'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { useCartStore } from '@/stores/useCartStore';
import { useAuthStore } from '@/stores/useAuthStore';
import { useToast } from '@/components/ui/Toast';
import Breadcrumb from '@/components/ui/Breadcrumb';
import {
  Trash2, ShoppingCart, ArrowRight, Minus, Plus, PackageX,
  Tag, Truck, Shield, RefreshCw, Package, Heart
} from 'lucide-react';

const FREE_SHIPPING_THRESHOLD = 75;

export default function CartPage() {
  const isAuthenticated = useAuthStore(s => s.isAuthenticated);
  const { items, subtotal, totalQuantity, updateQuantity, removeFromCart, clearCart, addToWishlist } = useCartStore();
  const toast = useToast();
  const [coupon, setCoupon] = useState('');
  const [couponApplied, setCouponApplied] = useState(false);
  const [discount, setDiscount] = useState(0);

  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : 9.99;
  const tax = subtotal * 0.08;
  const total = subtotal - discount + shipping + tax;
  const shippingProgress = Math.min((subtotal / FREE_SHIPPING_THRESHOLD) * 100, 100);

  const handleQty = (productId: number, currentQty: number, change: number, maxStock: number) => {
    const newQty = currentQty + change;
    if (newQty >= 1 && newQty <= maxStock) updateQuantity(productId, newQty, isAuthenticated);
  };

  const handleRemove = (productId: number, name: string) => {
    removeFromCart(productId, isAuthenticated);
    toast.info(`${name} removed from cart`);
  };

  const handleMoveToWishlist = (productId: number, product: any) => {
    addToWishlist(product, isAuthenticated);
    removeFromCart(productId, isAuthenticated);
    toast.success('Moved to wishlist!');
  };

  const applyCoupon = () => {
    const MOCK_COUPONS: Record<string, number> = { SAVE10: 10, WELCOME20: 20, SPHERE15: 15 };
    const disc = MOCK_COUPONS[coupon.toUpperCase()];
    if (disc) {
      setDiscount(disc);
      setCouponApplied(true);
      toast.success(`Coupon applied! You saved $${disc}`, 'Coupon Applied');
    } else {
      toast.error('Invalid coupon code. Try SAVE10 or WELCOME20');
    }
  };

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6 py-12">
        <div className="h-24 w-24 rounded-3xl flex items-center justify-center animate-float"
          style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)' }}>
          <ShoppingCart className="h-10 w-10 text-indigo-400" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-slate-200">Your Cart is Empty</h2>
          <p className="text-sm text-slate-500 max-w-sm">
            Looks like you haven't added anything yet. Browse our catalog and discover premium products.
          </p>
        </div>
        <div className="flex gap-3">
          <Link href="/products" className="btn btn-primary btn-lg btn-shine">
            Browse Products <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="/wishlist" className="btn btn-secondary btn-lg">
            View Wishlist
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Breadcrumb items={[{ label: 'Shopping Cart' }]} />

      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
          <ShoppingCart className="h-6 w-6 text-indigo-400" />
          Shopping Cart
          <span className="badge badge-primary ml-2">{totalQuantity} items</span>
        </h1>
        <button onClick={() => { clearCart(isAuthenticated); toast.info('Cart cleared'); }}
          className="text-xs text-slate-500 hover:text-rose-400 transition-colors font-semibold">
          Clear All
        </button>
      </div>

      {/* Free Shipping Progress */}
      {shipping > 0 && (
        <div className="p-4 rounded-2xl animate-fade-up" style={{ background: 'rgba(56,189,248,0.06)', border: '1px solid rgba(56,189,248,0.15)' }}>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 text-sm">
              <Truck className="h-4 w-4 text-sky-400" />
              <span className="text-slate-300">
                Add <span className="text-sky-400 font-bold">${(FREE_SHIPPING_THRESHOLD - subtotal).toFixed(2)}</span> more for free shipping
              </span>
            </div>
            <span className="text-xs text-slate-500">${subtotal.toFixed(2)} / ${FREE_SHIPPING_THRESHOLD}</span>
          </div>
          <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
            <div className="h-full rounded-full transition-all duration-500" style={{ width: `${shippingProgress}%`, background: 'linear-gradient(to right, #38bdf8, #0ea5e9)' }} />
          </div>
        </div>
      )}
      {shipping === 0 && (
        <div className="flex items-center gap-2 p-3 rounded-xl text-sm text-emerald-400 animate-fade-up"
          style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)' }}>
          <Truck className="h-4 w-4" />
          <span>🎉 You qualify for <strong>free shipping</strong>!</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-3">
          {items.map((item) => (
            <div key={item.id} className="flex gap-4 p-4 rounded-2xl transition-all group"
              style={{ background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.06)' }}>
              {/* Image */}
              <Link href={`/product/${item.product.slug}`}
                className="h-20 w-20 rounded-xl overflow-hidden flex-shrink-0 group/img"
                style={{ background: '#0d1120' }}>
                {item.product.image_url ? (
                  <img src={item.product.image_url} alt={item.product.name}
                    className="w-full h-full object-cover group-hover/img:scale-105 transition-transform duration-300" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center"><Package className="h-6 w-6 text-slate-800" /></div>
                )}
              </Link>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-bold uppercase tracking-widest text-indigo-400">{item.product.category?.name}</p>
                    <Link href={`/product/${item.product.slug}`}
                      className="text-sm font-bold text-slate-200 hover:text-indigo-400 transition-colors line-clamp-1 mt-0.5">
                      {item.product.name}
                    </Link>
                    {item.product.stock <= 5 && item.product.stock > 0 && (
                      <p className="text-xs text-amber-400 mt-0.5">⚠ Only {item.product.stock} left in stock</p>
                    )}
                  </div>
                  <button onClick={() => handleRemove(item.product_id, item.product.name)}
                    className="p-1.5 rounded-lg text-slate-700 hover:text-rose-400 hover:bg-rose-500/10 transition-all flex-shrink-0">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex items-center justify-between mt-3">
                  {/* Qty Controls */}
                  <div className="flex items-center rounded-lg overflow-hidden" style={{ border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.03)' }}>
                    <button onClick={() => handleQty(item.product_id, item.quantity, -1, item.product.stock)}
                      className="px-2.5 py-1.5 text-slate-400 hover:text-white hover:bg-white/5 transition-all">
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="px-3 text-sm font-bold text-slate-100">{item.quantity}</span>
                    <button onClick={() => handleQty(item.product_id, item.quantity, 1, item.product.stock)}
                      className="px-2.5 py-1.5 text-slate-400 hover:text-white hover:bg-white/5 transition-all">
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>

                  <div className="flex items-center gap-3">
                    <button onClick={() => handleMoveToWishlist(item.product_id, item.product)}
                      className="text-xs text-slate-600 hover:text-pink-400 transition-colors flex items-center gap-1">
                      <Heart className="h-3 w-3" /> Save
                    </button>
                    <p className="text-base font-black text-slate-100">
                      ${(Number(item.product.price) * item.quantity).toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}

          <Link href="/products" className="flex items-center gap-2 text-sm text-slate-500 hover:text-indigo-400 transition-colors mt-2">
            ← Continue Shopping
          </Link>
        </div>

        {/* Order Summary */}
        <div className="space-y-4">
          {/* Coupon */}
          <div className="glass-card-flat rounded-2xl p-5">
            <h3 className="text-sm font-bold text-slate-200 mb-3 flex items-center gap-2">
              <Tag className="h-4 w-4 text-amber-400" /> Promo Code
            </h3>
            {couponApplied ? (
              <div className="flex items-center gap-2 p-3 rounded-xl" style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)' }}>
                <span className="text-sm font-mono font-bold text-emerald-400">{coupon.toUpperCase()}</span>
                <span className="text-xs text-slate-400 ml-auto">-${discount.toFixed(2)}</span>
                <button onClick={() => { setCouponApplied(false); setDiscount(0); setCoupon(''); }}
                  className="text-slate-600 hover:text-rose-400 transition-colors text-xs">Remove</button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input type="text" placeholder="Enter code (e.g. SAVE10)" value={coupon}
                  onChange={e => setCoupon(e.target.value)} className="input text-xs flex-1" />
                <button onClick={applyCoupon} className="btn btn-secondary btn-sm flex-shrink-0">Apply</button>
              </div>
            )}
          </div>

          {/* Summary */}
          <div className="glass-card-flat rounded-2xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-200">Order Summary</h3>
            <div className="space-y-3 text-sm">
              {[
                { label: `Subtotal (${totalQuantity} items)`, value: `$${subtotal.toFixed(2)}` },
                { label: 'Shipping', value: shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`, color: shipping === 0 ? '#10b981' : undefined },
                { label: 'Estimated Tax (8%)', value: `$${tax.toFixed(2)}` },
                ...(discount > 0 ? [{ label: 'Discount', value: `-$${discount.toFixed(2)}`, color: '#10b981' }] : []),
              ].map(row => (
                <div key={row.label} className="flex justify-between">
                  <span className="text-slate-500">{row.label}</span>
                  <span className="font-semibold" style={{ color: row.color || '#cbd5e1' }}>{row.value}</span>
                </div>
              ))}
              <div className="divider" />
              <div className="flex justify-between items-baseline">
                <span className="font-bold text-slate-200">Total</span>
                <span className="text-xl font-black text-slate-100">${total.toFixed(2)}</span>
              </div>
            </div>

            <Link href="/checkout" className="btn btn-primary btn-lg btn-shine w-full justify-center">
              Proceed to Checkout <ArrowRight className="h-4 w-4" />
            </Link>

            <div className="flex items-center justify-center gap-4 pt-2 border-t" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
              {[{ icon: Shield, label: 'Secure' }, { icon: Truck, label: 'Fast Delivery' }, { icon: RefreshCw, label: 'Easy Returns' }].map(b => (
                <div key={b.label} className="flex items-center gap-1 text-xs text-slate-600">
                  <b.icon className="h-3 w-3 text-indigo-400" />{b.label}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
