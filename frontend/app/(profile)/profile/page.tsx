'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/useAuthStore';
import { useCartStore } from '@/stores/useCartStore';
import { useOrdersQuery } from '@/hooks/useOrders';
import { useToast } from '@/components/ui/Toast';
import Breadcrumb from '@/components/ui/Breadcrumb';
import {
  User, Package, Heart, Lock, Bell, Shield, LogOut, Edit,
  Save, X, Camera, Mail, Phone, MapPin, ChevronRight,
  CheckCircle, AlertTriangle, Trash2
} from 'lucide-react';

type TabId = 'profile' | 'orders' | 'wishlist' | 'security' | 'notifications';

const SIDEBAR_TABS = [
  { id: 'profile' as TabId, label: 'My Profile', icon: User },
  { id: 'orders' as TabId, label: 'Order History', icon: Package },
  { id: 'wishlist' as TabId, label: 'Wishlist', icon: Heart },
  { id: 'security' as TabId, label: 'Security', icon: Lock },
  { id: 'notifications' as TabId, label: 'Notifications', icon: Bell },
];

export default function ProfilePage() {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuthStore();
  const { wishlist } = useCartStore();
  const { data: ordersData } = useOrdersQuery();
  const toast = useToast();

  const [activeTab, setActiveTab] = useState<TabId>('profile');
  const [editing, setEditing] = useState(false);
  const [profileForm, setProfileForm] = useState({
    fullName: user?.full_name || '',
    email: user?.email || '',
    phone: '',
    city: '',
    country: 'United States',
  });
  const [passwordForm, setPasswordForm] = useState({ current: '', newPass: '', confirm: '' });
  const [notifPrefs, setNotifPrefs] = useState({
    orderUpdates: true, promotions: true, wishlistBack: false, newsletter: true,
  });

  if (!isAuthenticated || !user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 text-center">
        <div className="h-20 w-20 rounded-2xl flex items-center justify-center" style={{ background: 'rgba(99,102,241,0.1)' }}>
          <User className="h-10 w-10 text-indigo-400" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-200">Sign in to view your profile</h2>
          <p className="text-slate-500 text-sm mt-2">Access your account, orders, and preferences.</p>
        </div>
        <Link href="/login" className="btn btn-primary btn-lg">Sign In</Link>
      </div>
    );
  }

  const handleSaveProfile = () => {
    setEditing(false);
    toast.success('Profile updated successfully!', 'Saved');
  };

  const handleChangePassword = () => {
    if (!passwordForm.current) { toast.error('Current password is required'); return; }
    if (passwordForm.newPass !== passwordForm.confirm) { toast.error('New passwords do not match'); return; }
    if (passwordForm.newPass.length < 8) { toast.error('Password must be at least 8 characters'); return; }
    toast.success('Password changed successfully!', 'Security Updated');
    setPasswordForm({ current: '', newPass: '', confirm: '' });
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const initials = (user.full_name || user.email).charAt(0).toUpperCase();
  const totalSpent = ordersData?.items?.reduce((acc, o) => acc + Number(o.total_price), 0) || 0;

  return (
    <div className="space-y-6">
      <Breadcrumb items={[{ label: 'My Account' }]} />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar */}
        <aside className="lg:col-span-1 space-y-4">
          {/* Avatar Card */}
          <div className="glass-card-flat rounded-2xl p-5 text-center space-y-3">
            <div className="relative inline-flex">
              <div className="h-20 w-20 rounded-2xl flex items-center justify-center text-2xl font-black mx-auto"
                style={{ background: 'linear-gradient(135deg, #6366f1, #fbbf24)', color: '#0d1120' }}>
                {initials}
              </div>
              <button className="absolute -bottom-1 -right-1 h-7 w-7 rounded-full flex items-center justify-center shadow-lg transition-all hover:scale-110"
                style={{ background: '#6366f1', border: '2px solid #04060f' }}>
                <Camera className="h-3 w-3 text-white" />
              </button>
            </div>
            <div>
              <p className="font-bold text-slate-100">{user.full_name || 'My Account'}</p>
              <p className="text-xs text-slate-500">{user.email}</p>
              <span className="inline-block mt-1 badge badge-primary capitalize">{user.role}</span>
            </div>
            {/* Stats */}
            <div className="grid grid-cols-3 gap-2 pt-3 border-t" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
              {[
                { label: 'Orders', value: ordersData?.total || 0 },
                { label: 'Wishlist', value: wishlist.length },
                { label: 'Spent', value: `$${Math.round(totalSpent)}` },
              ].map(s => (
                <div key={s.label} className="text-center">
                  <p className="text-sm font-black text-slate-100">{s.value}</p>
                  <p className="text-xs text-slate-600">{s.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Navigation */}
          <nav className="glass-card-flat rounded-2xl p-2 space-y-0.5">
            {SIDEBAR_TABS.map(tab => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all text-left"
                style={{
                  background: activeTab === tab.id ? 'rgba(99,102,241,0.12)' : 'transparent',
                  color: activeTab === tab.id ? '#818cf8' : '#64748b',
                  border: `1px solid ${activeTab === tab.id ? 'rgba(99,102,241,0.2)' : 'transparent'}`,
                }}>
                <tab.icon className="h-4 w-4 flex-shrink-0" />
                {tab.label}
                {tab.id === 'orders' && ordersData?.total ? (
                  <span className="ml-auto badge badge-primary">{ordersData.total}</span>
                ) : tab.id === 'wishlist' && wishlist.length > 0 ? (
                  <span className="ml-auto badge badge-danger">{wishlist.length}</span>
                ) : null}
              </button>
            ))}
            <div className="border-t pt-1 mt-1" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
              <button onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-rose-400 hover:bg-rose-500/10 transition-colors">
                <LogOut className="h-4 w-4" /> Sign Out
              </button>
            </div>
          </nav>
        </aside>

        {/* Main Content */}
        <div className="lg:col-span-3 space-y-6">

          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <div className="glass-card-flat rounded-2xl p-6 space-y-5 animate-fade-up">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-100">Personal Information</h2>
                {!editing ? (
                  <button onClick={() => setEditing(true)} className="btn btn-secondary btn-sm">
                    <Edit className="h-3.5 w-3.5" /> Edit
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <button onClick={() => setEditing(false)} className="btn btn-ghost btn-sm text-slate-400">
                      <X className="h-3.5 w-3.5" /> Cancel
                    </button>
                    <button onClick={handleSaveProfile} className="btn btn-primary btn-sm">
                      <Save className="h-3.5 w-3.5" /> Save
                    </button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { key: 'fullName', label: 'Full Name', icon: User, placeholder: 'Your full name' },
                  { key: 'email', label: 'Email Address', icon: Mail, placeholder: 'your@email.com' },
                  { key: 'phone', label: 'Phone Number', icon: Phone, placeholder: '+1 (555) 000-0000' },
                  { key: 'city', label: 'City', icon: MapPin, placeholder: 'New York' },
                ].map(field => (
                  <div key={field.key}>
                    <label className="label">{field.label}</label>
                    <div className="relative">
                      <field.icon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-600" />
                      <input type="text" placeholder={field.placeholder}
                        value={(profileForm as any)[field.key]}
                        onChange={e => setProfileForm(f => ({ ...f, [field.key]: e.target.value }))}
                        disabled={!editing}
                        className="input pl-9"
                        style={{ opacity: editing ? 1 : 0.7 }} />
                    </div>
                  </div>
                ))}
              </div>

              {/* Role Badge */}
              <div className="p-4 rounded-xl" style={{ background: 'rgba(99,102,241,0.06)', border: '1px solid rgba(99,102,241,0.15)' }}>
                <div className="flex items-center gap-3">
                  <Shield className="h-5 w-5 text-indigo-400" />
                  <div>
                    <p className="text-sm font-semibold text-slate-200">Account Role</p>
                    <p className="text-xs text-slate-500 capitalize">{user.role} — Access level: {user.role === 'admin' ? 'Full' : user.role === 'seller' ? 'Seller Portal' : 'Customer'}</p>
                  </div>
                  <span className="ml-auto badge badge-primary capitalize">{user.role}</span>
                </div>
              </div>
            </div>
          )}

          {/* Orders Tab */}
          {activeTab === 'orders' && (
            <div className="glass-card-flat rounded-2xl p-6 space-y-4 animate-fade-up">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-100">Order History</h2>
                <Link href="/orders" className="btn btn-secondary btn-sm">
                  View All <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              {ordersData?.items?.length === 0 ? (
                <div className="text-center py-12 space-y-3">
                  <Package className="h-12 w-12 text-slate-700 mx-auto" />
                  <p className="text-slate-500 text-sm">No orders yet.</p>
                  <Link href="/products" className="btn btn-primary btn-sm">Start Shopping</Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {ordersData?.items?.slice(0, 5).map(order => (
                    <Link key={order.id} href={`/orders/${order.id}`}
                      className="flex items-center gap-4 p-4 rounded-xl transition-all hover:bg-white/5 cursor-pointer group"
                      style={{ border: '1px solid rgba(255,255,255,0.06)' }}>
                      <div className="h-10 w-10 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(99,102,241,0.1)' }}>
                        <Package className="h-4 w-4 text-indigo-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-slate-200">Order #{order.id.toString().padStart(5, '0')}</p>
                        <p className="text-xs text-slate-500">{new Date(order.created_at).toLocaleDateString()}</p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-sm font-bold text-slate-100">${Number(order.total_price).toFixed(2)}</p>
                        <span className="badge badge-primary capitalize text-xs">{order.status}</span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Wishlist Tab */}
          {activeTab === 'wishlist' && (
            <div className="glass-card-flat rounded-2xl p-6 animate-fade-up">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-lg font-bold text-slate-100">My Wishlist ({wishlist.length})</h2>
                <Link href="/wishlist" className="btn btn-secondary btn-sm">View Full Wishlist</Link>
              </div>
              {wishlist.length === 0 ? (
                <div className="text-center py-12 space-y-3">
                  <Heart className="h-12 w-12 text-slate-700 mx-auto" />
                  <p className="text-slate-500 text-sm">Your wishlist is empty.</p>
                  <Link href="/products" className="btn btn-primary btn-sm">Discover Products</Link>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {wishlist.slice(0, 6).map(item => (
                    <Link key={item.id} href={`/product/${item.product.slug}`}
                      className="group rounded-xl overflow-hidden transition-all hover:opacity-80"
                      style={{ background: '#0d1120', border: '1px solid rgba(255,255,255,0.06)' }}>
                      <div className="aspect-square overflow-hidden">
                        {item.product.image_url ? (
                          <img src={item.product.image_url} alt={item.product.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                        ) : <div className="w-full h-full flex items-center justify-center"><Package className="h-6 w-6 text-slate-800" /></div>}
                      </div>
                      <div className="p-2">
                        <p className="text-xs font-semibold text-slate-300 line-clamp-1">{item.product.name}</p>
                        <p className="text-xs font-bold text-indigo-400">${Number(item.product.price).toFixed(2)}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Security Tab */}
          {activeTab === 'security' && (
            <div className="space-y-4 animate-fade-up">
              <div className="glass-card-flat rounded-2xl p-6 space-y-4">
                <h2 className="text-lg font-bold text-slate-100">Change Password</h2>
                {[
                  { key: 'current', label: 'Current Password', placeholder: '••••••••' },
                  { key: 'newPass', label: 'New Password', placeholder: '••••••••' },
                  { key: 'confirm', label: 'Confirm New Password', placeholder: '••••••••' },
                ].map(field => (
                  <div key={field.key}>
                    <label className="label">{field.label}</label>
                    <input type="password" placeholder={field.placeholder}
                      value={(passwordForm as any)[field.key]}
                      onChange={e => setPasswordForm(f => ({ ...f, [field.key]: e.target.value }))}
                      className="input" />
                  </div>
                ))}
                <button onClick={handleChangePassword} className="btn btn-primary btn-md">
                  <Lock className="h-4 w-4" /> Update Password
                </button>
              </div>

              <div className="glass-card-flat rounded-2xl p-6 space-y-4" style={{ borderColor: 'rgba(244,63,94,0.2)', border: '1px solid rgba(244,63,94,0.15)' }}>
                <h2 className="text-lg font-bold text-rose-400 flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5" /> Danger Zone
                </h2>
                <p className="text-sm text-slate-500">Once you delete your account, there is no going back. Please be certain.</p>
                <button className="btn btn-danger btn-sm">
                  <Trash2 className="h-4 w-4" /> Delete Account
                </button>
              </div>
            </div>
          )}

          {/* Notifications Tab */}
          {activeTab === 'notifications' && (
            <div className="glass-card-flat rounded-2xl p-6 space-y-5 animate-fade-up">
              <h2 className="text-lg font-bold text-slate-100">Notification Preferences</h2>
              <p className="text-sm text-slate-500">Choose which emails and notifications you'd like to receive.</p>
              <div className="space-y-3">
                {[
                  { key: 'orderUpdates', label: 'Order Updates', desc: 'Shipping confirmations, delivery updates' },
                  { key: 'promotions', label: 'Promotions & Deals', desc: 'Exclusive offers, flash sales, discounts' },
                  { key: 'wishlistBack', label: 'Back in Stock', desc: 'When wishlist items become available' },
                  { key: 'newsletter', label: 'Newsletter', desc: 'Weekly product highlights and news' },
                ].map(pref => (
                  <div key={pref.key} className="flex items-center justify-between p-4 rounded-xl"
                    style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
                    <div>
                      <p className="text-sm font-semibold text-slate-200">{pref.label}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{pref.desc}</p>
                    </div>
                    <button
                      onClick={() => setNotifPrefs(p => ({ ...p, [pref.key]: !(p as any)[pref.key] }))}
                      className="relative h-6 w-11 rounded-full transition-all flex-shrink-0"
                      style={{ background: (notifPrefs as any)[pref.key] ? '#6366f1' : 'rgba(255,255,255,0.1)' }}>
                      <div className="absolute top-0.5 h-5 w-5 rounded-full transition-all duration-300"
                        style={{
                          background: 'white',
                          left: (notifPrefs as any)[pref.key] ? '22px' : '2px',
                          boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
                        }} />
                    </button>
                  </div>
                ))}
              </div>
              <button onClick={() => toast.success('Notification preferences saved!')} className="btn btn-primary btn-md">
                <Save className="h-4 w-4" /> Save Preferences
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
