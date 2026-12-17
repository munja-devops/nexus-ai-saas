const express = require('express');
const router = express.Router();
const { getAllUsers, getDashboardStats, updateUserPlan, toggleUserActive } = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect, adminOnly);
router.get('/users', getAllUsers);
router.get('/stats', getDashboardStats);
router.patch('/users/:id/plan', updateUserPlan);
router.patch('/users/:id/toggle-active', toggleUserActive);

module.exports = router;
