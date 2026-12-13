
const express = require('express');
const router = express.Router();

const { protect, authorise } = require('../middleware/auth');

const {
  getDoctors,
  getDoctorById
} = require('../controllers/doctorController');

// Public routes: visitors can view doctors without login
router.get('/', getDoctors);
router.get('/:id', getDoctorById);

// Protected management routes
router.post(
  '/',
  protect,
  authorise('admin'),
  (_req, res) => {
    res.status(501).json({
      success: false,
      message: 'Doctor creation will be implemented in doctor management'
    });
  }
);

router.put(
  '/:id',
  protect,
  authorise('admin'),
  (_req, res) => {
    res.status(501).json({
      success: false,
      message: 'Doctor update will be implemented in doctor management'
    });
  }
);

module.exports = router;
