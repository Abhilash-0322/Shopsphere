'use client';
import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useProductDetailQuery, useProductReviewsQuery, useCreateReviewMutation, useProductsQuery } from '@/hooks/useProducts';
import { useCartStore } from '@/stores/useCartStore';
import { useAuthStore } from '@/stores/useAuthStore';
import { useRecentlyViewed } from '@/hooks/useRecentlyViewed';
import { useToast } from '@/components/ui/Toast';
import RatingStars from '@/components/ui/RatingStars';
import Breadcrumb from '@/components/ui/Breadcrumb';
import { SkeletonProductDetail } from '@/components/ui/SkeletonCard';
import { Product } from '@/types';
import {
  ShoppingCart, Heart, Minus, Plus, Package, Star, Send, Check,
  Truck, Shield, RefreshCw, Share2, ZoomIn, ChevronLeft, ChevronRight,
  Tag, Clock, MessageSquare, ArrowRight
} from 'lucide-react';

export default function ProductDetailPage() {
  const { slug } = useParams() as { slug: string };
  const isAuthenticated = useAuthStore(s => s.isAuthenticated);
  const { addToCart, addToWishlist, removeFromWishlist, isInWishlist } = useCartStore();
  const { addItem: addRecentlyViewed } = useRecentlyViewed();
  const toast = useToast();
  const router = useRouter();

  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'description' | 'reviews' | 'specs'>('description');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [addedToCart, setAddedToCart] = useState(false);

  const { data: product, isLoading, isError } = useProductDetailQuery(slug);
  const { data: reviews, isLoading: reviewsLoading } = useProductReviewsQuery(product?.id || 0);
  const { data: relatedData } = useProductsQuery({ page: 1, size: 4, categoryId: product?.category_id });
  const createReviewMutation = useCreateReviewMutation();

  // Track recently viewed
  useEffect(() => {
    if (product) addRecentlyViewed(product);
  }, [product]);

  if (isLoading) return (
    <div className="space-y-6">
      <div className="h-4 w-48 skeleton rounded" />
      <SkeletonProductDetail />
    </div>
  );

  if (isError || !product) return (
    <div className="text-center py-16 space-y-4 glass-card-flat rounded-2xl">
      <Package className="h-14 w-14 text-slate-700 mx-auto" />
      <h2 className="text-xl font-bold text-rose-400">Product Not Found</h2>
      <p className="text-sm text-slate-500">This product doesn't exist or has been removed.</p>
      <Link href="/products" className="btn btn-primary btn-sm mx-auto">Browse Products</Link>
    </div>
  );

  const inWishlist = isInWishlist(product.id);
  const avgRating = reviews?.length
    ? reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length
    : 0;
  const discountPct = product.compare_price && product.compare_price > product.price
    ? Math.round((1 - product.price / product.compare_price) * 100) : null;

  const handleAddToCart = () => {
    addToCart(product, quantity, isAuthenticated);
    setAddedToCart(true);
    toast.success(`${product.name} added to cart!`, 'Added to Cart 🛒');
    setTimeout(() => setAddedToCart(false), 2000);
  };

  const handleWishlist = () => {
    if (inWishlist) { removeFromWishlist(product.id, isAuthenticated); toast.info('Removed from wishlist'); }
    else { addToWishlist(product, isAuthenticated); toast.success('Added to wishlist!', '♥ Saved'); }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) { toast.error('Please write a review comment.'); return; }
    try {
      await createReviewMutation.mutateAsync({ product_id: product.id, rating, comment });
      setComment(''); setRating(5);
      toast.success('Review submitted!', 'Thank you!');
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Failed to submit review.');
    }
  };

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    toast.info('Link copied to clipboard!', 'Shared');
  };

  const relatedProducts = relatedData?.items.filter((p: Product) => p.id !== product.id).slice(0, 4) || [];

  return (
    <div className="space-y-10">
      <Breadcrumb items={[
        { label: 'Products', href: '/products' },
        { label: product.category?.name, href: `/products?category_id=${product.category_id}` },
        { label: product.name },
      ]} />

      {/* Product Hero */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14">
        {/* Image */}
        <div className="space-y-3">
          <div className="relative rounded-2xl overflow-hidden group"
            style={{ aspectRatio: '1 / 1', background: '#0d1120', border: '1px solid rgba(255,255,255,0.06)' }}>
            {product.image_url ? (
              <img src={product.image_url} alt={product.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Package className="h-20 w-20 text-slate-800" />
              </div>
            )}
            {/* Badges */}
            <div className="absolute top-4 left-4 flex flex-col gap-2">
              {discountPct && <span className="badge badge-sale text-sm">-{discountPct}%</span>}
              {product.is_featured && <span className="badge badge-new">Featured</span>}
              {product.stock === 0 && <span className="badge badge-muted">Sold Out</span>}
              {product.stock > 0 && product.stock <= 5 && <span className="badge badge-danger">Only {product.stock} left!</span>}
            </div>
            {/* Zoom icon */}
            <div className="absolute bottom-4 right-4 h-9 w-9 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.1)' }}>
              <ZoomIn className="h-4 w-4 text-white" />
            </div>
          </div>
        </div>

        {/* Info Panel */}
        <div className="flex flex-col gap-5">
          {/* Category & Brand */}
          <div className="flex items-center gap-2 flex-wrap">
            <Link href={`/products?category_id=${product.category_id}`}
              className="badge badge-primary">
              <Tag className="h-2.5 w-2.5" /> {product.category?.name}
            </Link>
            {product.brand && <span className="badge badge-muted">{product.brand}</span>}
            {product.sku && <span className="text-xs text-slate-600 font-mono">SKU: {product.sku}</span>}
          </div>

          {/* Title */}
          <h1 className="text-display-md text-slate-100 leading-tight">{product.name}</h1>

          {/* Rating */}
          {reviews && reviews.length > 0 && (
            <div className="flex items-center gap-3">
              <RatingStars rating={avgRating} size="md" />
              <span className="text-sm font-semibold text-slate-200">{avgRating.toFixed(1)}</span>
              <span className="text-xs text-slate-500">({reviews.length} reviews)</span>
            </div>
          )}

          {/* Price */}
          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-black text-slate-100">${Number(product.price).toFixed(2)}</span>
            {product.compare_price && (
              <span className="text-lg text-slate-600 line-through">${Number(product.compare_price).toFixed(2)}</span>
            )}
            {discountPct && (
              <span className="text-sm font-bold text-emerald-400">Save {discountPct}%</span>
            )}
          </div>

          {/* Stock Status */}
          <div className="flex items-center gap-2 text-sm">
            {product.stock === 0 ? (
              <span className="flex items-center gap-2 text-rose-400 font-semibold">
                <div className="h-2 w-2 rounded-full bg-rose-400" /> Out of Stock
              </span>
            ) : product.stock <= 5 ? (
              <span className="flex items-center gap-2 text-amber-400 font-semibold">
                <div className="h-2 w-2 rounded-full bg-amber-400 animate-pulse" /> Only {product.stock} units left!
              </span>
            ) : (
              <span className="flex items-center gap-2 text-emerald-400 font-semibold">
                <div className="h-2 w-2 rounded-full bg-emerald-400" /> In Stock ({product.stock} units)
              </span>
            )}
          </div>

          <div className="divider" />

          {/* Quantity + Actions */}
          {product.stock > 0 ? (
            <div className="space-y-3">
              <div className="flex items-center gap-4">
                <div>
                  <label className="label text-xs">Quantity</label>
                  <div className="flex items-center rounded-xl overflow-hidden mt-1"
                    style={{ border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.03)' }}>
                    <button onClick={() => setQuantity(q => Math.max(1, q - 1))}
                      className="px-3 py-2.5 text-slate-400 hover:text-white hover:bg-white/5 transition-all">
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="px-4 text-sm font-bold text-slate-100">{quantity}</span>
                    <button onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}
                      className="px-3 py-2.5 text-slate-400 hover:text-white hover:bg-white/5 transition-all">
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <div className="flex-1">
                  <p className="text-xs text-slate-600 mb-1">Item total</p>
                  <p className="text-xl font-black text-slate-100">${(Number(product.price) * quantity).toFixed(2)}</p>
                </div>
              </div>

              <div className="flex gap-3">
                <button onClick={handleAddToCart}
                  className="flex-1 btn btn-primary btn-lg btn-shine"
                  style={{ position: 'relative', overflow: 'hidden' }}>
                  {addedToCart ? (
                    <><Check className="h-5 w-5" /> Added!</>
                  ) : (
                    <><ShoppingCart className="h-5 w-5" /> Add to Cart</>
                  )}
                </button>
                <button onClick={handleWishlist}
                  className="btn btn-lg"
                  style={{
                    background: inWishlist ? 'rgba(244,63,94,0.12)' : 'rgba(255,255,255,0.04)',
                    border: `1px solid ${inWishlist ? 'rgba(244,63,94,0.3)' : 'rgba(255,255,255,0.1)'}`,
                    color: inWishlist ? '#f43f5e' : '#64748b',
                  }}>
                  <Heart className={`h-5 w-5 ${inWishlist ? 'fill-current' : ''}`} />
                </button>
                <button onClick={handleShare} className="btn btn-lg"
                  style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', color: '#64748b' }}>
                  <Share2 className="h-5 w-5" />
                </button>
              </div>

              <Link href="/cart" className="btn btn-secondary btn-lg w-full justify-center">
                Go to Cart <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              <button onClick={handleWishlist} className="btn btn-lg w-full justify-center"
                style={{ background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.2)', color: '#f43f5e' }}>
                <Heart className="h-5 w-5" /> Save to Wishlist – Get Notified
              </button>
            </div>
          )}

          {/* Trust Badges */}
          <div className="grid grid-cols-3 gap-3 pt-2">
            {[
              { icon: Truck, label: 'Free Shipping', sub: 'On orders $75+', color: '#818cf8' },
              { icon: Shield, label: 'Secure Checkout', sub: 'SSL Encrypted', color: '#10b981' },
              { icon: RefreshCw, label: 'Easy Returns', sub: '30-day policy', color: '#38bdf8' },
            ].map(b => (
              <div key={b.label} className="flex flex-col items-center gap-1.5 p-3 rounded-xl text-center"
                style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
                <b.icon className="h-4 w-4" style={{ color: b.color }} />
                <p className="text-xs font-semibold text-slate-300">{b.label}</p>
                <p className="text-xs text-slate-600">{b.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs: Description / Reviews / Specs */}
      <div>
        <div className="flex gap-1 mb-6 p-1 rounded-xl" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)', width: 'fit-content' }}>
          {(['description', 'reviews', 'specs'] as const).map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className="px-4 py-2 rounded-lg text-sm font-semibold capitalize transition-all"
              style={{
                background: activeTab === tab ? 'rgba(99,102,241,0.2)' : 'transparent',
                color: activeTab === tab ? '#818cf8' : '#64748b',
                border: `1px solid ${activeTab === tab ? 'rgba(99,102,241,0.3)' : 'transparent'}`,
              }}>
              {tab === 'reviews' ? `Reviews (${reviews?.length || 0})` : tab}
            </button>
          ))}
        </div>

        {activeTab === 'description' && (
          <div className="prose max-w-none animate-fade-up">
            <p>{product.description || 'This premium hand-crafted product from ShopSphere is designed with maximum precision and elegance, providing top-tier user value and lifetime reliability.'}</p>
          </div>
        )}

        {activeTab === 'specs' && (
          <div className="glass-card-flat rounded-2xl p-6 animate-fade-up">
            <table className="table-enterprise">
              <tbody>
                {[
                  { label: 'Category', value: product.category?.name },
                  { label: 'SKU', value: product.sku || 'N/A' },
                  { label: 'Brand', value: product.brand || 'ShopSphere' },
                  { label: 'In Stock', value: `${product.stock} units` },
                  { label: 'Added', value: new Date(product.created_at).toLocaleDateString() },
                ].map(row => (
                  <tr key={row.label}>
                    <td className="font-semibold text-slate-400 w-1/3">{row.label}</td>
                    <td className="text-slate-200">{row.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-up">
            {/* Review Form */}
            <div className="space-y-4">
              <h3 className="text-base font-bold text-slate-100">Write a Review</h3>
              {isAuthenticated ? (
                <form onSubmit={handleReviewSubmit} className="glass-card-flat rounded-2xl p-5 space-y-4">
                  <div>
                    <label className="label">Your Rating</label>
                    <RatingStars rating={rating} size="lg" interactive onChange={setRating} />
                  </div>
                  <div>
                    <label className="label">Your Review</label>
                    <textarea placeholder="Share your experience with this product..."
                      rows={4} value={comment} onChange={e => setComment(e.target.value)}
                      className="input" style={{ resize: 'vertical' }} />
                  </div>
                  <button type="submit" disabled={createReviewMutation.isPending}
                    className="btn btn-primary btn-md w-full justify-center btn-shine">
                    {createReviewMutation.isPending ? (
                      <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : <Send className="h-4 w-4" />}
                    Submit Review
                  </button>
                </form>
              ) : (
                <div className="glass-card-flat rounded-2xl p-6 text-center space-y-3">
                  <MessageSquare className="h-8 w-8 text-slate-700 mx-auto" />
                  <p className="text-sm text-slate-500">Sign in to write a review</p>
                  <Link href={`/login?redirect=/product/${product.slug}`} className="btn btn-primary btn-sm mx-auto">
                    Sign In
                  </Link>
                </div>
              )}
            </div>

            {/* Reviews List */}
            <div className="lg:col-span-2 space-y-4">
              {/* Summary */}
              {reviews && reviews.length > 0 && (
                <div className="flex items-center gap-6 p-5 glass-card-flat rounded-2xl mb-4">
                  <div className="text-center">
                    <p className="text-4xl font-black gradient-text">{avgRating.toFixed(1)}</p>
                    <RatingStars rating={avgRating} size="sm" />
                    <p className="text-xs text-slate-500 mt-1">{reviews.length} reviews</p>
                  </div>
                  <div className="flex-1 space-y-1.5">
                    {[5, 4, 3, 2, 1].map(star => {
                      const count = reviews.filter(r => r.rating === star).length;
                      const pct = reviews.length ? (count / reviews.length) * 100 : 0;
                      return (
                        <div key={star} className="flex items-center gap-2 text-xs">
                          <span className="text-slate-500 w-3">{star}</span>
                          <Star className="h-3 w-3 text-amber-400 fill-amber-400 flex-shrink-0" />
                          <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
                            <div className="h-full rounded-full" style={{ width: `${pct}%`, background: '#fbbf24' }} />
                          </div>
                          <span className="text-slate-600 w-4">{count}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {reviewsLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map(i => <div key={i} className="h-24 skeleton rounded-2xl" />)}
                </div>
              ) : !reviews?.length ? (
                <div className="text-center py-12 glass-card-flat rounded-2xl space-y-2">
                  <Star className="h-8 w-8 text-slate-700 mx-auto" />
                  <p className="text-sm text-slate-500">No reviews yet. Be the first!</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {reviews.map(rev => (
                    <div key={rev.id} className="p-4 rounded-2xl space-y-2"
                      style={{ background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.06)' }}>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold"
                            style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: 'white' }}>
                            {(rev.user_name || 'U').charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-slate-200">{rev.user_name}</p>
                            <p className="text-xs text-slate-600 flex items-center gap-1">
                              <Clock className="h-2.5 w-2.5" />
                              {new Date(rev.created_at).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <RatingStars rating={rev.rating} size="xs" />
                      </div>
                      {rev.comment && (
                        <p className="text-sm text-slate-400 leading-relaxed pl-10">{rev.comment}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div className="space-y-5 pt-6 border-t" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-100">Related Products</h2>
            <Link href={`/products?category_id=${product.category_id}`}
              className="btn btn-ghost btn-sm text-indigo-400 hover:text-indigo-300">
              View All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {relatedProducts.map((p: Product) => (
              <Link key={p.id} href={`/product/${p.slug}`}
                className="glass-card group flex flex-col overflow-hidden" style={{ borderRadius: '16px' }}>
                <div className="relative overflow-hidden" style={{ aspectRatio: '1 / 1', background: '#0d1120' }}>
                  {p.image_url ? (
                    <img src={p.image_url} alt={p.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  ) : <div className="w-full h-full flex items-center justify-center"><Package className="h-8 w-8 text-slate-800" /></div>}
                </div>
                <div className="p-3">
                  <p className="text-xs font-bold text-slate-200 line-clamp-1">{p.name}</p>
                  <p className="text-sm font-black text-indigo-400 mt-1">${Number(p.price).toFixed(2)}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
