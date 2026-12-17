const FREE_DAILY_LIMIT = Number(process.env.FREE_DAILY_LIMIT) || 5;

// Amounts are in paise (Razorpay's smallest INR unit)
const PLANS = {
  pro: { id: 'pro', name: 'Pro', amount: 50000, currency: 'INR' },           // ₹500
  premium: { id: 'premium', name: 'Premium', amount: 200000, currency: 'INR' }, // ₹2000
};
const PERIOD_DAYS = 30;

module.exports = { FREE_DAILY_LIMIT, PLANS, PERIOD_DAYS };
