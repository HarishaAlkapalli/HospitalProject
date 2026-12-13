const express = require('express');
const router  = express.Router();
const { protect, authorise } = require('../middleware/auth');

router.get('/',     protect, (_req, res) => res.json({ success: true, message: 'IPD routes – Phase 4' }));
router.post('/',    protect, authorise('admin','receptionist'), (_req, res) => res.json({ success: true, message: 'Admit patient – Phase 4' }));
router.get('/:id', protect, (_req, res) => res.json({ success: true, message: 'Get admission – Phase 4' }));
router.put('/:id', protect, authorise('admin','doctor','nurse'), (_req, res) => res.json({ success: true, message: 'Update admission – Phase 4' }));

module.exports = router;
