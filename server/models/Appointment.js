const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  appointmentId: { type: String, unique: true },
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
  department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
  date: { type: Date, required: true },
  timeSlot: { type: String, required: true },
  // Present only while a slot is actively booked. Removed on cancellation.
  slotKey: { type: String },
  type: { type: String, enum: ['OPD', 'Emergency', 'Follow-up', 'Online'], default: 'OPD' },
  status: { type: String, enum: ['Pending', 'Confirmed', 'Completed', 'Cancelled', 'No-Show'], default: 'Confirmed' },
  symptoms: String,
  notes: String,
  paymentStatus: { type: String, enum: ['Pending', 'Paid', 'Refunded'], default: 'Pending' },
  paymentId: String,
  fee: { type: Number, default: 0 },
  bookedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

appointmentSchema.pre('save', async function () {
  if (!this.appointmentId) {
    const count = await mongoose.model('Appointment').countDocuments();
    this.appointmentId = `KVH-A-${String(count + 1).padStart(6, '0')}`;
  }
});

// Database-level protection: only one active appointment can own a slotKey.
appointmentSchema.index({ slotKey: 1 }, { unique: true, sparse: true });

module.exports = mongoose.model('Appointment', appointmentSchema);
