
const express = require('express');
const router = express.Router();

const Department = require('../models/Department');

const { protect, authorise } = require('../middleware/auth');

// Public: get all active departments
router.get('/', async (_req, res) => {
  const departments = await Department.find({
    isActive: true
  }).select('name description icon');

  res.status(200).json({
    success: true,
    count: departments.length,
    departments
  });
});

// Admin-only department management
router.post(
  '/',
  protect,
  authorise('admin'),
  async (req, res) => {
    const { name, description, icon } = req.body;

    if (!name?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Department name is required'
      });
    }

    const department = await Department.create({
      name: name.trim(),
      description,
      icon
    });

    res.status(201).json({
      success: true,
      department
    });
  }
);

router.put(
  '/:id',
  protect,
  authorise('admin'),
  async (req, res) => {
    const department = await Department.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!department) {
      return res.status(404).json({
        success: false,
        message: 'Department not found'
      });
    }

    res.json({
      success: true,
      department
    });
  }
);

router.delete(
  '/:id',
  protect,
  authorise('admin'),
  async (req, res) => {
    const department = await Department.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!department) {
      return res.status(404).json({
        success: false,
        message: 'Department not found'
      });
    }

    res.json({
      success: true,
      message: 'Department deactivated successfully'
    });
  }
);

module.exports = router;
