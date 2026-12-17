const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const { signup, login, getMe, updateProfile, changePassword } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { validateSignup, validateLogin, validateProfile, validatePasswordChange } = require('../middleware/validate');

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, max: 20, standardHeaders: true, legacyHeaders: false,
  message: { error: 'Too many attempts. Try again in 15 minutes.' },
});

router.post('/signup', authLimiter, validateSignup, signup);
router.post('/login', authLimiter, validateLogin, login);
router.get('/me', protect, getMe);
router.patch('/update-profile', protect, validateProfile, updateProfile);
router.patch('/change-password', protect, validatePasswordChange, changePassword);

module.exports = router;
