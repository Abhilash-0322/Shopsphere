'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/stores/useAuthStore';
import { useProductsQuery } from '@/hooks/useProducts';
import { useToast } from '@/components/ui/Toast';
import { api } from '@/services/api';
import { SellerStats, Order, Product } from '@/types';
import { SkeletonCard } from '@/components/ui/SkeletonCard';
import Breadcrumb from '@/components/ui/Breadcrumb';
import {
  LayoutDashboard, Package, ShoppingBag, DollarSign, TrendingUp, TrendingDown,
  Plus, Edit, Trash2, AlertTriangle, ArrowRight, BarChart2, RefreshCw,
  Users, Star, Eye, Filter, Search
} from 'lucide-react';

// ─── SVG Revenue Chart ──────────────────────────────────────────────────────
function RevenueChart({ data }: { data: number[] }) {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const currentMonth = new Date().getMonth();
  const displayData = data.slice(0, currentMonth + 1);
  const maxVal = Math.max(...displayData, 1);
  const W = 500, H = 150, PAD = 20;
  const w = W - PAD * 2, h = H - PAD * 2;

  const points = displayData.map((val, i) => ({
    x: PAD + (i / Math.max(displayData.length - 1, 1)) * w,
    y: PAD + h - (val / maxVal) * h,
  }));

  const linePath = points.length > 1
    ? `M ${points.map(p => `${p.x},${p.y}`).join(' L ')}`
    : '';

  const areaPath = points.length > 1
    ? `${linePath} L ${points[points.length - 1].x},${PAD + h} L ${points[0].x},${PAD + h} Z`
    : '';

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ minWidth: '300px' }}>
        <defs>
          <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6366f1" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#818cf8" />
            <stop offset="100%" stopColor="#a78bfa" />
          </linearGradient>
        </defs>

        {/* Grid Lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((pct, i) => (
          <g key={i}>
            <line x1={PAD} y1={PAD + h * pct} x2={W - PAD} y2={PAD + h * pct}
              stroke="rgba(255,255,255,0.04)" strokeWidth="1" strokeDasharray="4,4" />
            <text x={PAD - 4} y={PAD + h * pct + 4} textAnchor="end" fontSize="8" fill="#334155">
              ${Math.round(maxVal * (1 - pct))}
            </text>
          </g>
        ))}

        {/* Area fill */}
        {areaPath && <path d={areaPath} fill="url(#revenueGrad)" />}

        {/* Line */}
        {linePath && (
          <path d={linePath} fill="none" stroke="url(#lineGrad)" strokeWidth="2.5"
            strokeLinecap="round" strokeLinejoin="round" />
        )}

        {/* Data Points */}
        {points.map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r="5" fill="#6366f1" stroke="#04060f" strokeWidth="2" />
            <text x={p.x} y={H - 4} textAnchor="middle" fontSize="8" fill="#475569">
              {months[i].slice(0, 3)}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

// ─── KPI Card ───────────────────────────────────────────────────────────────
function KPICard({ label, value, icon: Icon, color, change, prefix = '' }: {
  label: string; value: number | string; icon: React.ElementType;
  color: string; change?: number; prefix?: string;
}) {
  return (
    <div className="glass-card-flat rounded-2xl p-5 space-y-4">
      <div className="flex items-start justify-between">
        <div className="h-11 w-11 rounded-xl flex items-center justify-center" style={{ background: `${color}15` }}>
          <Icon className="h-5 w-5" style={{ color }} />
        </div>
        {change !== undefined && (
          <div className={`flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${change >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}
            style={{ background: change >= 0 ? 'rgba(16,185,129,0.1)' : 'rgba(244,63,94,0.1)' }}>
            {change >= 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
            {Math.abs(change)}%
          </div>
        )}
      </div>
      <div>
        <p className="text-2xl font-black text-slate-100">{prefix}{typeof value === 'number' ? value.toLocaleString() : value}</p>
        <p className="text-xs text-slate-500 mt-0.5">{label}</p>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const user = useAuthStore(s => s.user);
  const isAuthenticated = useAuthStore(s => s.isAuthenticated);
  const toast = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: '', price: '', stock: '', category_id: '', description: '', image_url: ''
  });

  const { data: stats, isLoading: statsLoading } = useQuery<SellerStats>({
    queryKey: ['seller-stats'],
    queryFn: async () => { const res = await api.get('/seller/stats'); return res.data; },
    enabled: isAuthenticated,
    retry: 1,
  });

  const { data: productsData, isLoading: prodLoading, refetch } = useProductsQuery({
    page: 1, size: 50, sort: 'newest'
  });

  const { data: recentOrders } = useQuery<Order[]>({
    queryKey: ['recent-orders-dashboard'],
    queryFn: async () => { const res = await api.get('/orders/?size=5'); return res.data?.items || []; },
    enabled: isAuthenticated,
    retry: 1,
  });

  if (!isAuthenticated || !user || (user.role !== 'seller' && user.role !== 'admin')) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 text-center">
        <div className="h-20 w-20 rounded-2xl flex items-center justify-center" style={{ background: 'rgba(99,102,241,0.1)' }}>
          <LayoutDashboard className="h-10 w-10 text-indigo-400" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-200">Seller Access Required</h2>
          <p className="text-slate-500 text-sm mt-2">This dashboard is available to sellers and admins only.</p>
        </div>
        <Link href="/" className="btn btn-primary btn-lg">Go to Shop</Link>
      </div>
    );
  }

  const monthlyData = stats?.monthly_earnings || Array.from({ length: 12 }, (_, i) => Math.random() * 5000 + 1000);
  const lowStockProducts = productsData?.items.filter((p: Product) => p.stock <= 5) || [];
  const filteredProducts = productsData?.items.filter((p: Product) =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const handleAddProduct = async () => {
    try {
      await api.post('/products/', {
        ...newProduct,
        price: parseFloat(newProduct.price),
        stock: parseInt(newProduct.stock),
        category_id: parseInt(newProduct.category_id),
      });
      toast.success('Product added successfully!', 'Product Created');
      setShowAddProduct(false);
      setNewProduct({ name: '', price: '', stock: '', category_id: '', description: '', image_url: '' });
      refetch();
    } catch (e: any) {
      toast.error(e.response?.data?.detail || 'Failed to add product');
    }
  };

  const handleDeleteProduct = async (id: number, name: string) => {
    if (!confirm(`Delete "${name}"?`)) return;
    try {
      await api.delete(`/products/${id}`);
      toast.success(`"${name}" deleted`, 'Product Removed');
      refetch();
    } catch {
      toast.error('Failed to delete product');
    }
  };

  return (
    <div className="space-y-8">
      <Breadcrumb items={[{ label: 'Seller Dashboard' }]} />

      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
            <LayoutDashboard className="h-6 w-6 text-indigo-400" /> Seller Dashboard
          </h1>
          <p className="text-sm text-slate-500 mt-1">Welcome back, {user.full_name || user.email.split('@')[0]}</p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => setShowAddProduct(true)} className="btn btn-primary btn-sm btn-shine">
            <Plus className="h-4 w-4" /> Add Product
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      {statsLoading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <KPICard label="Total Earnings" value={stats?.earnings?.toFixed(2) || '0.00'} icon={DollarSign} color="#10b981" change={12} prefix="$" />
          <KPICard label="Total Orders" value={stats?.total_orders || 0} icon={ShoppingBag} color="#818cf8" change={8} />
          <KPICard label="Products Listed" value={stats?.total_products || 0} icon={Package} color="#fbbf24" change={-2} />
          <KPICard label="Total Stock" value={stats?.total_stock || 0} icon={BarChart2} color="#38bdf8" />
        </div>
      )}

      {/* Revenue Chart */}
      <div className="glass-card-flat rounded-2xl p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-base font-bold text-slate-100">Revenue Overview</h2>
            <p className="text-xs text-slate-500 mt-0.5">Monthly earnings this year</p>
          </div>
          <span className="badge badge-success">+12% vs last year</span>
        </div>
        <RevenueChart data={monthlyData} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Low Stock Alerts */}
        {lowStockProducts.length > 0 && (
          <div className="glass-card-flat rounded-2xl p-5 space-y-4" style={{ border: '1px solid rgba(245,158,11,0.2)' }}>
            <h2 className="text-sm font-bold text-amber-400 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" /> Low Stock Alerts ({lowStockProducts.length})
            </h2>
            <div className="space-y-2">
              {lowStockProducts.slice(0, 5).map((p: Product) => (
                <div key={p.id} className="flex items-center gap-3 p-3 rounded-xl" style={{ background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.12)' }}>
                  <div className="h-9 w-9 rounded-lg overflow-hidden flex-shrink-0" style={{ background: '#0d1120' }}>
                    {p.image_url ? <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" />
                      : <div className="w-full h-full flex items-center justify-center"><Package className="h-4 w-4 text-slate-800" /></div>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-slate-200 line-clamp-1">{p.name}</p>
                    <p className="text-xs text-amber-400">{p.stock} left</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recent Orders */}
        <div className={`glass-card-flat rounded-2xl p-5 space-y-4 ${lowStockProducts.length > 0 ? 'lg:col-span-2' : 'lg:col-span-3'}`}>
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-100">Recent Orders</h2>
            <Link href="/orders" className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors">View All</Link>
          </div>
          {!recentOrders || recentOrders.length === 0 ? (
            <p className="text-sm text-slate-600 text-center py-6">No recent orders</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="table-enterprise">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Amount</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map(order => (
                    <tr key={order.id}>
                      <td className="font-mono text-xs text-indigo-400">#{order.id.toString().padStart(5, '0')}</td>
                      <td className="text-xs">{new Date(order.created_at).toLocaleDateString()}</td>
                      <td><span className="badge badge-primary capitalize">{order.status}</span></td>
                      <td className="font-bold text-slate-100">${Number(order.total_price).toFixed(2)}</td>
                      <td>
                        <Link href={`/orders/${order.id}`} className="text-xs text-indigo-400 hover:underline">View</Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Products Table */}
      <div className="glass-card-flat rounded-2xl p-6 space-y-5">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <h2 className="text-base font-bold text-slate-100">My Products ({productsData?.total || 0})</h2>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-600" />
              <input type="text" placeholder="Search products..." value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="input pl-8 text-xs" style={{ width: '200px' }} />
            </div>
            <button onClick={() => setShowAddProduct(true)} className="btn btn-primary btn-sm">
              <Plus className="h-3.5 w-3.5" /> Add
            </button>
          </div>
        </div>

        {prodLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-12 text-slate-600">
            <Package className="h-10 w-10 mx-auto mb-3 text-slate-800" />
            <p className="text-sm">No products found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table-enterprise">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((p: Product) => (
                  <tr key={p.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-lg overflow-hidden flex-shrink-0" style={{ background: '#0d1120' }}>
                          {p.image_url ? <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" />
                            : <div className="w-full h-full flex items-center justify-center"><Package className="h-4 w-4 text-slate-800" /></div>}
                        </div>
                        <span className="text-sm font-semibold text-slate-200 line-clamp-1 max-w-[160px]">{p.name}</span>
                      </div>
                    </td>
                    <td><span className="badge badge-primary">{p.category?.name}</span></td>
                    <td className="font-bold text-slate-100">${Number(p.price).toFixed(2)}</td>
                    <td>
                      <span className={`font-mono text-sm font-bold ${p.stock === 0 ? 'text-rose-400' : p.stock <= 5 ? 'text-amber-400' : 'text-emerald-400'}`}>
                        {p.stock}
                      </span>
                    </td>
                    <td>
                      {p.stock === 0 ? <span className="badge badge-danger">Out of Stock</span>
                        : p.stock <= 5 ? <span className="badge badge-accent">Low Stock</span>
                        : <span className="badge badge-success">In Stock</span>}
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <Link href={`/product/${p.slug}`}
                          className="h-7 w-7 rounded-lg flex items-center justify-center transition-all hover:bg-indigo-500/10"
                          style={{ border: '1px solid rgba(255,255,255,0.08)', color: '#64748b' }}>
                          <Eye className="h-3.5 w-3.5" />
                        </Link>
                        <button onClick={() => handleDeleteProduct(p.id, p.name)}
                          className="h-7 w-7 rounded-lg flex items-center justify-center transition-all hover:bg-rose-500/10"
                          style={{ border: '1px solid rgba(255,255,255,0.08)', color: '#64748b' }}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Product Modal */}
      {showAddProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}>
          <div className="w-full max-w-lg rounded-2xl p-6 space-y-5 animate-scale-in"
            style={{ background: 'rgba(8,12,24,0.98)', border: '1px solid rgba(255,255,255,0.1)' }}>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-100">Add New Product</h2>
              <button onClick={() => setShowAddProduct(false)} className="text-slate-500 hover:text-slate-200 transition-colors">✕</button>
            </div>
            <div className="space-y-3">
              {[
                { key: 'name', label: 'Product Name', placeholder: 'Premium Wireless Headphones' },
                { key: 'description', label: 'Description', placeholder: 'Brief product description...' },
                { key: 'image_url', label: 'Image URL', placeholder: 'https://example.com/image.jpg' },
              ].map(f => (
                <div key={f.key}>
                  <label className="label">{f.label}</label>
                  <input type="text" placeholder={f.placeholder}
                    value={(newProduct as any)[f.key]}
                    onChange={e => setNewProduct(p => ({ ...p, [f.key]: e.target.value }))}
                    className="input" />
                </div>
              ))}
              <div className="grid grid-cols-3 gap-3">
                {[
                  { key: 'price', label: 'Price ($)', placeholder: '29.99' },
                  { key: 'stock', label: 'Stock', placeholder: '100' },
                  { key: 'category_id', label: 'Category ID', placeholder: '1' },
                ].map(f => (
                  <div key={f.key}>
                    <label className="label">{f.label}</label>
                    <input type="number" placeholder={f.placeholder}
                      value={(newProduct as any)[f.key]}
                      onChange={e => setNewProduct(p => ({ ...p, [f.key]: e.target.value }))}
                      className="input" />
                  </div>
                ))}
              </div>
            </div>
            <div className="flex justify-end gap-3">
              <button onClick={() => setShowAddProduct(false)} className="btn btn-secondary btn-md">Cancel</button>
              <button onClick={handleAddProduct} className="btn btn-primary btn-md btn-shine">
                <Plus className="h-4 w-4" /> Add Product
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
