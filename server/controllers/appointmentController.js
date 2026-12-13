const mongoose = require('mongoose');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');

const isDateString = value => /^\d{4}-\d{2}-\d{2}$/.test(value || '');
const dateOnlyUTC = value => new Date(`${value}T00:00:00.000Z`);
const weekdayName = date => ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][date.getUTCDay()];

const toMinutes = value => {
  const [hours, minutes] = String(value).split(':').map(Number);
  return hours * 60 + minutes;
};
const toTime = minutes => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
const formatSlot = (start, end) => `${toTime(start)} - ${toTime(end)}`;

const getAvailability = async (req, res) => {
  const { date } = req.query;
  if (!isDateString(date)) {
    return res.status(400).json({ success: false, message: 'Choose a valid date in YYYY-MM-DD format.' });
  }

  const doctor = await Doctor.findById(req.params.doctorId)
    .populate('user', 'name')
    .populate('department', 'name');

  if (!doctor || !doctor.isAvailable) {
    return res.status(404).json({ success: false, message: 'Doctor is not available.' });
  }

  const selectedDate = dateOnlyUTC(date);
  if (Number.isNaN(selectedDate.getTime())) {
    return res.status(400).json({ success: false, message: 'Invalid appointment date.' });
  }

  const day = weekdayName(selectedDate);
  const schedule = (doctor.availability || []).find(item =>
    String(item.day || '').trim().toLowerCase() === day.toLowerCase()
  );

  if (!schedule || !schedule.startTime || !schedule.endTime) {
    return res.json({
      success: true,
      doctor: {
        id: doctor._id,
        name: doctor.user?.name || 'Doctor',
        department: doctor.department?.name || doctor.specialization
      },
      date,
      day,
      slots: [],
      message: `Dr. ${doctor.user?.name || ''} has no schedule configured for ${day}. Run "npm run seed:doctors" in the server folder to load the demo weekly schedule.`
    });
  }

  const start = toMinutes(schedule.startTime);
  const end = toMinutes(schedule.endTime);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) {
    return res.status(500).json({ success: false, message: 'The doctor schedule is configured incorrectly. Please contact the administrator.' });
  }

  const nextDate = new Date(selectedDate);
  nextDate.setUTCDate(nextDate.getUTCDate() + 1);

  const existing = await Appointment.find({
    doctor: doctor._id,
    date: { $gte: selectedDate, $lt: nextDate },
    status: { $nin: ['Cancelled'] }
  }).select('timeSlot status');

  const booked = new Set(existing.map(item => item.timeSlot));
  const slots = [];
  const slotDuration = 30;

  for (let cursor = start; cursor + slotDuration <= end; cursor += slotDuration) {
    const timeSlot = formatSlot(cursor, cursor + slotDuration);
    slots.push({ timeSlot, available: !booked.has(timeSlot) });
  }

  return res.json({
    success: true,
    doctor: {
      id: doctor._id,
      name: doctor.user?.name || 'Doctor',
      department: doctor.department?.name || doctor.specialization
    },
    date,
    day,
    slots
  });
};

const bookAppointment = async (req, res) => {
  const { doctorId, date, timeSlot, symptoms, type } = req.body;

  if (!mongoose.isValidObjectId(doctorId) || !isDateString(date) || !timeSlot) {
    return res.status(400).json({ success: false, message: 'Doctor, date and time slot are required.' });
  }

  // Existing patient accounts created before automatic patient-profile creation are supported.
  let patient = await Patient.findOne({ user: req.user._id });
  if (!patient) {
    patient = new Patient({ user: req.user._id });
    await patient.save();
  }

  const doctor = await Doctor.findById(doctorId);
  if (!doctor || !doctor.isAvailable) {
    return res.status(404).json({ success: false, message: 'Doctor is not available.' });
  }

  const selectedDate = dateOnlyUTC(date);
  const today = dateOnlyUTC(new Date().toISOString().slice(0, 10));
  if (selectedDate.getTime() < today.getTime()) {
    return res.status(400).json({ success: false, message: 'Past dates cannot be booked.' });
  }

  const day = weekdayName(selectedDate);
  const schedule = (doctor.availability || []).find(item =>
    String(item.day || '').trim().toLowerCase() === day.toLowerCase()
  );

  if (!schedule) {
    return res.status(400).json({ success: false, message: `Dr. ${day} schedule is not available. Please run "npm run seed:doctors" in the server folder.` });
  }

  const start = toMinutes(schedule.startTime);
  const end = toMinutes(schedule.endTime);
  let validSlot = false;

  for (let cursor = start; cursor + 30 <= end; cursor += 30) {
    if (formatSlot(cursor, cursor + 30) === timeSlot) {
      validSlot = true;
      break;
    }
  }

  if (!validSlot) {
    return res.status(400).json({ success: false, message: 'Please choose a valid available time slot.' });
  }

  // Unique per doctor + date + exact slot. MongoDB rejects simultaneous duplicate bookings.
  const slotKey = `${doctor._id}_${date}_${timeSlot.replace(/[^0-9]/g, '')}`;

  try {
    await Appointment.init();
    const appointment = await Appointment.create({
      patient: patient._id,
      doctor: doctor._id,
      department: doctor.department,
      date: selectedDate,
      timeSlot,
      slotKey,
      type: ['OPD', 'Emergency', 'Follow-up', 'Online'].includes(type) ? type : 'OPD',
      symptoms: String(symptoms || '').trim(),
      fee: doctor.consultationFee || 0,
      status: 'Confirmed',
      bookedBy: req.user._id
    });

    const populated = await Appointment.findById(appointment._id)
      .populate({ path: 'doctor', populate: [{ path: 'user', select: 'name' }, { path: 'department', select: 'name' }] })
      .populate('department', 'name');

    return res.status(201).json({
      success: true,
      message: 'Appointment booked successfully.',
      appointment: populated
    });
  } catch (error) {
    if (error.code === 11000 && error.keyPattern?.slotKey) {
      return res.status(409).json({
        success: false,
        message: 'Sorry, another patient just booked this doctor at that time. Please choose another green slot.'
      });
    }
    throw error;
  }
};

