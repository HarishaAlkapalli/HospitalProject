
const express = require('express');
const router = express.Router();

const {
  protect,
  authorise
} = require('../middleware/auth');

const {
  getMyDashboard
} = require('../controllers/patientController');

// Patient's own dashboard
router.get(
  '/me/dashboard',
  protect,
  authorise('patient'),
  getMyDashboard
);

// Other patient management routes
router.get(
  '/',
  protect,
  authorise('admin', 'receptionist', 'doctor'),
  (_req, res) => {
    res.json({
      success: true,
      message: 'Patient list implementation pending'
    });
  }
);

router.post(
  '/',
  protect,
  authorise('admin', 'receptionist'),
  (_req, res) => {
    res.json({
      success: true,
      message: 'Patient creation implementation pending'
    });
  }
);

router.get('/:id', protect, (_req, res) => {
  res.json({
    success: true,
    message: 'Patient details implementation pending'
  });
});

router.put(
  '/:id',
  protect,
  (_req, res) => {
    res.json({
      success: true,
      message: 'Patient update implementation pending'
    });
  }
);

module.exports = router;

