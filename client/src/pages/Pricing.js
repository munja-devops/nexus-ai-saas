import React, { useState } from 'react';
import toast from 'react-hot-toast';
import PricingCards from '../components/PricingCards';
import usePlans from '../hooks/usePlans';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage, subscriptionAPI } from '../utils/api';
import useMeta from '../hooks/useMeta';

const loadRazorpay = () => new Promise((resolve) => {
  if (window.Razorpay) return resolve(true);
  const s = document.createElement('script');
  s.src = 'https://checkout.razorpay.com/v1/checkout.js';
  s.onload = () => resolve(true);
  s.onerror = () => resolve(false);
  document.body.appendChild(s);
});

export default function Pricing() {
  useMeta('Plans & Billing', 'Upgrade your NexusAI plan.', { noindex: true });
  const plans = usePlans();
  const { user, setUser } = useAuth();
  const [busy, setBusy] = useState('');

  const upgrade = async (plan) => {
    if (plan.id === 'free') return toast('You can switch back to Free when your paid period ends.');
    setBusy(plan.id);
    try {
      if (!(await loadRazorpay())) throw new Error('Could not load the payment window. Check your connection.');
      const { data: order } = await subscriptionAPI.createOrder(plan.id);
      const rzp = new window.Razorpay({
        key: order.keyId, amount: order.amount, currency: order.currency, order_id: order.orderId,
        name: 'NexusAI', description: `${plan.name} plan, 30 days`,
        prefill: { name: user.name, email: user.email },
        theme: { color: '#c6f432' },
        handler: async (resp) => {
          try {
            const { data } = await subscriptionAPI.verifyPayment({ orderId: resp.razorpay_order_id, paymentId: resp.razorpay_payment_id, signature: resp.razorpay_signature });
            setUser(data.user);
            toast.success(data.message);
          } catch (err) { toast.error(getErrorMessage(err)); }
          finally { setBusy(''); }
        },
        modal: { ondismiss: () => setBusy('') },
      });
      rzp.on('payment.failed', (r) => { toast.error(r.error?.description || 'Payment failed.'); setBusy(''); });
      rzp.open();
    } catch (err) {
      toast.error(err.response ? getErrorMessage(err) : err.message);
      setBusy('');
    }
  };

  const end = user.subscription?.currentPeriodEnd;
  return (
    <div>
      <h1 className="text-3xl font-bold">Plans & billing</h1>
      <p className="mb-8 mt-1 text-muted">
        You're on <strong className="capitalize text-fg">{user.plan}</strong>.
        {user.plan !== 'free' && end && <> Access runs until {new Date(end).toLocaleDateString('en-IN', { dateStyle: 'long' })}.</>}
      </p>
      <PricingCards plans={plans} current={user.plan} onSelect={upgrade} busyId={busy} />
      <p className="mt-6 text-xs text-muted">Each payment buys 30 days of access. It does not renew automatically. Payments are processed by Razorpay.</p>
    </div>
  );
}
