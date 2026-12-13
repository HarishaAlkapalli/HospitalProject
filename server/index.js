require('dotenv').config();
require('express-async-errors');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/db');

// ─── Route imports ────────────────────────────────────────────────────────────
const authRoutes        = require('./routes/authRoutes');
const patientRoutes     = require('./routes/patientRoutes');
const doctorRoutes      = require('./routes/doctorRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');
const opdRoutes         = require('./routes/opdRoutes');
const ipdRoutes         = require('./routes/ipdRoutes');
const billingRoutes     = require('./routes/billingRoutes');
const pharmacyRoutes    = require('./routes/pharmacyRoutes');
const labRoutes         = require('./routes/labRoutes');
const adminRoutes       = require('./routes/adminRoutes');
const departmentRoutes  = require('./routes/departmentRoutes');

// ─── Error handler ────────────────────────────────────────────────────────────
const errorHandler = require('./middleware/errorHandler');

const app = express();

// ─── Security & logging ───────────────────────────────────────────────────────
app.use(helmet());
app.use(morgan('dev'));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200,
  message: { success: false, message: 'Too many requests, please try again later.' },
});
app.use('/api/', limiter);

// ─── CORS ─────────────────────────────────────────────────────────────────────
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));

// ─── Body parser ──────────────────────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ─── Static uploads ───────────────────────────────────────────────────────────
app.use('/uploads', express.static('uploads'));

// ─── Health check ─────────────────────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    message: 'KavithaH Hospital API is running',
    hospital: 'KavithaH Hospitals, Karimnagar, Telangana',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

// ─── API routes ───────────────────────────────────────────────────────────────
app.use('/api/auth',         authRoutes);
app.use('/api/patients',     patientRoutes);
app.use('/api/doctors',      doctorRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/opd',          opdRoutes);
app.use('/api/ipd',          ipdRoutes);
app.use('/api/billing',      billingRoutes);
app.use('/api/pharmacy',     pharmacyRoutes);
app.use('/api/lab',          labRoutes);
app.use('/api/admin',        adminRoutes);
app.use('/api/departments',  departmentRoutes);

// ─── 404 handler ──────────────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// ─── Global error handler ─────────────────────────────────────────────────────
app.use(errorHandler);

// ─── Start only after the database connection succeeds ────────────────────────
const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`\nKavithaH Hospital Server running on port ${PORT}`);
      console.log(`http://localhost:${PORT}/api/health\n`);
    });
  })
  .catch((error) => {
    console.error(`Server startup aborted: ${error.message}`);
    process.exit(1);
  });
