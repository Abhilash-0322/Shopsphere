'use client';
import React from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useOrderDetailQuery } from '@/hooks/useOrders';
import { useAuthStore } from '@/stores/useAuthStore';
import OrderTimeline from '@/components/ui/OrderTimeline';
import Breadcrumb from '@/components/ui/Breadcrumb';
import { SkeletonProductDetail } from '@/components/ui/SkeletonCard';
import { Package, ArrowLeft, CreditCard, MapPin, Tag, Printer } from 'lucide-react';

export default function OrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const isAuthenticated = useAuthStore(s => s.isAuthenticated);
  const orderId = params?.id ? parseInt(params.id as string) : null;
  const { data: order, isLoading, isError } = useOrderDetailQuery(orderId);

  if (!isAuthenticated) {
    router.push('/login');
    return null;
  }

  if (isLoading) return (
    <div className="space-y-6">
      <SkeletonProductDetail />
    </div>
  );

  if (isError || !order) return (
    <div className="text-center py-20 glass-card-flat rounded-2xl space-y-4">
      <Package className="h-14 w-14 text-slate-700 mx-auto" />
      <h2 className="text-xl font-bold text-slate-400">Order Not Found</h2>
      <p className="text-sm text-slate-600">This order doesn't exist or you don't have access to it.</p>
      <Link href="/orders" className="btn btn-primary btn-sm mx-auto">Back to Orders</Link>
    </div>
  );

  const subtotal = order.items.reduce((acc, item) => acc + Number(item.price) * item.quantity, 0);

  return (
    <div className="space-y-6">
      <Breadcrumb items={[{ label: 'Orders', href: '/orders' }, { label: `Order #${order.id.toString().padStart(5, '0')}` }]} />

      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <button onClick={() => router.back()} className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-200 transition-colors mb-2">
            <ArrowLeft className="h-4 w-4" /> Back to Orders
          </button>
          <h1 className="text-2xl font-bold text-slate-100">
            Order #{order.id.toString().padStart(5, '0')}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Placed {new Date(order.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
          </p>
        </div>
        <button className="btn btn-secondary btn-sm">
          <Printer className="h-4 w-4" /> Print Receipt
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Timeline + Items */}
        <div className="lg:col-span-2 space-y-6">
          {/* Tracking Timeline */}
          <div className="glass-card-flat rounded-2xl p-6">
            <h2 className="text-sm font-bold text-slate-200 mb-5 uppercase tracking-wider">Order Status</h2>
            <OrderTimeline
              currentStatus={order.status}
              createdAt={order.created_at}
              estimatedDelivery={order.estimated_delivery}
              trackingNumber={order.tracking_number}
            />
          </div>

          {/* Order Items */}
          <div className="glass-card-flat rounded-2xl p-6">
            <h2 className="text-sm font-bold text-slate-200 mb-5 uppercase tracking-wider">
              Items ({order.items.length})
            </h2>
            <div className="space-y-4">
              {order.items.map(item => (
                <div key={item.id} className="flex items-center gap-4">
                  <div className="h-16 w-16 rounded-xl overflow-hidden flex-shrink-0" style={{ background: '#0d1120', border: '1px solid rgba(255,255,255,0.06)' }}>
                    {item.product?.image_url ? (
                      <img src={item.product.image_url} alt={item.product?.name} className="w-full h-full object-cover" />
                    ) : <div className="w-full h-full flex items-center justify-center"><Package className="h-6 w-6 text-slate-800" /></div>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-200 line-clamp-1">
                      {item.product?.name || `Product #${item.product_id}`}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">Qty: {item.quantity}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-sm font-bold text-slate-100">${(Number(item.price) * item.quantity).toFixed(2)}</p>
                    <p className="text-xs text-slate-600">${Number(item.price).toFixed(2)} each</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Summary Cards */}
        <div className="space-y-4">
          {/* Order Summary */}
          <div className="glass-card-flat rounded-2xl p-5 space-y-4">
            <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Order Summary</h2>
            <div className="space-y-2.5 text-sm">
              {[
                { label: 'Subtotal', value: `$${subtotal.toFixed(2)}` },
                { label: 'Shipping', value: order.shipping_amount ? `$${Number(order.shipping_amount).toFixed(2)}` : 'Free', color: order.shipping_amount ? undefined : '#10b981' },
                { label: 'Tax', value: order.tax_amount ? `$${Number(order.tax_amount).toFixed(2)}` : '$0.00' },
                ...(order.discount_amount ? [{ label: 'Discount', value: `-$${Number(order.discount_amount).toFixed(2)}`, color: '#10b981' }] : []),
              ].map(row => (
                <div key={row.label} className="flex justify-between">
                  <span className="text-slate-500">{row.label}</span>
                  <span className="font-semibold" style={{ color: row.color || '#cbd5e1' }}>{row.value}</span>
                </div>
              ))}
              <div className="divider" />
              <div className="flex justify-between">
                <span className="font-bold text-slate-200">Total</span>
                <span className="font-black text-lg text-slate-100">${Number(order.total_price).toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Payment Info */}
          <div className="glass-card-flat rounded-2xl p-5">
            <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider mb-3">Payment</h2>
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg flex items-center justify-center" style={{ background: 'rgba(99,102,241,0.1)' }}>
                <CreditCard className="h-4 w-4 text-indigo-400" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-200 capitalize">{order.payment_status}</p>
                {order.payment_id && <p className="text-xs text-slate-600 font-mono mt-0.5">{order.payment_id}</p>}
              </div>
              <span className={`ml-auto badge ${order.payment_status === 'paid' ? 'badge-success' : order.payment_status === 'refunded' ? 'badge-primary' : 'badge-danger'}`}>
                {order.payment_status}
              </span>
            </div>
            {order.coupon_code && (
              <div className="flex items-center gap-2 mt-3 pt-3 border-t" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
                <Tag className="h-3.5 w-3.5 text-emerald-400" />
                <span className="text-xs font-mono text-emerald-400">{order.coupon_code}</span>
                <span className="text-xs text-slate-600 ml-auto">Applied</span>
              </div>
            )}
          </div>

          {/* Shipping Address */}
          <div className="glass-card-flat rounded-2xl p-5">
            <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider mb-3">Shipping Address</h2>
            <div className="flex items-start gap-3">
              <div className="h-9 w-9 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(56,189,248,0.1)' }}>
                <MapPin className="h-4 w-4 text-sky-400" />
              </div>
              <p className="text-sm text-slate-400 leading-relaxed">{order.shipping_address}</p>
            </div>
          </div>

          <Link href="/products" className="btn btn-primary btn-sm w-full justify-center">
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
