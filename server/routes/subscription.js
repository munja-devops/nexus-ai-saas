const express = require('express');
const crypto = require('crypto');
const Razorpay = require('razorpay');
const router = express.Router();
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const { PLANS, PERIOD_DAYS, FREE_DAILY_LIMIT } = require('../config/plans');

let rzp;
const getRazorpay = () => {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) return null;
  rzp = rzp || new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });
  return rzp;
};

router.get('/plans', (req, res) => {
  res.json({
    plans: [
      { id: 'free', name: 'Free', price: 0, features: [`${FREE_DAILY_LIMIT} AI requests per day`, 'All 3 AI tools', 'Community support'] },
      { id: 'pro', name: 'Pro', price: PLANS.pro.amount / 100, features: ['Unlimited requests', 'All 3 AI tools', 'Priority support', 'Request history'] },
      { id: 'premium', name: 'Premium', price: PLANS.premium.amount / 100, features: ['Everything in Pro', 'Highest priority queue', 'Early access to new tools', 'Dedicated support'] },
    ],
  });
});

// The amount always comes from the server, never from the client
router.post('/create-order', protect, async (req, res, next) => {
  try {
    const razorpay = getRazorpay();
    if (!razorpay) return res.status(503).json({ error: 'Payments are not configured yet.' });
    const plan = PLANS[req.body?.planId];
    if (!plan) return res.status(400).json({ error: 'Invalid plan.' });

    const order = await razorpay.orders.create({
      amount: plan.amount, currency: plan.currency,
      receipt: `r_${String(req.user._id).slice(-8)}_${Date.now()}`,
      notes: { userId: String(req.user._id), plan: plan.id },
    });
    res.json({ orderId: order.id, amount: order.amount, currency: order.currency, keyId: process.env.RAZORPAY_KEY_ID });
  } catch (err) { next(err); }
});

router.post('/verify-payment', protect, async (req, res, next) => {
  try {
    const razorpay = getRazorpay();
    if (!razorpay) return res.status(503).json({ error: 'Payments are not configured yet.' });
    const { orderId, paymentId, signature } = req.body || {};
    if (![orderId, paymentId, signature].every((v) => typeof v === 'string' && v)) return res.status(400).json({ error: 'Missing payment details.' });

    const expected = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET).update(`${orderId}|${paymentId}`).digest('hex');
    const a = Buffer.from(expected); const b = Buffer.from(signature);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return res.status(400).json({ error: 'Payment verification failed.' });

    // Trust Razorpay's record of the order, not the client: which user and plan was it created for?
    const order = await razorpay.orders.fetch(orderId);
    const plan = PLANS[order.notes?.plan];
    if (!plan || order.notes?.userId !== String(req.user._id) || order.amount !== plan.amount) {
      return res.status(400).json({ error: 'Order does not match this account.' });
    }
    if (await User.exists({ 'subscription.paymentId': paymentId })) return res.status(409).json({ error: 'This payment was already applied.' });

    const user = await User.setPlan(req.user._id, plan.id, {
      'subscription.status': 'active',
      'subscription.paymentId': paymentId,
      'subscription.currentPeriodEnd': new Date(Date.now() + PERIOD_DAYS * 86400000),
    });
    res.json({ message: `You're now on ${plan.name}.`, user: user.toSafeObject() });
  } catch (err) { next(err); }
});

module.exports = router;
