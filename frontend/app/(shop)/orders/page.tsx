'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { useOrdersQuery } from '@/hooks/useOrders';
import { useAuthStore } from '@/stores/useAuthStore';
import { Order, OrderStatus } from '@/types';
import { SkeletonRow } from '@/components/ui/SkeletonCard';
import Breadcrumb from '@/components/ui/Breadcrumb';
import {
  Package, Clock, RefreshCw, Truck, CheckCircle, XCircle,
  ChevronRight, ShoppingBag, Filter, ArrowRight
} from 'lucide-react';
import { useRouter } from 'next/navigation';

const statusConfig: Record<OrderStatus | 'all', { label: string; color: string; bg: string; icon: React.ElementType }> = {
  all:        { label: 'All Orders',  color: '#64748b', bg: 'rgba(100,116,139,0.1)', icon: Package },
  pending:    { label: 'Pending',     color: '#818cf8', bg: 'rgba(129,140,248,0.1)', icon: Clock },
  processing: { label: 'Processing',  color: '#a78bfa', bg: 'rgba(167,139,250,0.1)', icon: RefreshCw },
  shipped:    { label: 'Shipped',     color: '#38bdf8', bg: 'rgba(56,189,248,0.1)',  icon: Truck },
  delivered:  { label: 'Delivered',   color: '#10b981', bg: 'rgba(16,185,129,0.1)', icon: CheckCircle },
  cancelled:  { label: 'Cancelled',   color: '#f43f5e', bg: 'rgba(244,63,94,0.1)',  icon: XCircle },
};

