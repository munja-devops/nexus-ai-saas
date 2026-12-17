const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { FREE_DAILY_LIMIT } = require('../config/plans');

const startOfTodayUTC = () => {
  const d = new Date();
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
};

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true, minlength: [2, 'Name must be at least 2 characters'], maxlength: [50, 'Name cannot exceed 50 characters'] },
    email: { type: String, required: [true, 'Email is required'], unique: true, lowercase: true, trim: true, match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'] },
    password: { type: String, required: [true, 'Password is required'], minlength: [8, 'Password must be at least 8 characters'], select: false },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    plan: { type: String, enum: ['free', 'pro', 'premium'], default: 'free' },
    credits: {
      daily: { type: Number, default: FREE_DAILY_LIMIT }, // remaining free requests today (free plan only)
      total: { type: Number, default: 0 },                // lifetime requests
    },
    lastResetDate: { type: Date, default: Date.now },
    subscription: {
      paymentId: String,
      status: { type: String, enum: ['active', 'inactive'], default: 'inactive' },
      currentPeriodEnd: Date,
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

// In-memory reset, used for display. The atomic version lives in reserveCredit.
userSchema.methods.resetDailyCreditsIfNeeded = function () {
  if (this.plan === 'free' && this.lastResetDate < startOfTodayUTC()) {
    this.credits.daily = FREE_DAILY_LIMIT;
    this.lastResetDate = new Date();
  }
};

// Downgrade when a paid period has lapsed. Admin-granted plans have no period end and never expire.
userSchema.methods.syncPlan = async function () {
  const end = this.subscription?.currentPeriodEnd;
  if (this.plan !== 'free' && end && end < new Date()) {
    this.plan = 'free';
    this.subscription.status = 'inactive';
    this.credits.daily = FREE_DAILY_LIMIT;
    this.lastResetDate = new Date();
    await this.save();
  }
  return this;
};

userSchema.methods.toSafeObject = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

/**
 * Atomically reserve one credit; returns the updated user, or null if the free limit is hit.
 * Atomic, so two parallel requests can never both spend the last credit.
 */
userSchema.statics.reserveCredit = async function (userId) {
  const user = await this.findById(userId);
  if (!user) return null;
  await user.syncPlan();

  if (user.plan !== 'free') {
    return this.findByIdAndUpdate(userId, { $inc: { 'credits.total': 1 } }, { new: true });
  }
  // Reset once per UTC day (only one concurrent request can win this update)
  await this.updateOne(
    { _id: userId, lastResetDate: { $lt: startOfTodayUTC() } },
    { $set: { 'credits.daily': FREE_DAILY_LIMIT, lastResetDate: new Date() } }
  );
  return this.findOneAndUpdate(
    { _id: userId, plan: 'free', 'credits.daily': { $gt: 0 } },
    { $inc: { 'credits.daily': -1, 'credits.total': 1 } },
    { new: true }
  );
};

// Give the credit back when the AI call fails
userSchema.statics.refundCredit = function (user) {
  const inc = user.plan === 'free' ? { 'credits.daily': 1, 'credits.total': -1 } : { 'credits.total': -1 };
  return this.updateOne({ _id: user._id }, { $inc: inc });
};

userSchema.statics.setPlan = function (userId, plan, extra = {}) {
  const update = { plan, ...extra };
  if (plan === 'free') {
    update['credits.daily'] = FREE_DAILY_LIMIT;
    update.lastResetDate = new Date();
    update['subscription.status'] = 'inactive';
  }
  return this.findByIdAndUpdate(userId, update, { new: true });
};

module.exports = mongoose.model('User', userSchema);
