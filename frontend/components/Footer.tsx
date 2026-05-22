'use client';
import React from 'react';
import Link from 'next/link';
import { ShoppingBag, Mail, Shield, CreditCard, Truck, Code2, AtSign, Globe, Briefcase } from 'lucide-react';

const footerLinks = {
  Shop: [
    { label: 'All Products', href: '/products' },
    { label: 'New Arrivals', href: '/products?sort=newest' },
    { label: 'Best Sellers', href: '/products?sort=popular' },
    { label: 'Deals & Offers', href: '/products?sort=price_asc' },
  ],
  Account: [
    { label: 'My Profile', href: '/profile' },
    { label: 'Orders', href: '/orders' },
    { label: 'Wishlist', href: '/wishlist' },
    { label: 'Cart', href: '/cart' },
  ],
  Sellers: [
    { label: 'Seller Dashboard', href: '/dashboard' },
    { label: 'List a Product', href: '/dashboard' },
    { label: 'Analytics', href: '/dashboard' },
  ],
  Company: [
    { label: 'About Us', href: '#' },
    { label: 'Blog', href: '#' },
    { label: 'Careers', href: '#' },
    { label: 'Contact', href: '#' },
  ],
};

const socialLinks = [
  { icon: Code2, href: '#', label: 'GitHub' },
  { icon: AtSign, href: '#', label: 'Twitter' },
  { icon: Globe, href: '#', label: 'Instagram' },
  { icon: Briefcase, href: '#', label: 'LinkedIn' },
];

const trustBadges = [
  { icon: Shield, label: 'Secure Payments', desc: 'SSL Encrypted' },
  { icon: Truck, label: 'Fast Delivery', desc: 'Free over $75' },
  { icon: CreditCard, label: 'Easy Returns', desc: '30-day policy' },
];

export default function Footer() {
  return (
    <footer className="mt-auto border-t" style={{ borderColor: 'rgba(255,255,255,0.06)', background: 'rgba(4,6,15,0.95)' }}>
      {/* Trust Badges */}
      <div className="border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {trustBadges.map(badge => (
              <div key={badge.label} className="flex items-center gap-3 px-4 py-3 rounded-xl transition-colors"
                style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
                <div className="h-9 w-9 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: 'rgba(99,102,241,0.1)' }}>
                  <badge.icon className="h-4 w-4 text-indigo-400" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-200">{badge.label}</p>
                  <p className="text-xs text-slate-600">{badge.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-6 gap-8">
          {/* Brand Column */}
          <div className="col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-4 group">
              <div className="h-9 w-9 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
                <ShoppingBag className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-extrabold tracking-tight gradient-text">ShopSphere</span>
            </Link>
            <p className="text-sm text-slate-500 leading-relaxed mb-6 max-w-xs">
              Enterprise-grade e-commerce platform built with modern architecture, real-time sync, and premium UX.
            </p>
            {/* Newsletter */}
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Stay Updated</p>
              <div className="flex gap-2">
                <input type="email" placeholder="your@email.com"
                  className="flex-1 text-sm py-2 px-3 rounded-lg outline-none text-slate-200 placeholder-slate-700"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }} />
                <button className="btn btn-primary btn-sm flex-shrink-0">
                  <Mail className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Link Columns */}
          {Object.entries(footerLinks).map(([section, links]) => (
            <div key={section}>
              <p className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-4">{section}</p>
              <ul className="space-y-2.5">
                {links.map(link => (
                  <li key={link.label}>
                    <Link href={link.href}
                      className="text-sm text-slate-500 hover:text-slate-200 transition-colors">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-600 order-2 sm:order-1">
            © {new Date().getFullYear()} ShopSphere Inc. All rights reserved.
          </p>
          <div className="flex items-center gap-2 order-1 sm:order-2">
            {socialLinks.map(s => (
              <a key={s.label} href={s.href} aria-label={s.label} target="_blank" rel="noopener noreferrer"
                className="h-8 w-8 rounded-lg flex items-center justify-center text-slate-600 hover:text-slate-300 hover:bg-white/5 transition-all">
                <s.icon className="h-4 w-4" />
              </a>
            ))}
          </div>
          <div className="flex items-center gap-3 order-3">
            {['Privacy', 'Terms', 'Cookies'].map(item => (
              <a key={item} href="#" className="text-xs text-slate-700 hover:text-slate-400 transition-colors">{item}</a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
