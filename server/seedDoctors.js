
require('dotenv').config();
const mongoose = require('mongoose');

const User = require('./models/User');
const Doctor = require('./models/Doctor');
const Department = require('./models/Department');

const workingDays = [
  'Monday', 'Tuesday', 'Wednesday',
  'Thursday', 'Friday', 'Saturday', 'Sunday'
];

const standardAvailability = workingDays.map(day => ({
  day,
  startTime: '09:00',
  endTime: '17:00',
  maxSlots: 16
}));

// Hospital doctors
const doctors = [
  { name: 'Harisha', department: 'Gynaecology', specialization: 'Gynaecology' },
  { name: 'Manjula', department: 'Cardiology', specialization: 'Cardiology' },
  { name: 'Ram Ji', department: 'ENT', specialization: 'ENT' },
  { name: 'Divya', department: 'Dermatology', specialization: 'Dermatology' },
  { name: 'Kavitha', department: 'Neurology', specialization: 'Neurology' },
  { name: 'Krishna', department: 'Paediatrics', specialization: 'Paediatrics' },
  { name: 'Rohit', department: 'Oncology', specialization: 'Oncology' },
  { name: 'Ahalya', department: 'Dentistry', specialization: 'Dentistry' },
  { name: 'Sreeja', department: 'Diagnostics', specialization: 'Diagnostics' }
];

async function seedDoctors() {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is missing in server/.env');
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected.');

    for (const item of doctors) {

      // Find or create department
      const department = await Department.findOneAndUpdate(
        { name: item.department },
        {
          $set: {
            description: `${item.department} department`,
            isActive: true
          }
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );

      // Create unique email for each doctor
      const emailKey = item.name.toLowerCase().replace(/[^a-z0-9]/g, '');
      const email = `${emailKey}@kavithahospital.demo`;

      let user = await User.findOne({ email });

      if (!user) {
        user = await User.create({
          name: item.name,
          email,
          password: 'DemoDoctor@123',
          role: 'doctor'
        });
      } else {
        user.name = item.name;
        user.role = 'doctor';
        await user.save({ validateBeforeSave: false });
      }

      // Find existing doctor or create a new one
      let doctor = await Doctor.findOne({ user: user._id });

      if (!doctor) {
        doctor = new Doctor({ user: user._id });
      }

      doctor.department = department._id;
      doctor.specialization = item.specialization;
      doctor.qualification = ['MBBS'];
      doctor.experience = 5;
      doctor.consultationFee = 500;
      doctor.availability = standardAvailability;
      doctor.isAvailable = true;
      doctor.bio = `Dr. ${item.name} provides consultations in ${item.department}.`;

      await doctor.save();

      console.log(
        `Added/updated: Dr. ${item.name} - ${item.department}`
      );
      console.log(`Doctor ID: ${doctor.doctorId}`);
    }

    console.log('All 9 doctors seeded successfully.');

  } catch (error) {
    console.error('Seeding failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedDoctors();
