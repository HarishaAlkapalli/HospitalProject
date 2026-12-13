const mongoose = require('mongoose');

const opdSchema = new mongoose.Schema(
  {
    visitId:     { type: String, unique: true },
    appointment: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment' },
    patient:     { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
    doctor:      { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor',  required: true },
    visitDate:   { type: Date, default: Date.now },
    complaints:  [String],
    vitalSigns: {
      bp:          String,
      pulse:       Number,
      temperature: Number,
      weight:      Number,
      height:      Number,
      spo2:        Number,
    },
    diagnosis:   [String],
    prescription:[
      {
        medicine:  String,
        dosage:    String,
        frequency: String,
        duration:  String,
        notes:     String,
      },
    ],
    labTests:    [{ type: mongoose.Schema.Types.ObjectId, ref: 'LabReport' }],
    followUpDate:Date,
    notes:       String,
    status:      { type: String, enum: ['Open', 'Closed'], default: 'Open' },
  },
  { timestamps: true }
);

opdSchema.pre('save', async function (next) {
  if (!this.visitId) {
    const count = await mongoose.model('OPD').countDocuments();
    this.visitId = `KVH-OPD-${String(count + 1).padStart(6, '0')}`;
  }
  next();
});

module.exports = mongoose.model('OPD', opdSchema);
