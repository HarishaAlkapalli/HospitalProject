const mongoose = require('mongoose');

const billingSchema = new mongoose.Schema(
  {
    invoiceNumber: { type: String, unique: true },
    patient:       { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
    items: [
      {
        description: String,
        quantity:    { type: Number, default: 1 },
        unitPrice:   Number,
        total:       Number,
        category:    { type: String, enum: ['Consultation', 'OPD', 'IPD', 'Pharmacy', 'Lab', 'Other'] },
      },
    ],
    subtotal:      { type: Number, default: 0 },
    tax:           { type: Number, default: 0 },
    discount:      { type: Number, default: 0 },
    totalAmount:   { type: Number, required: true },
    paidAmount:    { type: Number, default: 0 },
    dueAmount:     { type: Number, default: 0 },
    paymentMethod: { type: String, enum: ['Cash', 'Card', 'UPI', 'Online', 'Insurance', 'Pending'], default: 'Pending' },
    paymentStatus: { type: String, enum: ['Paid', 'Partial', 'Unpaid', 'Refunded'], default: 'Unpaid' },
    razorpayOrderId:   String,
    razorpayPaymentId: String,
    razorpaySignature: String,
    refundId:          String,
    refundAmount:      { type: Number, default: 0 },
    notes:         String,
    generatedBy:   { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

billingSchema.pre('save', async function (next) {
  if (!this.invoiceNumber) {
    const count = await mongoose.model('Billing').countDocuments();
    this.invoiceNumber = `KVH-INV-${String(count + 1).padStart(6, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Billing', billingSchema);
