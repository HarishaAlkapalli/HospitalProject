const User    = require('../models/User');
const Patient = require('../models/Patient');

// @route  POST /api/auth/register
const register = async (req, res) => {
  const { name, email, password, phone, gender, dateOfBirth } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Name, email and password are required',
    });
  }

  const exists = await User.findOne({ email: email.toLowerCase().trim() });
  if (exists) return res.status(400).json({ success: false, message: 'Email already registered' });

  // Public registration must never accept a role from the browser.
  // Staff/admin accounts should be created through a protected admin workflow.
  const user = await User.create({
    name,
    email: email.toLowerCase().trim(),
    password,
    phone,
    role: 'patient',
    gender,
    dateOfBirth,
  });

  // Auto-create patient profile for patient role
  if (user.role === 'patient') {
    await Patient.create({ user: user._id });
  }

  const token = user.generateToken();
  res.status(201).json({ success: true, token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
};

// @route  POST /api/auth/login
const login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ success: false, message: 'Email and password required' });

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.matchPassword(password))) {
    return res.status(401).json({ success: false, message: 'Invalid credentials' });
  }
  if (!user.isActive) return res.status(403).json({ success: false, message: 'Account is deactivated' });

  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });

  const token = user.generateToken();
  res.json({ success: true, token, user: { id: user._id, name: user.name, email: user.email, role: user.role, profileImage: user.profileImage } });
};

// @route  GET /api/auth/me
const getMe = async (req, res) => {
  res.json({ success: true, user: req.user });
};

// @route  PUT /api/auth/profile
const updateProfile = async (req, res) => {
  const fields = ['name', 'phone', 'gender', 'dateOfBirth', 'address', 'profileImage'];
  const updates = {};
  fields.forEach(f => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });
  const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
  res.json({ success: true, user });
};

// @route  PUT /api/auth/password
const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.matchPassword(currentPassword))) {
    return res.status(400).json({ success: false, message: 'Current password is incorrect' });
  }
  user.password = newPassword;
  await user.save();
  res.json({ success: true, message: 'Password updated successfully' });
};

module.exports = { register, login, getMe, updateProfile, changePassword };
