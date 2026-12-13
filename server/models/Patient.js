const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema(
  {
    user:          { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    patientId:     { type: String, unique: true },   // auto-generated e.g. KVH-P-00001
    bloodGroup:    { type: String, enum: ['A+','A-','B+','B-','AB+','AB-','O+','O-','Unknown'] },
    allergies:     [String],
    chronicDisease:[String],
    emergencyContact: {
      name:         String,
      relation:     String,
      phone:        String,
    },
    insuranceInfo: {
      provider:     String,
      policyNumber: String,
      validTill:    Date,
    },
    medicalHistory:[
      {
        diagnosis:  String,
        treatment:  String,
        date:       Date,
        doctor:     { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor' },
      },
    ],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Auto-generate patientId
patientSchema.pre('save', async function (next) {
  if (!this.patientId) {
    const count = await mongoose.model('Patient').countDocuments();
    this.patientId = `KVH-P-${String(count + 1).padStart(5, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Patient', patientSchema);
