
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

// All doctors and medical service teams to retain/add
const doctors = [
  { name: 'Harisha', department: 'Gynaecology', specialization: 'Gynaecology' },
  { name: 'Manjula', department: 'Cardiology', specialization: 'Cardiology' },
  { name: 'Ram Ji', department: 'ENT', specialization: 'ENT' },
  { name: 'Divya', department: 'Dermatology', specialization: 'Dermatology' },
  { name: 'Kavitha', department: 'Neurology', specialization: 'Neurology' },
  { name: 'Krishna', department: 'Paediatrics', specialization: 'Paediatrics' },
  { name: 'Rohit', department: 'Oncology', specialization: 'Oncology' },
  { name: 'Ahalya', department: 'Dentistry', specialization: 'Dentist' },
  { name: 'Sreeja', department: 'Diagnostics', specialization: 'Diagnostician' },

  // Medical service teams
  { name: 'Manisharma', department: 'Blood Testing', specialization: 'Blood Test Specialist' },
  { name: 'Swethan Kumar', department: 'X-Ray', specialization: 'X-Ray Technician' },
  { name: 'Harish', department: 'Psychology', specialization: 'Psychology' }
];

async function seedDoctors() {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is missing in server/.env');
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected');

    // IMPORTANT: No bulk deletion of existing doctor profiles.
    const unwantedDemoNames = [
  'Dr. Demo Gynaecology',
  'Dr. Demo Cardiology',
  'Dr. Demo ENT',
  'Dr. Demo Dermatology',
  'Dr. Demo Neurology',
  'Dr. Demo Paediatrics',
  'Dr. Demo Oncology'
];

const demoUsers = await User.find({
  name: { $in: unwantedDemoNames },
  role: 'doctor'
}).select('_id name');

if (demoUsers.length > 0) {
  const demoUserIds = demoUsers.map(user => user._id);

  await Doctor.deleteMany({
    user: { $in: demoUserIds }
  });

  await User.deleteMany({
    _id: { $in: demoUserIds }
  });

  console.log('Unwanted Demo doctor accounts removed:');
  demoUsers.forEach(user => console.log(user.name));
} else {
  console.log('No matching Demo doctor accounts found.');
}
    for (const item of doctors) {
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
      doctor.bio = `Dr. ${item.name} provides services in ${item.department}.`;

      await doctor.save();

      console.log(`Added/updated: Dr. ${item.name} - ${item.department}`);
      console.log(`Doctor ID: ${doctor.doctorId}`);
    }

    console.log('Doctor seeding completed successfully.');

  } catch (error) {
    console.error('Seeding failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedDoctors();