function OrderCard({ order }: { order: Order }) {
  const cfg = statusConfig[order.status];
  const Icon = cfg.icon;

  return (
    <Link href={`/orders/${order.id}`}
      className="block p-5 rounded-2xl transition-all group cursor-pointer"
      style={{ background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.06)' }}
      onMouseEnter={e => (e.currentTarget.style.borderColor = 'rgba(99,102,241,0.3)')}
      onMouseLeave={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)')}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-4 flex-1 min-w-0">
          {/* Status Icon */}
          <div className="h-11 w-11 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: cfg.bg }}>
            <Icon className="h-5 w-5" style={{ color: cfg.color }} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 flex-wrap">
              <h3 className="text-sm font-bold text-slate-200 group-hover:text-white">
                Order #{order.id.toString().padStart(5, '0')}
              </h3>
              <span className="badge" style={{ background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.color}30` }}>
                {cfg.label}
              </span>
              {order.payment_status === 'paid' && (
                <span className="badge badge-success">Paid</span>
              )}
              {order.payment_status === 'unpaid' && (
                <span className="badge badge-danger">Unpaid</span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {new Date(order.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
            <p className="text-xs text-slate-600 mt-1 line-clamp-1">
              {order.items?.length || 0} item(s) • Shipping: {order.shipping_address?.split(',')[0] || 'N/A'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 flex-shrink-0">
          <div className="text-right">
            <p className="text-lg font-black text-slate-100">${Number(order.total_price).toFixed(2)}</p>
            {order.discount_amount ? (
              <p className="text-xs text-emerald-400">-${Number(order.discount_amount).toFixed(2)} saved</p>
            ) : null}
          </div>
          <ChevronRight className="h-5 w-5 text-slate-700 group-hover:text-indigo-400 transition-colors" />
        </div>
      </div>

      {/* Product thumbnails */}
      {order.items && order.items.length > 0 && (
        <div className="flex items-center gap-2 mt-4 pt-4 border-t" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
          <div className="flex items-center gap-1.5">
            {order.items.slice(0, 4).map((item, i) => (
              <div key={item.id} className="h-10 w-10 rounded-lg overflow-hidden flex-shrink-0"
                style={{ background: '#0d1120', border: '1px solid rgba(255,255,255,0.06)' }}>
                {item.product?.image_url ? (
                  <img src={item.product.image_url} alt={item.product.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Package className="h-4 w-4 text-slate-800" />
                  </div>
                )}
              </div>
            ))}
            {order.items.length > 4 && (
              <div className="h-10 w-10 rounded-lg flex items-center justify-center text-xs font-bold text-slate-400"
                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
                +{order.items.length - 4}
              </div>
            )}
          </div>
          {order.estimated_delivery && order.status !== 'delivered' && order.status !== 'cancelled' && (
            <p className="text-xs text-slate-500 ml-auto">
              Est. delivery: <span className="text-emerald-400">{new Date(order.estimated_delivery).toLocaleDateString()}</span>
            </p>
          )}
        </div>
      )}
    </Link>
  );
}

export default function OrdersPage() {
  const router = useRouter();
  const isAuthenticated = useAuthStore(s => s.isAuthenticated);
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all');
  const { data, isLoading, isError } = useOrdersQuery();

  if (!isAuthenticated) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-6 text-center">
        <div className="h-20 w-20 rounded-2xl flex items-center justify-center" style={{ background: 'rgba(99,102,241,0.1)' }}>
          <Package className="h-10 w-10 text-indigo-400" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-200">Sign in to view orders</h2>
          <p className="text-slate-500 text-sm mt-2">Track your orders, manage returns, and more.</p>
        </div>
        <div className="flex gap-3">
          <Link href="/login" className="btn btn-primary btn-lg">Sign In</Link>
          <Link href="/signup" className="btn btn-secondary btn-lg">Create Account</Link>
        </div>
      </div>
    );
  }

  const filteredOrders = (data?.items || []).filter(o => statusFilter === 'all' || o.status === statusFilter);

  return (
    <div className="space-y-6">
      <Breadcrumb items={[{ label: 'My Orders' }]} />

      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">My Orders</h1>
          <p className="text-sm text-slate-500 mt-1">{data?.total || 0} total orders</p>
        </div>
        <Link href="/products" className="btn btn-primary btn-sm">
          <ShoppingBag className="h-4 w-4" /> Continue Shopping
        </Link>
      </div>

      {/* Status Filters */}
      <div className="flex gap-2 overflow-x-auto pb-2 scroll-x">
        {(Object.entries(statusConfig) as [OrderStatus | 'all', typeof statusConfig['all']][]).map(([key, cfg]) => (
          <button key={key} onClick={() => setStatusFilter(key)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all flex-shrink-0"
            style={{
              background: statusFilter === key ? cfg.bg : 'rgba(255,255,255,0.04)',
              color: statusFilter === key ? cfg.color : '#64748b',
              border: `1px solid ${statusFilter === key ? `${cfg.color}40` : 'rgba(255,255,255,0.08)'}`,
            }}>
            <cfg.icon className="h-3.5 w-3.5" />
            {cfg.label}
          </button>
        ))}
      </div>

      {/* Orders List */}
      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => <SkeletonRow key={i} />)}
        </div>
      ) : isError ? (
        <div className="text-center py-12 rounded-2xl" style={{ background: 'rgba(244,63,94,0.05)', border: '1px solid rgba(244,63,94,0.2)' }}>
          <p className="text-rose-400 text-sm">Failed to load orders. Please try again.</p>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="text-center py-20 glass-card-flat rounded-2xl space-y-4">
          <Package className="h-14 w-14 text-slate-700 mx-auto" />
          <h3 className="text-lg font-bold text-slate-400">
            {statusFilter === 'all' ? 'No orders yet' : `No ${statusFilter} orders`}
          </h3>
          <p className="text-sm text-slate-600">
            {statusFilter === 'all' ? 'Place your first order and it will appear here.' : 'No orders with this status found.'}
          </p>
          {statusFilter === 'all' && (
            <Link href="/products" className="btn btn-primary btn-sm mx-auto mt-2">
              Start Shopping <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredOrders.map(order => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      )}
    </div>
  );
}