const getMyAppointments = async (req, res) => {
  const patient = await Patient.findOne({ user: req.user._id });
  if (!patient) return res.status(404).json({ success: false, message: 'Patient profile not found.' });

  const appointments = await Appointment.find({ patient: patient._id })
    .populate({ path: 'doctor', populate: [{ path: 'user', select: 'name email phone' }, { path: 'department', select: 'name description' }] })
    .populate('department', 'name')
    .sort({ date: -1, createdAt: -1 });

  return res.json({ success: true, appointments });
};

const cancelMyAppointment = async (req, res) => {
  const patient = await Patient.findOne({ user: req.user._id });
  if (!patient) return res.status(404).json({ success: false, message: 'Patient profile not found.' });

  const appointment = await Appointment.findOne({ _id: req.params.id, patient: patient._id });
  if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found.' });
  if (['Completed', 'Cancelled', 'No-Show'].includes(appointment.status)) {
    return res.status(400).json({ success: false, message: 'This appointment cannot be cancelled.' });
  }

  appointment.status = 'Cancelled';
  appointment.slotKey = undefined;
  await appointment.save();

  return res.json({ success: true, message: 'Appointment cancelled. The time slot is available again.' });
};



// Get appointments for the logged-in doctor
const getDoctorAppointments = async (req, res) => {
  console.log('Logged-in doctor user ID:', req.user._id);
  console.log('Logged-in user role:', req.user.role);

  // Find the doctor profile linked to this login account
  const doctor = await Doctor.findOne({
    user: req.user._id
  });

  const appointments = await Appointment.find({ doctor: doctor._id })
    .populate({
      path: 'patient',
      populate: {
        path: 'user',
        select: 'name email phone'
      }
    })
    .populate('department', 'name')
    .sort({ date: -1, createdAt: -1 });

  return res.json({
    success: true,
    appointments
  });
};


// Mark an appointment as completed
const markAppointmentCompleted = async (req, res) => {
  const doctor = await Doctor.findOne({ user: req.user._id });

  if (!doctor) {
    return res.status(404).json({
      success: false,
      message: 'Doctor profile not found.'
    });
  }

  const appointment = await Appointment.findOne({
    _id: req.params.id,
    doctor: doctor._id
  });

  if (!appointment) {
    return res.status(404).json({
      success: false,
      message: 'Appointment not found or you are not authorized.'
    });
  }

  if (['Cancelled', 'No-Show'].includes(appointment.status)) {
    return res.status(400).json({
      success: false,
      message: 'This appointment cannot be completed.'
    });
  }

  if (appointment.status === 'Completed') {
    return res.status(400).json({
      success: false,
      message: 'Appointment is already completed.'
    });
  }

  appointment.status = 'Completed';
  await appointment.save();

  const updatedAppointment = await Appointment.findById(appointment._id)
    .populate({
      path: 'patient',
      populate: {
        path: 'user',
        select: 'name email phone'
      }
    })
    .populate('department', 'name');

  return res.json({
    success: true,
    message: 'Appointment marked as completed successfully.',
    appointment: updatedAppointment
  });
};
module.exports = {
  getAvailability,
  bookAppointment,
  getMyAppointments,
  cancelMyAppointment,
  getDoctorAppointments,
  markAppointmentCompleted
};