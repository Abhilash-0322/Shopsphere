'use client';
import React from 'react';
import { CheckCircle, Clock, Package, Truck, XCircle, RefreshCw } from 'lucide-react';
import { OrderStatus } from '@/types';

interface TimelineStep {
  status: OrderStatus;
  label: string;
  description: string;
  icon: React.ElementType;
  color: string;
}

const steps: TimelineStep[] = [
  { status: 'pending', label: 'Order Placed', description: 'Your order has been received', icon: Clock, color: '#818cf8' },
  { status: 'processing', label: 'Processing', description: 'Preparing your items', icon: RefreshCw, color: '#a78bfa' },
  { status: 'shipped', label: 'Shipped', description: 'Your order is on the way', icon: Truck, color: '#38bdf8' },
  { status: 'delivered', label: 'Delivered', description: 'Package delivered successfully', icon: CheckCircle, color: '#10b981' },
];

const statusOrder: Record<OrderStatus, number> = {
  pending: 0,
  processing: 1,
  shipped: 2,
  delivered: 3,
  cancelled: -1,
};

interface OrderTimelineProps {
  currentStatus: OrderStatus;
  createdAt: string;
  estimatedDelivery?: string | null;
  trackingNumber?: string | null;
}

export default function OrderTimeline({ currentStatus, createdAt, estimatedDelivery, trackingNumber }: OrderTimelineProps) {
  if (currentStatus === 'cancelled') {
    return (
      <div className="flex items-center gap-3 p-4 rounded-xl" style={{ background: 'rgba(244,63,94,0.08)', border: '1px solid rgba(244,63,94,0.2)' }}>
        <XCircle className="h-6 w-6 text-rose-400 flex-shrink-0" />
        <div>
          <p className="font-semibold text-rose-400">Order Cancelled</p>
          <p className="text-xs text-slate-500 mt-0.5">This order has been cancelled and will not be processed.</p>
        </div>
      </div>
    );
  }

  const currentStep = statusOrder[currentStatus];

  return (
    <div className="space-y-4">
      {trackingNumber && (
        <div className="flex items-center gap-2 p-3 rounded-xl" style={{ background: 'rgba(56,189,248,0.08)', border: '1px solid rgba(56,189,248,0.2)' }}>
          <Package className="h-4 w-4 text-sky-400" />
          <span className="text-xs text-slate-400">Tracking: </span>
          <span className="text-xs font-mono font-semibold text-sky-400">{trackingNumber}</span>
        </div>
      )}

      <div className="relative">
        {/* Connecting line */}
        <div
          className="absolute left-5 top-6 bottom-6 w-0.5"
          style={{ background: 'rgba(255,255,255,0.06)' }}
        />

        {/* Progress line */}
        <div
          className="absolute left-5 top-6 w-0.5 transition-all duration-700"
          style={{
            background: 'linear-gradient(to bottom, #818cf8, #10b981)',
            height: `${(currentStep / (steps.length - 1)) * 100}%`,
          }}
        />

        <div className="space-y-6">
          {steps.map((step, i) => {
            const Icon = step.icon;
            const isCompleted = i <= currentStep;
            const isCurrent = i === currentStep;

            return (
              <div key={step.status} className="flex items-start gap-4 relative">
                {/* Node */}
                <div
                  className="h-10 w-10 rounded-full flex-shrink-0 flex items-center justify-center transition-all duration-500 z-10"
                  style={{
                    background: isCompleted ? `${step.color}20` : 'rgba(255,255,255,0.04)',
                    border: `2px solid ${isCompleted ? step.color : 'rgba(255,255,255,0.1)'}`,
                    boxShadow: isCurrent ? `0 0 16px ${step.color}50` : 'none',
                  }}
                >
                  <Icon
                    className="h-4 w-4"
                    style={{ color: isCompleted ? step.color : '#334155' }}
                  />
                </div>

                {/* Content */}
                <div className="flex-1 pb-2">
                  <div className="flex items-center justify-between">
                    <p className={`text-sm font-semibold ${isCompleted ? 'text-slate-100' : 'text-slate-600'}`}>
                      {step.label}
                    </p>
                    {isCurrent && (
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ background: `${step.color}20`, color: step.color }}>
                        Current
                      </span>
                    )}
                  </div>
                  <p className={`text-xs mt-0.5 ${isCompleted ? 'text-slate-500' : 'text-slate-700'}`}>
                    {step.description}
                  </p>
                  {i === 0 && (
                    <p className="text-xs text-slate-600 mt-1 font-mono">
                      {new Date(createdAt).toLocaleString()}
                    </p>
                  )}
                  {i === steps.length - 1 && estimatedDelivery && currentStatus !== 'delivered' && (
                    <p className="text-xs text-emerald-400 mt-1">
                      Est. {new Date(estimatedDelivery).toLocaleDateString()}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
