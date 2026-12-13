
const Patient = require('../models/Patient');
const Appointment = require('../models/Appointment');
const Billing = require('../models/Billing');

const getMyDashboard = async (req, res) => {
  const patient = await Patient.findOne({ user: req.user._id })
    .populate({
      path: 'medicalHistory.doctor',
      populate: { path: 'user', select: 'name' }
    });

  if (!patient) {
    return res.status(404).json({
      success: false,
      message: 'Patient profile not found'
    });
  }

  const today = new Date();
  const startOfToday = new Date(today);
  startOfToday.setHours(0, 0, 0, 0);

  const endOfToday = new Date(today);
  endOfToday.setHours(23, 59, 59, 999);

  // Dashboard statistics only
  const [
    totalAppointments,
    upcomingAppointments,
    completedAppointments,
    todayAppointments,
    bills
  ] = await Promise.all([

    Appointment.countDocuments({
      patient: patient._id
    }),

    Appointment.countDocuments({
      patient: patient._id,
      date: { $gte: startOfToday },
      status: { $nin: ['Cancelled', 'Completed'] }
    }),

    Appointment.countDocuments({
      patient: patient._id,
      status: 'Completed'
    }),

    Appointment.countDocuments({
      patient: patient._id,
      date: {
        $gte: startOfToday,
        $lte: endOfToday
      },
      status: { $ne: 'Cancelled' }
    }),

    Billing.find({
      patient: patient._id,
      paymentStatus: { $in: ['Unpaid', 'Partial'] }
    }).select('totalAmount paidAmount dueAmount paymentStatus')

  ]);

  const pendingAmount = bills.reduce((total, bill) => {
    const due = bill.dueAmount > 0
      ? bill.dueAmount
      : Math.max(0, bill.totalAmount - bill.paidAmount);

    return total + due;
  }, 0);

  return res.status(200).json({
    success: true,

    patient: {
      patientId: patient.patientId,
      medicalHistory: patient.medicalHistory || [],
      bloodGroup: patient.bloodGroup,
      allergies: patient.allergies || [],
      chronicDisease: patient.chronicDisease || []
    },

    stats: {
      totalAppointments,
      upcomingAppointments,
      completedAppointments,
      todayAppointments,
      pendingBills: bills.length,
      pendingAmount
    }
  });
};

module.exports = { getMyDashboard };
