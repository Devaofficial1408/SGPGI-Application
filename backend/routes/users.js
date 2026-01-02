const express = require('express');
const { body, query, validationResult } = require('express-validator');
const User = require('../models/User');
const { authenticateToken, authorize, adminOnly } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');

const router = express.Router();

// @desc    Get all users
// @route   GET /api/users
// @access  Private (Admin/Department Head)
router.get('/', authenticateToken, authorize('ADMIN', 'DEPARTMENT_HEAD'), [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('department').optional().isIn(['ELECTRICAL', 'MECHANICAL', 'CIVIL', 'BIOMEDICAL', 'IT', 'HVAC', 'PLUMBING', 'FIRE_SAFETY', 'ADMIN']),
  query('role').optional().isIn(['ADMIN', 'DEPARTMENT_HEAD', 'ENGINEER', 'VIEWER'])
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  // Build filter
  let filter = {};

  if (req.query.department) {
    filter.department = req.query.department;
  }

  if (req.query.role) {
    filter.role = req.query.role;
  }

  if (req.query.active !== undefined) {
    filter.isActive = req.query.active === 'true';
  }

  if (req.query.search) {
    const searchRegex = new RegExp(req.query.search, 'i');
    filter.$or = [
      { name: searchRegex },
      { email: searchRegex },
      { employeeId: searchRegex }
    ];
  }

  // Department heads can only see users in their department
  if (req.user.role === 'DEPARTMENT_HEAD') {
    filter.department = req.user.department;
  }

  try {
    const total = await User.countDocuments(filter);
    
    const users = await User.find(filter)
      .populate('createdBy', 'name employeeId')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const totalPages = Math.ceil(total / limit);

    res.json({
      success: true,
      data: {
        users,
        pagination: {
          page,
          limit,
          total,
          totalPages,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1
        }
      }
    });

  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({
      success: false,
      message: 'Error retrieving users'
    });
  }
}));

// @desc    Get user by ID
// @route   GET /api/users/:id
// @access  Private
router.get('/:id', authenticateToken, asyncHandler(async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .populate('createdBy', 'name employeeId');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Users can only view their own profile unless admin/dept head
    if (req.user._id.toString() !== user._id.toString() && 
        req.user.role !== 'ADMIN' && 
        (req.user.role !== 'DEPARTMENT_HEAD' || req.user.department !== user.department)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    res.json({
      success: true,
      data: { user }
    });

  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      success: false,
      message: 'Error retrieving user'
    });
  }
}));

// @desc    Update user
// @route   PUT /api/users/:id
// @access  Private (Admin)
router.put('/:id', authenticateToken, adminOnly, [
  body('name').optional().trim().isLength({ min: 2, max: 100 }),
  body('department').optional().isIn(['ELECTRICAL', 'MECHANICAL', 'CIVIL', 'BIOMEDICAL', 'IT', 'HVAC', 'PLUMBING', 'FIRE_SAFETY', 'ADMIN']),
  body('post').optional().isIn(['JUNIOR_ENGINEER', 'ASSISTANT_ENGINEER', 'EXECUTIVE_ENGINEER', 'SUPERINTENDENT_ENGINEER', 'CHIEF_ENGINEER', 'ADMIN']),
  body('role').optional().isIn(['ADMIN', 'DEPARTMENT_HEAD', 'ENGINEER', 'VIEWER']),
  body('phoneNumber').optional().matches(/^[0-9]{10}$/)
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Prevent admin from demoting themselves
    if (req.user._id.toString() === user._id.toString() && 
        req.body.role && req.body.role !== 'ADMIN') {
      return res.status(400).json({
        success: false,
        message: 'Cannot change your own admin role'
      });
    }

    const { name, department, post, role, phoneNumber, isActive } = req.body;

    if (name) user.name = name;
    if (department) user.department = department;
    if (post) user.post = post;
    if (role) user.role = role;
    if (phoneNumber) user.phoneNumber = phoneNumber;
    if (isActive !== undefined) user.isActive = isActive;

    await user.save();

    res.json({
      success: true,
      message: 'User updated successfully',
      data: { user }
    });

  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating user'
    });
  }
}));

// @desc    Deactivate user
// @route   DELETE /api/users/:id
// @access  Private (Admin)
router.delete('/:id', authenticateToken, adminOnly, asyncHandler(async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Prevent admin from deleting themselves
    if (req.user._id.toString() === user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Cannot deactivate your own account'
      });
    }

    user.isActive = false;
    await user.save();

    res.json({
      success: true,
      message: 'User deactivated successfully'
    });

  } catch (error) {
    console.error('Deactivate user error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deactivating user'
    });
  }
}));

// @desc    Get users by department
// @route   GET /api/users/department/:department
// @access  Private
router.get('/department/:department', authenticateToken, asyncHandler(async (req, res) => {
  const { department } = req.params;

  try {
    const users = await User.find({
      department: department.toUpperCase(),
      isActive: true
    }).select('name employeeId email post').sort({ name: 1 });

    res.json({
      success: true,
      data: { users }
    });

  } catch (error) {
    console.error('Get department users error:', error);
    res.status(500).json({
      success: false,
      message: 'Error retrieving department users'
    });
  }
}));

// @desc    Get user stats
// @route   GET /api/users/stats
// @access  Private (Admin)
router.get('/stats', authenticateToken, adminOnly, asyncHandler(async (req, res) => {
  try {
    const stats = await User.aggregate([
      {
        $group: {
          _id: null,
          totalUsers: { $sum: 1 },
          activeUsers: { $sum: { $cond: ['$isActive', 1, 0] } },
          inactiveUsers: { $sum: { $cond: ['$isActive', 0, 1] } }
        }
      }
    ]);

    const departmentStats = await User.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: '$department',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);

    const roleStats = await User.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: '$role',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);

    res.json({
      success: true,
      data: {
        overview: stats[0] || { totalUsers: 0, activeUsers: 0, inactiveUsers: 0 },
        byDepartment: departmentStats,
        byRole: roleStats
      }
    });

  } catch (error) {
    console.error('Get user stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Error retrieving user statistics'
    });
  }
}));

module.exports = router;