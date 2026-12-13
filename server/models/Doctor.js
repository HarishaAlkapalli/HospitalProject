
const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    doctorId: {
      type: String,
      unique: true,
      sparse: true
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: true
    },
    specialization: { type: String, required: true },
    qualification: [String],
    experience: { type: Number, default: 0 },
    consultationFee: { type: Number, default: 0 },
    registrationNo: { type: String },
    availability: [
      {
        day: {
          type: String,
          enum: [
            'Monday', 'Tuesday', 'Wednesday',
            'Thursday', 'Friday', 'Saturday', 'Sunday'
          ]
        },
        startTime: String,
        endTime: String,
        maxSlots: { type: Number, default: 20 }
      }
    ],
    isAvailable: { type: Boolean, default: true },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    bio: { type: String }
  },
  { timestamps: true }
);

// Generate a unique doctor ID
doctorSchema.pre('save', async function () {
  if (!this.doctorId) {
    const existingDoctors = await mongoose.model('Doctor')
      .find({ doctorId: /^KVH-D-\d+$/ })
      .select('doctorId')
      .lean();

    let maxId = 0;

    for (const doctor of existingDoctors) {
      const number = parseInt(doctor.doctorId.split('-').pop(), 10);
      if (number > maxId) maxId = number;
    }

    let nextId = maxId + 1;
    let candidate;

    do {
      candidate = `KVH-D-${String(nextId).padStart(5, '0')}`;
      nextId++;
    } while (
      await mongoose.model('Doctor').exists({ doctorId: candidate })
    );

    this.doctorId = candidate;
  }
});

module.exports = mongoose.model('Doctor', doctorSchema);
