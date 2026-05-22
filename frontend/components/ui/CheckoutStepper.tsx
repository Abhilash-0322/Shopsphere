'use client';
import React from 'react';
import { CheckCircle, Check } from 'lucide-react';

interface Step {
  id: number;
  label: string;
  description?: string;
}

interface CheckoutStepperProps {
  steps: Step[];
  currentStep: number;
}

export default function CheckoutStepper({ steps, currentStep }: CheckoutStepperProps) {
  return (
    <div className="relative flex items-center justify-between w-full">
      {/* Connecting lines */}
      <div className="absolute top-5 left-0 right-0 h-0.5" style={{ background: 'rgba(255,255,255,0.06)' }} />
      <div
        className="absolute top-5 left-0 h-0.5 transition-all duration-700"
        style={{
          background: 'linear-gradient(to right, #6366f1, #a78bfa)',
          width: `${((currentStep - 1) / (steps.length - 1)) * 100}%`,
        }}
      />

      {steps.map((step) => {
        const isDone = step.id < currentStep;
        const isCurrent = step.id === currentStep;

        return (
          <div key={step.id} className="flex flex-col items-center z-10 flex-1">
            <div
              className="h-10 w-10 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-500"
              style={{
                background: isDone
                  ? 'linear-gradient(135deg, #6366f1, #a78bfa)'
                  : isCurrent
                  ? 'rgba(99,102,241,0.15)'
                  : 'rgba(255,255,255,0.04)',
                border: `2px solid ${
                  isDone ? '#6366f1' : isCurrent ? '#6366f1' : 'rgba(255,255,255,0.1)'
                }`,
                boxShadow: isCurrent ? '0 0 20px rgba(99,102,241,0.35)' : 'none',
                color: isDone ? 'white' : isCurrent ? '#818cf8' : '#334155',
              }}
            >
              {isDone ? <Check className="h-4 w-4" /> : step.id}
            </div>
            <div className="mt-2 text-center hidden sm:block">
              <p className={`text-xs font-semibold ${isCurrent ? 'text-slate-100' : isDone ? 'text-indigo-400' : 'text-slate-600'}`}>
                {step.label}
              </p>
              {step.description && (
                <p className="text-xs text-slate-600 mt-0.5 hidden lg:block">{step.description}</p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
