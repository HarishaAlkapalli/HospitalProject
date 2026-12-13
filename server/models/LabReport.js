const mongoose = require('mongoose');

const labReportSchema = new mongoose.Schema(
  {
    reportId:    { type: String, unique: true },
    patient:     { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
    doctor:      { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor' },
    testName:    { type: String, required: true },
    testCode:    String,
    category:    { type: String, enum: ['Blood', 'Urine', 'Radiology', 'Microbiology', 'Pathology', 'Other'] },
    requestDate: { type: Date, default: Date.now },
    reportDate:  Date,
    results:     [{ parameter: String, value: String, unit: String, normalRange: String, flag: { type: String, enum: ['Normal', 'High', 'Low', 'Critical'] } }],
    reportFile:  String,          // uploaded PDF path
    remarks:     String,
    status:      { type: String, enum: ['Pending', 'Processing', 'Completed', 'Cancelled'], default: 'Pending' },
    fee:         { type: Number, default: 0 },
    technicianId:{ type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

labReportSchema.pre('save', async function (next) {
  if (!this.reportId) {
    const count = await mongoose.model('LabReport').countDocuments();
    this.reportId = `KVH-LAB-${String(count + 1).padStart(6, '0')}`;
  }
  next();
});

module.exports = mongoose.model('LabReport', labReportSchema);
