const mongoose = require('mongoose');

const ipdSchema = new mongoose.Schema(
  {
    admissionId:   { type: String, unique: true },
    patient:       { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
    doctor:        { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor',  required: true },
    department:    { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
    roomNumber:    { type: String },
    bedNumber:     { type: String },
    roomType:      { type: String, enum: ['General', 'Semi-Private', 'Private', 'ICU', 'NICU'], default: 'General' },
    admissionDate: { type: Date, default: Date.now },
    dischargeDate: { type: Date },
    admissionType: { type: String, enum: ['Emergency', 'Planned', 'Transfer'], default: 'Planned' },
    diagnosis:     [String],
    status:        { type: String, enum: ['Admitted', 'Discharged', 'Transferred'], default: 'Admitted' },
    nursingNotes: [
      {
        note:   String,
        date:   { type: Date, default: Date.now },
        nurse:  { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      },
    ],
    dailyCharge:   { type: Number, default: 0 },
    totalDays:     { type: Number, default: 0 },
  },
  { timestamps: true }
);

ipdSchema.pre('save', async function (next) {
  if (!this.admissionId) {
    const count = await mongoose.model('IPD').countDocuments();
    this.admissionId = `KVH-IPD-${String(count + 1).padStart(6, '0')}`;
  }
  next();
});

module.exports = mongoose.model('IPD', ipdSchema);
