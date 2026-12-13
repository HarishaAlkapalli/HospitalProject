
const express = require('express');
const router = express.Router();
const { protect, authorise } = require('../middleware/auth');

const {
  getAvailability,
  bookAppointment,
  getMyAppointments,
  cancelMyAppointment,
  getDoctorAppointments,
  markAppointmentCompleted
} = require('../controllers/appointmentController');

// Public availability
router.get('/availability/:doctorId', getAvailability);

// Patient routes
router.get('/mine', protect, authorise('patient'), getMyAppointments);
router.post('/', protect, authorise('patient'), bookAppointment);
router.delete('/:id', protect, authorise('patient'), cancelMyAppointment);

// Doctor routes
router.get('/doctor/mine', protect, authorise('doctor'), getDoctorAppointments);
router.patch('/:id/complete', protect, authorise('doctor'), markAppointmentCompleted);

module.exports = router;
