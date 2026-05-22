'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCartStore } from '@/stores/useCartStore';
import { useAuthStore } from '@/stores/useAuthStore';
import { useToast } from '@/components/ui/Toast';
import { api } from '@/services/api';
import CheckoutStepper from '@/components/ui/CheckoutStepper';
import Breadcrumb from '@/components/ui/Breadcrumb';
import {
  MapPin, CreditCard, ClipboardList, CheckCircle,
  ArrowLeft, ArrowRight, Package, Lock, Sparkles
} from 'lucide-react';

const STEPS = [
  { id: 1, label: 'Shipping', description: 'Delivery address' },
  { id: 2, label: 'Payment', description: 'Payment details' },
  { id: 3, label: 'Review', description: 'Confirm order' },
  { id: 4, label: 'Done', description: 'Order placed!' },
];

interface ShippingForm {
  fullName: string; email: string; phone: string;
  street: string; city: string; state: string; zip: string; country: string;
}

interface PaymentForm {
  cardNumber: string; expiry: string; cvv: string; nameOnCard: string;
}

export default function CheckoutPage() {
  const router = useRouter();
  const isAuthenticated = useAuthStore(s => s.isAuthenticated);
  const user = useAuthStore(s => s.user);
  const { items, subtotal, totalQuantity, clearCart } = useCartStore();
  const toast = useToast();

  const [step, setStep] = useState(1);
  const [orderId, setOrderId] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const shipping = subtotal >= 75 ? 0 : 9.99;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;

  const [shippingForm, setShippingForm] = useState<ShippingForm>({
    fullName: user?.full_name || '', email: user?.email || '',
    phone: '', street: '', city: '', state: '', zip: '', country: 'United States',
  });
  const [paymentForm, setPaymentForm] = useState<PaymentForm>({
    cardNumber: '', expiry: '', cvv: '', nameOnCard: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateShipping = () => {
    const e: Record<string, string> = {};
    if (!shippingForm.fullName) e.fullName = 'Full name is required';
    if (!shippingForm.email) e.email = 'Email is required';
    if (!shippingForm.street) e.street = 'Street address is required';
    if (!shippingForm.city) e.city = 'City is required';
    if (!shippingForm.state) e.state = 'State is required';
    if (!shippingForm.zip) e.zip = 'ZIP code is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const validatePayment = () => {
    const e: Record<string, string> = {};
    if (!paymentForm.cardNumber || paymentForm.cardNumber.replace(/\s/g, '').length < 16) e.cardNumber = 'Valid card number required';
    if (!paymentForm.expiry) e.expiry = 'Expiry required';
    if (!paymentForm.cvv || paymentForm.cvv.length < 3) e.cvv = 'CVV required';
    if (!paymentForm.nameOnCard) e.nameOnCard = 'Name on card required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleShippingNext = () => {
    if (validateShipping()) setStep(2);
  };

  const handlePaymentNext = () => {
    if (validatePayment()) setStep(3);
  };

  const handlePlaceOrder = async () => {
    if (!isAuthenticated) { router.push('/login'); return; }
    setIsSubmitting(true);
    try {
      const address = `${shippingForm.street}, ${shippingForm.city}, ${shippingForm.state} ${shippingForm.zip}, ${shippingForm.country}`;
      const res = await api.post('/orders/', { shipping_address: address });
      setOrderId(res.data.id);
      await clearCart(isAuthenticated);
      setStep(4);
      toast.success('Your order has been placed successfully!', 'Order Confirmed 🎉');
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Failed to place order. Please try again.', 'Order Failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatCard = (val: string) => val.replace(/\s/g, '').replace(/(\d{4})/g, '$1 ').trim().slice(0, 19);

  if (items.length === 0 && step !== 4) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-center space-y-5">
        <Package className="h-14 w-14 text-slate-700" />
        <h2 className="text-xl font-bold text-slate-400">Your cart is empty</h2>
        <Link href="/products" className="btn btn-primary btn-sm">Browse Products</Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <Breadcrumb items={[{ label: 'Cart', href: '/cart' }, { label: 'Checkout' }]} />

      {step < 4 && (
        <div>
          <h1 className="text-2xl font-bold text-slate-100 mb-6">Checkout</h1>
          <CheckoutStepper steps={STEPS} currentStep={step} />
        </div>
      )}

      <div className={`grid gap-8 ${step === 4 ? '' : 'lg:grid-cols-3'}`}>
        <div className={step === 4 ? 'col-span-full' : 'lg:col-span-2'}>

          {/* Step 1: Shipping */}
          {step === 1 && (
            <div className="glass-card-flat rounded-2xl p-6 space-y-5 animate-fade-up">
              <div className="flex items-center gap-3 mb-2">
                <div className="h-10 w-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(99,102,241,0.1)' }}>
                  <MapPin className="h-5 w-5 text-indigo-400" />
                </div>
                <h2 className="text-lg font-bold text-slate-100">Shipping Address</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { key: 'fullName', label: 'Full Name', placeholder: 'John Doe', col: 1 },
                  { key: 'email', label: 'Email Address', placeholder: 'john@example.com', col: 1 },
                  { key: 'phone', label: 'Phone Number', placeholder: '+1 (555) 000-0000', col: 2 },
                  { key: 'street', label: 'Street Address', placeholder: '123 Main St, Apt 4B', col: 2 },
                  { key: 'city', label: 'City', placeholder: 'New York', col: 1 },
                  { key: 'state', label: 'State', placeholder: 'NY', col: 1 },
                  { key: 'zip', label: 'ZIP Code', placeholder: '10001', col: 1 },
                  { key: 'country', label: 'Country', placeholder: 'United States', col: 1 },
                ].map(field => (
                  <div key={field.key} className={field.col === 2 ? 'sm:col-span-2' : ''}>
                    <label className="label">{field.label}</label>
                    <input
                      type="text"
                      placeholder={field.placeholder}
                      value={(shippingForm as any)[field.key]}
                      onChange={e => setShippingForm(f => ({ ...f, [field.key]: e.target.value }))}
                      className={`input ${errors[field.key] ? 'input-error' : ''}`}
                    />
                    {errors[field.key] && <p className="error-text">{errors[field.key]}</p>}
                  </div>
                ))}
              </div>

              <div className="flex justify-between pt-4">
                <Link href="/cart" className="btn btn-secondary btn-md">
                  <ArrowLeft className="h-4 w-4" /> Back to Cart
                </Link>
                <button onClick={handleShippingNext} className="btn btn-primary btn-md btn-shine">
                  Continue to Payment <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Payment */}
          {step === 2 && (
            <div className="glass-card-flat rounded-2xl p-6 space-y-5 animate-fade-up">
              <div className="flex items-center gap-3 mb-2">
                <div className="h-10 w-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(16,185,129,0.1)' }}>
                  <CreditCard className="h-5 w-5 text-emerald-400" />
                </div>
                <h2 className="text-lg font-bold text-slate-100">Payment Details</h2>
                <span className="ml-auto flex items-center gap-1 text-xs text-slate-500">
                  <Lock className="h-3 w-3" /> SSL Secured
                </span>
              </div>

              {/* Card Preview */}
              <div className="relative h-40 rounded-2xl overflow-hidden p-5 flex flex-col justify-between"
                style={{ background: 'linear-gradient(135deg, #312e81, #6366f1, #8b5cf6)' }}>
                <div className="flex items-center justify-between">
                  <div className="flex flex-col gap-0.5">
                    <div className="h-6 w-9 rounded-sm" style={{ background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.2)' }} />
                  </div>
                  <span className="text-white font-bold text-sm">VISA</span>
                </div>
                <div>
                  <p className="font-mono text-white text-sm tracking-widest">
                    {paymentForm.cardNumber || '•••• •••• •••• ••••'}
                  </p>
                  <div className="flex justify-between mt-2">
                    <span className="text-xs text-indigo-200">{paymentForm.nameOnCard || 'CARDHOLDER NAME'}</span>
                    <span className="text-xs text-indigo-200">{paymentForm.expiry || 'MM/YY'}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="label">Card Number</label>
                  <input type="text" placeholder="1234 5678 9012 3456"
                    value={paymentForm.cardNumber}
                    onChange={e => setPaymentForm(f => ({ ...f, cardNumber: formatCard(e.target.value) }))}
                    className={`input font-mono ${errors.cardNumber ? 'input-error' : ''}`} maxLength={19} />
                  {errors.cardNumber && <p className="error-text">{errors.cardNumber}</p>}
                </div>
                <div className="sm:col-span-2">
                  <label className="label">Name on Card</label>
                  <input type="text" placeholder="John M. Doe"
                    value={paymentForm.nameOnCard}
                    onChange={e => setPaymentForm(f => ({ ...f, nameOnCard: e.target.value.toUpperCase() }))}
                    className={`input ${errors.nameOnCard ? 'input-error' : ''}`} />
                  {errors.nameOnCard && <p className="error-text">{errors.nameOnCard}</p>}
                </div>
                <div>
                  <label className="label">Expiry Date</label>
                  <input type="text" placeholder="MM/YY"
                    value={paymentForm.expiry}
                    onChange={e => setPaymentForm(f => ({ ...f, expiry: e.target.value }))}
                    className={`input ${errors.expiry ? 'input-error' : ''}`} maxLength={5} />
                  {errors.expiry && <p className="error-text">{errors.expiry}</p>}
                </div>
                <div>
                  <label className="label">CVV</label>
                  <input type="password" placeholder="•••"
                    value={paymentForm.cvv}
                    onChange={e => setPaymentForm(f => ({ ...f, cvv: e.target.value }))}
                    className={`input ${errors.cvv ? 'input-error' : ''}`} maxLength={4} />
                  {errors.cvv && <p className="error-text">{errors.cvv}</p>}
                </div>
              </div>

              <div className="flex justify-between pt-4">
                <button onClick={() => setStep(1)} className="btn btn-secondary btn-md">
                  <ArrowLeft className="h-4 w-4" /> Back
                </button>
                <button onClick={handlePaymentNext} className="btn btn-primary btn-md btn-shine">
                  Review Order <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Review */}
          {step === 3 && (
            <div className="glass-card-flat rounded-2xl p-6 space-y-5 animate-fade-up">
              <div className="flex items-center gap-3 mb-2">
                <div className="h-10 w-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(245,158,11,0.1)' }}>
                  <ClipboardList className="h-5 w-5 text-amber-400" />
                </div>
                <h2 className="text-lg font-bold text-slate-100">Review Your Order</h2>
              </div>

              {/* Shipping Summary */}
              <div className="p-4 rounded-xl space-y-1" style={{ background: 'rgba(99,102,241,0.06)', border: '1px solid rgba(99,102,241,0.15)' }}>
                <p className="text-xs font-semibold uppercase tracking-wider text-indigo-400 mb-2">Shipping To</p>
                <p className="text-sm font-semibold text-slate-200">{shippingForm.fullName}</p>
                <p className="text-sm text-slate-400">{shippingForm.street}</p>
                <p className="text-sm text-slate-400">{shippingForm.city}, {shippingForm.state} {shippingForm.zip}</p>
                <p className="text-sm text-slate-400">{shippingForm.country}</p>
              </div>

              {/* Items */}
              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Items ({items.length})</p>
                {items.map(item => (
                  <div key={item.id} className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-lg overflow-hidden flex-shrink-0" style={{ background: '#0d1120' }}>
                      {item.product.image_url ? (
                        <img src={item.product.image_url} alt={item.product.name} className="w-full h-full object-cover" />
                      ) : <div className="w-full h-full flex items-center justify-center"><Package className="h-4 w-4 text-slate-800" /></div>}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-200 line-clamp-1">{item.product.name}</p>
                      <p className="text-xs text-slate-500">Qty: {item.quantity}</p>
                    </div>
                    <p className="text-sm font-bold text-slate-100 flex-shrink-0">
                      ${(Number(item.product.price) * item.quantity).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="flex justify-between pt-4">
                <button onClick={() => setStep(2)} className="btn btn-secondary btn-md">
                  <ArrowLeft className="h-4 w-4" /> Back
                </button>
                <button onClick={handlePlaceOrder} disabled={isSubmitting}
                  className="btn btn-primary btn-lg btn-shine">
                  {isSubmitting ? (
                    <><div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Placing Order...</>
                  ) : (
                    <><Lock className="h-4 w-4" /> Place Order</>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Step 4: Success */}
          {step === 4 && (
            <div className="text-center py-16 animate-scale-in space-y-8">
              <div className="relative inline-flex">
                <div className="h-28 w-28 rounded-full flex items-center justify-center animate-pulse-glow"
                  style={{ background: 'rgba(16,185,129,0.15)', border: '2px solid rgba(16,185,129,0.4)' }}>
                  <CheckCircle className="h-14 w-14 text-emerald-400" />
                </div>
                <div className="absolute -top-2 -right-2 animate-bounce-subtle">
                  <Sparkles className="h-6 w-6 text-amber-400" />
                </div>
              </div>

              <div className="space-y-3">
                <h2 className="text-display-md gradient-text">Order Confirmed!</h2>
                <p className="text-slate-400 text-sm max-w-md mx-auto">
                  Thank you for your purchase. Your order #{orderId?.toString().padStart(5, '0')} has been placed successfully.
                </p>
                {orderId && (
                  <p className="text-xs font-mono text-indigo-400">
                    Order ID: #{orderId.toString().padStart(5, '0')}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-center gap-4 flex-wrap">
                {orderId && (
                  <Link href={`/orders/${orderId}`} className="btn btn-primary btn-lg btn-shine">
                    Track Order <ArrowRight className="h-4 w-4" />
                  </Link>
                )}
                <Link href="/products" className="btn btn-secondary btn-lg">
                  Continue Shopping
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Order Summary Sidebar */}
        {step < 4 && (
          <div className="space-y-4">
            <div className="glass-card-flat rounded-2xl p-5 space-y-4 sticky top-24">
              <h3 className="text-sm font-bold text-slate-200">Order Total</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-slate-500"><span>Subtotal</span><span className="text-slate-300">${subtotal.toFixed(2)}</span></div>
                <div className="flex justify-between text-slate-500"><span>Shipping</span><span className={shipping === 0 ? 'text-emerald-400 font-semibold' : 'text-slate-300'}>{shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}</span></div>
                <div className="flex justify-between text-slate-500"><span>Tax (8%)</span><span className="text-slate-300">${tax.toFixed(2)}</span></div>
                <div className="divider" />
                <div className="flex justify-between font-bold text-slate-100">
                  <span>Total</span>
                  <span className="text-xl">${total.toFixed(2)}</span>
                </div>
              </div>
              <div className="text-xs text-slate-600 text-center pt-2 border-t" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
                <Lock className="h-3 w-3 inline mr-1" />Secured by SSL encryption
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
