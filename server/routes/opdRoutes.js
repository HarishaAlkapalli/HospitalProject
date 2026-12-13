const express = require('express');
const router  = express.Router();
const { protect, authorise } = require('../middleware/auth');

router.get('/',     protect, (_req, res) => res.json({ success: true, message: 'OPD routes – Phase 4' }));
router.post('/',    protect, authorise('doctor','receptionist','admin'), (_req, res) => res.json({ success: true, message: 'Create OPD visit – Phase 4' }));
router.get('/:id', protect, (_req, res) => res.json({ success: true, message: 'Get OPD visit – Phase 4' }));
router.put('/:id', protect, authorise('doctor','admin'), (_req, res) => res.json({ success: true, message: 'Update OPD visit – Phase 4' }));

module.exports = router;
