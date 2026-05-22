'use client';
import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/stores/useAuthStore';
import { useCartStore } from '@/stores/useCartStore';
import { useUIStore } from '@/stores/useUIStore';
import { useNotificationsQuery, useMarkAllNotificationsRead } from '@/hooks/useNotifications';
import {
  ShoppingBag, Heart, User, LogOut, LayoutDashboard, Search,
  Menu, X, Command, Bell, ChevronDown, Package, Tag, Home,
  Settings, CreditCard, CheckCircle, AlertCircle, Info, Zap
} from 'lucide-react';

const NAV_LINKS = [
  { label: 'Shop', href: '/products' },
  { label: 'Orders', href: '/orders' },
  { label: 'Wishlist', href: '/wishlist' },
];

export default function MegaNavbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isAuthenticated, logout } = useAuthStore();
  const { totalQuantity, wishlist } = useCartStore();
  const { openCommandPalette, notificationsOpen, toggleNotifications, closeNotifications } = useUIStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  const { data: notifications = [] } = useNotificationsQuery();
  const { mutate: markAllRead } = useMarkAllNotificationsRead();
  const unreadCount = notifications.filter(n => !n.is_read).length;

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Global Cmd+K shortcut
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        openCommandPalette();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [openCommandPalette]);

  // Close menus on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) setUserMenuOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) closeNotifications();
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [closeNotifications]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/products?search=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
    }
  };

  const triggerLogout = () => {
    logout();
    setUserMenuOpen(false);
    router.push('/login');
  };

  const notifIconMap: Record<string, React.ElementType> = {
    success: CheckCircle, error: AlertCircle, warning: AlertCircle, order: Package, promo: Zap, info: Info
  };
  const notifColorMap: Record<string, string> = {
    success: '#10b981', error: '#f43f5e', warning: '#f59e0b', order: '#818cf8', promo: '#fbbf24', info: '#38bdf8'
  };

  return (
    <>
      {/* Top Promo Banner */}
      <div className="w-full text-center py-2 text-xs font-semibold text-slate-200 relative overflow-hidden"
        style={{ background: 'linear-gradient(90deg, #312e81 0%, #4338ca 40%, #6366f1 60%, #312e81 100%)' }}>
        <span className="animate-marquee inline-block whitespace-nowrap">
          🚀 Free shipping on orders over $75 &nbsp;&nbsp;•&nbsp;&nbsp; ✨ New arrivals every week &nbsp;&nbsp;•&nbsp;&nbsp; 🔥 Up to 40% off select items &nbsp;&nbsp;•&nbsp;&nbsp; 🚀 Free shipping on orders over $75 &nbsp;&nbsp;•&nbsp;&nbsp; ✨ New arrivals every week &nbsp;&nbsp;•&nbsp;&nbsp; 🔥 Up to 40% off select items
        </span>
      </div>

      <nav className={`sticky top-0 z-[200] transition-all duration-300 ${scrolled ? 'shadow-2xl' : ''}`}
        style={{
          background: scrolled ? 'rgba(4,6,15,0.95)' : 'rgba(4,6,15,0.85)',
          backdropFilter: 'blur(24px) saturate(180%)',
          WebkitBackdropFilter: 'blur(24px) saturate(180%)',
          borderBottom: '1px solid rgba(255,255,255,0.07)',
        }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">

            {/* Logo */}
            <Link href="/" className="flex items-center gap-2 flex-shrink-0 group">
              <div className="h-8 w-8 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
                <ShoppingBag className="h-4.5 w-4.5 text-white" />
              </div>
              <span className="text-xl font-extrabold tracking-tight gradient-text">ShopSphere</span>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-1 ml-8">
              {NAV_LINKS.map(link => (
                <Link key={link.href} href={link.href}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${pathname === link.href ? 'text-indigo-400 bg-indigo-500/10' : 'text-slate-400 hover:text-slate-100 hover:bg-white/5'}`}>
                  {link.label}
                </Link>
              ))}
            </div>

            {/* Search Bar */}
            <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-sm mx-6 relative">
              <div className="relative w-full">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                <input type="text" placeholder="Search products..."
                  value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                  className="w-full py-2 pl-9 pr-10 text-sm rounded-xl text-slate-200 placeholder-slate-600 outline-none transition-all"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
                  onFocus={e => { e.target.style.borderColor = '#6366f1'; e.target.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.15)'; }}
                  onBlur={e => { e.target.style.borderColor = 'rgba(255,255,255,0.08)'; e.target.style.boxShadow = 'none'; }} />
                <button type="button" onClick={openCommandPalette}
                  className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1 px-1.5 py-0.5 rounded text-xs text-slate-600 transition-colors hover:text-slate-400"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
                  <Command className="h-2.5 w-2.5" />K
                </button>
              </div>
            </form>

            {/* Right Actions */}
            <div className="flex items-center gap-1">
              {/* Notifications */}
              {isAuthenticated && (
                <div className="relative" ref={notifRef}>
                  <button onClick={toggleNotifications}
                    className="relative p-2 rounded-xl text-slate-400 hover:text-slate-100 hover:bg-white/5 transition-all">
                    <Bell className="h-5 w-5" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 h-4 w-4 rounded-full text-2xs font-bold flex items-center justify-center animate-pulse-glow"
                        style={{ background: '#6366f1', color: 'white', fontSize: '10px' }}>
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </span>
                    )}
                  </button>
                  {notificationsOpen && (
                    <div className="absolute right-0 top-full mt-2 w-80 rounded-2xl shadow-2xl overflow-hidden animate-fade-down z-50"
                      style={{ background: 'rgba(8,12,24,0.98)', border: '1px solid rgba(255,255,255,0.1)' }}>
                      <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
                        <span className="text-sm font-semibold text-slate-100">Notifications</span>
                        {unreadCount > 0 && (
                          <button onClick={() => markAllRead()} className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors">
                            Mark all read
                          </button>
                        )}
                      </div>
                      <div className="overflow-y-auto" style={{ maxHeight: '300px' }}>
                        {notifications.length === 0 ? (
                          <p className="text-center text-sm text-slate-600 py-8">No notifications yet</p>
                        ) : notifications.slice(0, 8).map(n => {
                          const Icon = notifIconMap[n.type] || Info;
                          return (
                            <div key={n.id} className="flex items-start gap-3 px-4 py-3 transition-colors cursor-pointer hover:bg-white/5"
                              style={{ background: n.is_read ? 'transparent' : 'rgba(99,102,241,0.05)' }}>
                              <Icon className="h-4 w-4 mt-0.5 flex-shrink-0" style={{ color: notifColorMap[n.type] || '#64748b' }} />
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-semibold text-slate-200">{n.title}</p>
                                <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{n.message}</p>
                                <p className="text-xs text-slate-700 mt-1">{new Date(n.created_at).toLocaleDateString()}</p>
                              </div>
                              {!n.is_read && <div className="h-2 w-2 rounded-full mt-1 flex-shrink-0" style={{ background: '#6366f1' }} />}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Wishlist */}
              <Link href="/wishlist" className="relative p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all">
                <Heart className="h-5 w-5" />
                {wishlist.length > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 h-4 w-4 rounded-full text-xs font-bold flex items-center justify-center"
                    style={{ background: '#f43f5e', color: 'white', fontSize: '10px' }}>
                    {wishlist.length}
                  </span>
                )}
              </Link>

              {/* Cart */}
              <Link href="/cart" className="relative p-2 rounded-xl text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10 transition-all">
                <ShoppingBag className="h-5 w-5" />
                {totalQuantity > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 h-4 w-4 rounded-full text-xs font-bold flex items-center justify-center"
                    style={{ background: '#6366f1', color: 'white', fontSize: '10px' }}>
                    {totalQuantity > 99 ? '99+' : totalQuantity}
                  </span>
                )}
              </Link>

              {/* Seller Dashboard */}
              {isAuthenticated && user && (user.role === 'seller' || user.role === 'admin') && (
                <Link href="/dashboard"
                  className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-indigo-300 transition-all ml-1"
                  style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)' }}>
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  Dashboard
                </Link>
              )}

              {/* User Menu */}
              {isAuthenticated && user ? (
                <div className="relative ml-1" ref={userMenuRef}>
                  <button onClick={() => setUserMenuOpen(s => !s)}
                    className="flex items-center gap-2 px-2 py-1.5 rounded-xl transition-all hover:bg-white/5">
                    <div className="h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold"
                      style={{ background: 'linear-gradient(135deg, #6366f1, #fbbf24)', color: '#0d1120' }}>
                      {(user.full_name || user.email)[0].toUpperCase()}
                    </div>
                    <span className="hidden lg:inline text-xs font-medium text-slate-300 max-w-[80px] truncate">
                      {user.full_name?.split(' ')[0] || 'Account'}
                    </span>
                    <ChevronDown className={`h-3.5 w-3.5 text-slate-500 transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {userMenuOpen && (
                    <div className="absolute right-0 top-full mt-2 w-52 rounded-2xl shadow-2xl overflow-hidden animate-fade-down z-50"
                      style={{ background: 'rgba(8,12,24,0.98)', border: '1px solid rgba(255,255,255,0.1)' }}>
                      <div className="px-4 py-3 border-b" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
                        <p className="text-sm font-semibold text-slate-100 truncate">{user.full_name || 'My Account'}</p>
                        <p className="text-xs text-slate-600 truncate">{user.email}</p>
                        <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-xs font-semibold capitalize"
                          style={{ background: 'rgba(99,102,241,0.15)', color: '#818cf8', border: '1px solid rgba(99,102,241,0.25)' }}>
                          {user.role}
                        </span>
                      </div>
                      {[
                        { href: '/profile', icon: User, label: 'My Profile' },
                        { href: '/orders', icon: Package, label: 'My Orders' },
                        { href: '/wishlist', icon: Heart, label: 'Wishlist' },
                      ].map(item => (
                        <Link key={item.href} href={item.href} onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-400 hover:text-slate-100 hover:bg-white/5 transition-colors">
                          <item.icon className="h-4 w-4" />{item.label}
                        </Link>
                      ))}
                      <div className="border-t mt-1" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
                        <button onClick={triggerLogout}
                          className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-rose-400 hover:bg-rose-500/10 transition-colors">
                          <LogOut className="h-4 w-4" />Log Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-2 ml-1">
                  <Link href="/login" className="hidden sm:inline-block px-3 py-1.5 text-sm font-medium text-slate-400 hover:text-slate-100 transition-colors">Login</Link>
                  <Link href="/signup" className="btn btn-primary btn-sm btn-shine">Sign Up</Link>
                </div>
              )}

              {/* Mobile Menu Toggle */}
              <button onClick={() => setMobileMenuOpen(s => !s)}
                className="md:hidden ml-1 p-2 rounded-xl text-slate-400 hover:text-slate-100 hover:bg-white/5 transition-all">
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t animate-fade-down" style={{ borderColor: 'rgba(255,255,255,0.07)', background: 'rgba(4,6,15,0.98)' }}>
            <div className="px-4 py-4 space-y-1">
              <form onSubmit={handleSearch} className="relative mb-4">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                <input type="text" placeholder="Search products..." value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full py-2.5 pl-9 pr-4 text-sm rounded-xl text-slate-200 placeholder-slate-600 outline-none"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }} />
              </form>
              {NAV_LINKS.map(link => (
                <Link key={link.href} href={link.href} onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:text-slate-100 hover:bg-white/5 transition-colors">
                  {link.label}
                </Link>
              ))}
              {isAuthenticated ? (
                <>
                  <Link href="/profile" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-slate-400 hover:bg-white/5">
                    <User className="h-4 w-4" /> My Profile
                  </Link>
                  {user && (user.role === 'seller' || user.role === 'admin') && (
                    <Link href="/dashboard" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-indigo-400 hover:bg-indigo-500/10">
                      <LayoutDashboard className="h-4 w-4" /> Dashboard
                    </Link>
                  )}
                  <button onClick={() => { triggerLogout(); setMobileMenuOpen(false); }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-rose-400 hover:bg-rose-500/10 transition-colors">
                    <LogOut className="h-4 w-4" /> Log Out
                  </button>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-3 pt-3 border-t" style={{ borderColor: 'rgba(255,255,255,0.07)' }}>
                  <Link href="/login" onClick={() => setMobileMenuOpen(false)}
                    className="text-center py-2.5 rounded-xl text-sm font-semibold text-slate-300 border transition-colors hover:border-slate-600"
                    style={{ border: '1px solid rgba(255,255,255,0.1)' }}>Login</Link>
                  <Link href="/signup" onClick={() => setMobileMenuOpen(false)} className="btn btn-primary text-center py-2.5 rounded-xl text-sm">Sign Up</Link>
                </div>
              )}
            </div>
          </div>
        )}
      </nav>
    </>
  );
}
