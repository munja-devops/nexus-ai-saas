const User = require('../models/User');
const Usage = require('../models/Usage');

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

exports.getAllUsers = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);
    const query = {};
    if (['free', 'pro', 'premium'].includes(req.query.plan)) query.plan = req.query.plan;
    if (typeof req.query.search === 'string' && req.query.search.trim()) {
      const rx = new RegExp(escapeRegex(req.query.search.trim().slice(0, 60)), 'i');
      query.$or = [{ name: rx }, { email: rx }];
    }
    const [users, total] = await Promise.all([
      User.find(query).select('-password').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
      User.countDocuments(query),
    ]);
    res.json({ users, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (err) { next(err); }
};

exports.getDashboardStats = async (req, res, next) => {
  try {
    const startOfDay = new Date(); startOfDay.setUTCHours(0, 0, 0, 0);
    const [byPlan, totalUsage, todayUsage, toolStats, recentSignups, errorsToday] = await Promise.all([
      User.aggregate([{ $group: { _id: '$plan', count: { $sum: 1 } } }]),
      Usage.countDocuments({ status: 'success' }),
      Usage.countDocuments({ status: 'success', createdAt: { $gte: startOfDay } }),
      Usage.aggregate([{ $match: { status: 'success' } }, { $group: { _id: '$tool', count: { $sum: 1 }, tokens: { $sum: '$tokensUsed' } } }]),
      User.find().select('name email plan createdAt').sort({ createdAt: -1 }).limit(5),
      Usage.countDocuments({ status: 'error', createdAt: { $gte: startOfDay } }),
    ]);
    const plans = { free: 0, pro: 0, premium: 0 };
    byPlan.forEach((p) => { plans[p._id] = p.count; });
    res.json({ stats: { totalUsers: plans.free + plans.pro + plans.premium, ...plans, totalUsage, todayUsage, errorsToday }, toolStats, recentSignups });
  } catch (err) { next(err); }
};

exports.updateUserPlan = async (req, res, next) => {
  try {
    const { plan } = req.body || {};
    if (!['free', 'pro', 'premium'].includes(plan)) return res.status(400).json({ error: 'Invalid plan.' });
    const extra = plan === 'free' ? {} : { 'subscription.status': 'active', 'subscription.currentPeriodEnd': null };
    const user = await User.setPlan(req.params.id, plan, extra);
    if (!user) return res.status(404).json({ error: 'User not found.' });
    res.json({ user: user.toSafeObject() });
  } catch (err) { next(err); }
};

exports.toggleUserActive = async (req, res, next) => {
  try {
    if (req.params.id === String(req.user._id)) return res.status(400).json({ error: "You can't deactivate your own account." });
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found.' });
    user.isActive = !user.isActive;
    await user.save();
    res.json({ isActive: user.isActive });
  } catch (err) { next(err); }
};
