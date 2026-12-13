const mongoose = require('mongoose');

const medicineSchema = new mongoose.Schema(
  {
    name:         { type: String, required: true, trim: true },
    genericName:  String,
    manufacturer: String,
    category:     { type: String, enum: ['Tablet', 'Syrup', 'Injection', 'Capsule', 'Cream', 'Drops', 'Other'] },
    unit:         { type: String, default: 'strip' },
    stock:        { type: Number, default: 0 },
    minStock:     { type: Number, default: 10 },   // alert threshold
    purchasePrice:{ type: Number, default: 0 },
    sellingPrice: { type: Number, default: 0 },
    batchNumber:  String,
    expiryDate:   Date,
    prescription: { type: Boolean, default: false }, // requires prescription
    isActive:     { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Medicine', medicineSchema);
