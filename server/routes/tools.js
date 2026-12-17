const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const { resumeBuilder, contentGenerator, codeAssistant, getUsageStats } = require('../controllers/toolsController');
const { protect } = require('../middleware/auth');

// Per-user burst limit so "unlimited" paid users can't silently run up your OpenAI bill
const aiLimiter = rateLimit({
  windowMs: 60 * 1000, max: 10,
  keyGenerator: (req) => String(req.user?._id || req.ip),
  message: { error: 'Slow down a little: max 10 AI requests per minute.' },
});

router.use(protect);
router.post('/resume-builder', aiLimiter, resumeBuilder);
router.post('/content-generator', aiLimiter, contentGenerator);
router.post('/code-assistant', aiLimiter, codeAssistant);
router.get('/usage-stats', getUsageStats);

module.exports = router;
