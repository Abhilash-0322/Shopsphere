'use client';
import React from 'react';
import Link from 'next/link';
import { ChevronRight, Home } from 'lucide-react';

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
}

export default function Breadcrumb({ items }: BreadcrumbProps) {
  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500 flex-wrap">
      <Link href="/" className="flex items-center gap-1 hover:text-slate-300 transition-colors">
        <Home className="h-3.5 w-3.5" />
        <span className="sr-only">Home</span>
      </Link>
      {items.map((item, i) => (
        <React.Fragment key={i}>
          <ChevronRight className="h-3 w-3 text-slate-700 flex-shrink-0" />
          {item.href && i < items.length - 1 ? (
            <Link
              href={item.href}
              className="hover:text-slate-300 transition-colors truncate max-w-[120px]"
            >
              {item.label}
            </Link>
          ) : (
            <span className="text-slate-300 truncate max-w-[160px] font-medium">
              {item.label}
            </span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
}
