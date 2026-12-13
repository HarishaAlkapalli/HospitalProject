const mongoose = require('mongoose');

const departmentSchema = new mongoose.Schema(
  {
    name:        { type: String, required: true, unique: true, trim: true },
    description: { type: String },
    head:        { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor' },
    icon:        { type: String },   // icon class or image URL
    isActive:    { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Department', departmentSchema);
