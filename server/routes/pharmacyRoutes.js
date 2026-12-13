const express = require('express');
const router  = express.Router();
const { protect, authorise } = require('../middleware/auth');

router.get('/',     protect, (_req, res) => res.json({ success: true, message: 'Pharmacy routes – Phase 6' }));
router.post('/',    protect, authorise('admin','pharmacist'), (_req, res) => res.json({ success: true, message: 'Add medicine – Phase 6' }));
router.put('/:id', protect, authorise('admin','pharmacist'), (_req, res) => res.json({ success: true, message: 'Update medicine – Phase 6' }));
router.post('/dispense', protect, authorise('pharmacist','admin'), (_req, res) => res.json({ success: true, message: 'Dispense medicine – Phase 6' }));

module.exports = router;
