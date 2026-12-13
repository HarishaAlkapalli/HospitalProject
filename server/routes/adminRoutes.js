const express = require('express');
const router  = express.Router();
const { protect, authorise } = require('../middleware/auth');

router.get('/dashboard', protect, authorise('admin'), (_req, res) => res.json({ success: true, message: 'Admin dashboard stats – Phase 7' }));
router.get('/users',     protect, authorise('admin'), (_req, res) => res.json({ success: true, message: 'Staff list – Phase 7' }));
router.post('/users',    protect, authorise('admin'), (_req, res) => res.json({ success: true, message: 'Create staff – Phase 7' }));
router.put('/users/:id', protect, authorise('admin'), (_req, res) => res.json({ success: true, message: 'Update staff – Phase 7' }));
router.delete('/users/:id', protect, authorise('admin'), (_req, res) => res.json({ success: true, message: 'Delete staff – Phase 7' }));
router.get('/reports',   protect, authorise('admin'), (_req, res) => res.json({ success: true, message: 'Reports – Phase 7' }));

module.exports = router;
