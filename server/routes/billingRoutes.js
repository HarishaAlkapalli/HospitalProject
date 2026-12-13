const express = require('express');
const router  = express.Router();
const { protect, authorise } = require('../middleware/auth');

router.get('/',     protect, (_req, res) => res.json({ success: true, message: 'Billing routes – Phase 5' }));
router.post('/',    protect, authorise('admin','receptionist'), (_req, res) => res.json({ success: true, message: 'Create invoice – Phase 5' }));
router.get('/:id', protect, (_req, res) => res.json({ success: true, message: 'Get invoice – Phase 5' }));
router.post('/razorpay/order',   protect, (_req, res) => res.json({ success: true, message: 'Create Razorpay order – Phase 5' }));
router.post('/razorpay/verify',  protect, (_req, res) => res.json({ success: true, message: 'Verify Razorpay payment – Phase 5' }));
router.post('/razorpay/refund',  protect, authorise('admin'), (_req, res) => res.json({ success: true, message: 'Razorpay refund – Phase 5' }));

module.exports = router;
