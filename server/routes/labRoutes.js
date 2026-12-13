const express = require('express');
const router  = express.Router();
const { protect, authorise } = require('../middleware/auth');

router.get('/',     protect, (_req, res) => res.json({ success: true, message: 'Lab routes – Phase 6' }));
router.post('/',    protect, authorise('doctor','admin'), (_req, res) => res.json({ success: true, message: 'Request lab test – Phase 6' }));
router.get('/:id', protect, (_req, res) => res.json({ success: true, message: 'Get lab report – Phase 6' }));
router.put('/:id', protect, authorise('lab_technician','admin'), (_req, res) => res.json({ success: true, message: 'Update report – Phase 6' }));

module.exports = router;
