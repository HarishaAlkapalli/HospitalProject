const Doctor = require('../models/Doctor');
const Department = require('../models/Department');

const getDoctors = async (req, res) => {
  const filter = { isAvailable: true };
  const searchTerm = String(req.query.search || '').trim();

  if (req.query.specialty) {
    const escapedName = req.query.specialty.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const department = await Department.findOne({
      name: { $regex: `^${escapedName}$`, $options: 'i' },
      isActive: true
    });

    if (!department) return res.json({ success: true, count: 0, doctors: [] });
    filter.department = department._id;
  }

  let doctors = await Doctor.find(filter)
    .populate('user', 'name email phone profileImage')
    .populate('department', 'name description icon')
    .sort({ experience: -1 });

  if (searchTerm) {
    const regex = new RegExp(searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    doctors = doctors.filter(d => regex.test(d.user?.name || '') || regex.test(d.specialization || '') || regex.test(d.department?.name || '') || regex.test(d.bio || ''));
  }

  res.json({ success: true, count: doctors.length, doctors });
};

const getDoctorById = async (req, res) => {
  const doctor = await Doctor.findOne({ _id: req.params.id, isAvailable: true })
    .populate('user', 'name email phone profileImage')
    .populate('department', 'name description icon');

  if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found or unavailable.' });
  res.json({ success: true, doctor });
};

module.exports = { getDoctors, getDoctorById };
