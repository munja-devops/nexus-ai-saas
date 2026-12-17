const jwt = require('jsonwebtoken');
const User = require('../models/User');

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

exports.signup = async (req, res, next) => {
  try {
    const { name, email, password } = req.body; // role and plan can never be set from the client
    if (await User.exists({ email })) return res.status(409).json({ error: 'Email already in use.' });
    const user = await User.create({ name, email, password });
    res.status(201).json({ token: signToken(user._id), user: user.toSafeObject() });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ error: 'Email already in use.' });
    if (err.name === 'ValidationError') return res.status(400).json({ error: Object.values(err.errors).map((e) => e.message).join('. ') });
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');
    // One message for unknown email and wrong password: no account enumeration
    if (!user || !(await user.comparePassword(password))) return res.status(401).json({ error: 'Invalid email or password.' });
    if (!user.isActive) return res.status(403).json({ error: 'Account deactivated. Contact support.' });
    await user.syncPlan();
    res.json({ token: signToken(user._id), user: user.toSafeObject() });
  } catch (err) { next(err); }
};

exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    await user.syncPlan();
    user.resetDailyCreditsIfNeeded();
    if (user.isModified()) await user.save();
    res.json({ user: user.toSafeObject() });
  } catch (err) { next(err); }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(req.user._id, { name: req.body.name }, { new: true, runValidators: true });
    res.json({ user: user.toSafeObject() });
  } catch (err) { next(err); }
};

exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');
    if (!(await user.comparePassword(currentPassword))) return res.status(401).json({ error: 'Current password is incorrect.' });
    user.password = newPassword; // hashed by the pre-save hook
    await user.save();
    res.json({ message: 'Password changed successfully.' });
  } catch (err) { next(err); }
};
