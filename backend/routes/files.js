const express = require('express');
const multer = require('multer');
const path = require('path');
const { body, query, validationResult } = require('express-validator');
const File = require('../models/File');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { authenticateToken, authorize, canModifyFile } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024 // 10MB
  },
  fileFilter: function (req, file, cb) {
    // Allow common document types
    const allowedTypes = /jpeg|jpg|png|gif|pdf|doc|docx|xls|xlsx|ppt|pptx|txt/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Invalid file type'));
    }
  }
});

// @desc    Create new file
// @route   POST /api/files
// @access  Private
router.post('/', authenticateToken, [
  body('departmentName')
    .isIn(['ELECTRICAL', 'MECHANICAL', 'CIVIL', 'BIOMEDICAL', 'IT', 'HVAC', 'PLUMBING', 'FIRE_SAFETY', 'ADMIN'])
    .withMessage('Please select a valid department'),
  body('departmentNumber')
    .trim()
    .notEmpty()
    .withMessage('Department number is required'),
  body('equipmentName')
    .trim()
    .isLength({ min: 2, max: 200 })
    .withMessage('Equipment name must be between 2 and 200 characters'),
  body('equipmentCategory')
    .isIn(['MEDICAL_EQUIPMENT', 'ELECTRICAL_EQUIPMENT', 'MECHANICAL_EQUIPMENT', 'IT_EQUIPMENT', 'HVAC_EQUIPMENT', 'SAFETY_EQUIPMENT', 'OTHER'])
    .withMessage('Please select a valid equipment category'),
  body('rsgName')
    .trim()
    .isLength({ min: 2, max: 200 })
    .withMessage('RSG name must be between 2 and 200 characters'),
  body('rsgNumber')
    .trim()
    .notEmpty()
    .withMessage('RSG number is required'),
  body('cmcNumber')
    .trim()
    .notEmpty()
    .withMessage('CMC number is required'),
  body('cmcStartDate')
    .isISO8601()
    .withMessage('Please provide a valid CMC start date'),
  body('cmcExpiryDate')
    .isISO8601()
    .withMessage('Please provide a valid CMC expiry date'),
  body('vendorCompany')
    .trim()
    .isLength({ min: 2, max: 200 })
    .withMessage('Vendor company name must be between 2 and 200 characters'),
  body('currentResponsibleOfficer')
    .isMongoId()
    .withMessage('Please select a valid responsible officer')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const {
    departmentName,
    departmentNumber,
    equipmentName,
    equipmentCategory,
    rsgName,
    rsgNumber,
    cmcNumber,
    cmcStartDate,
    cmcExpiryDate,
    vendorCompany,
    vendorContact,
    currentResponsibleOfficer,
    remarks,
    tags
  } = req.body;

  try {
    // Check for duplicate RSG or CMC numbers
    const existingFile = await File.findOne({
      $or: [
        { rsgNumber: rsgNumber.toUpperCase() },
        { cmcNumber: cmcNumber.toUpperCase() }
      ]
    });

    if (existingFile) {
      return res.status(400).json({
        success: false,
        message: existingFile.rsgNumber === rsgNumber.toUpperCase() ? 
          'RSG number already exists' : 'CMC number already exists'
      });
    }

    // Validate dates
    const startDate = new Date(cmcStartDate);
    const expiryDate = new Date(cmcExpiryDate);
    
    if (expiryDate <= startDate) {
      return res.status(400).json({
        success: false,
        message: 'CMC expiry date must be after start date'
      });
    }

    // Verify responsible officer exists
    const responsibleOfficer = await User.findById(currentResponsibleOfficer);
    if (!responsibleOfficer) {
      return res.status(400).json({
        success: false,
        message: 'Invalid responsible officer'
      });
    }

    // Generate unique file ID
    const fileCount = await File.countDocuments();
    const fileId = `SGPGIMS-${departmentName.substr(0, 3)}-${(fileCount + 1).toString().padStart(6, '0')}`;

    // Create file
    const file = await File.create({
      fileId,
      departmentName,
      departmentNumber,
      equipmentName,
      equipmentCategory,
      rsgName,
      rsgNumber: rsgNumber.toUpperCase(),
      cmcNumber: cmcNumber.toUpperCase(),
      cmcStartDate: startDate,
      cmcExpiryDate: expiryDate,
      vendorCompany,
      vendorContact: vendorContact || {},
      currentDepartment: departmentName,
      currentResponsibleOfficer,
      remarks,
      tags: tags || [],
      createdBy: req.user._id,
      lastUpdatedBy: req.user._id,
      fileMovements: [{
        toDepartment: departmentName,
        movedBy: req.user._id,
        remarks: 'Initial file creation'
      }]
    });

    // Populate the response
    await file.populate([
      { path: 'currentResponsibleOfficer', select: 'name employeeId email' },
      { path: 'createdBy', select: 'name employeeId' }
    ]);

    // Create notification for responsible officer
    if (currentResponsibleOfficer !== req.user._id.toString()) {
      await Notification.create({
        title: 'New File Assigned',
        message: `File ${fileId} for ${equipmentName} has been assigned to you`,
        type: 'UPDATE',
        recipient: currentResponsibleOfficer,
        relatedFile: file._id,
        priority: 'MEDIUM'
      });
    }

    res.status(201).json({
      success: true,
      message: 'File created successfully',
      data: { file }
    });

  } catch (error) {
    console.error('File creation error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating file'
    });
  }
}));

// @desc    Get all files with filtering and pagination
// @route   GET /api/files
// @access  Private
router.get('/', authenticateToken, [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('department').optional().isIn(['ELECTRICAL', 'MECHANICAL', 'CIVIL', 'BIOMEDICAL', 'IT', 'HVAC', 'PLUMBING', 'FIRE_SAFETY', 'ADMIN']),
  query('status').optional().isIn(['ACTIVE', 'PENDING', 'EXPIRED', 'RENEWAL_REQUIRED', 'CLOSED']),
  query('priority').optional().isIn(['GREEN', 'YELLOW', 'RED'])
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

  // Build filter object
  let filter = {};

  // Department filter
  if (req.query.department) {
    filter.currentDepartment = req.query.department;
  }

  // Status filter
  if (req.query.status) {
    filter.status = req.query.status;
  }

  // Priority filter
  if (req.query.priority) {
    filter.priority = req.query.priority;
  }

  // Search filters
  if (req.query.search) {
    const searchRegex = new RegExp(req.query.search, 'i');
    filter.$or = [
      { fileId: searchRegex },
      { rsgNumber: searchRegex },
      { cmcNumber: searchRegex },
      { equipmentName: searchRegex },
      { vendorCompany: searchRegex },
      { departmentNumber: searchRegex }
    ];
  }

  // Date range filters
  if (req.query.expiryStart && req.query.expiryEnd) {
    filter.cmcExpiryDate = {
      $gte: new Date(req.query.expiryStart),
      $lte: new Date(req.query.expiryEnd)
    };
  }

  // Archived filter
  filter.isArchived = req.query.archived === 'true';

  // Role-based access control
  if (req.user.role === 'ENGINEER' || req.user.role === 'VIEWER') {
    filter.$or = [
      { currentDepartment: req.user.department },
      { currentResponsibleOfficer: req.user._id },
      { createdBy: req.user._id }
    ];
  } else if (req.user.role === 'DEPARTMENT_HEAD') {
    filter.currentDepartment = req.user.department;
  }
  // ADMIN can see all files

  try {
    // Get total count for pagination
    const total = await File.countDocuments(filter);

    // Get files
    const files = await File.find(filter)
      .populate('currentResponsibleOfficer', 'name employeeId email department')
      .populate('createdBy', 'name employeeId')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    // Calculate pagination info
    const totalPages = Math.ceil(total / limit);
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;

    res.json({
      success: true,
      data: {
        files,
        pagination: {
          page,
          limit,
          total,
          totalPages,
          hasNextPage,
          hasPrevPage
        }
      }
    });

  } catch (error) {
    console.error('Get files error:', error);
    res.status(500).json({
      success: false,
      message: 'Error retrieving files'
    });
  }
}));

// @desc    Get file by ID
// @route   GET /api/files/:id
// @access  Private
router.get('/:id', authenticateToken, asyncHandler(async (req, res) => {
  try {
    const file = await File.findById(req.params.id)
      .populate('currentResponsibleOfficer', 'name employeeId email department post')
      .populate('createdBy', 'name employeeId department')
      .populate('lastUpdatedBy', 'name employeeId')
      .populate('fileMovements.movedBy', 'name employeeId department')
      .populate('attachments.uploadedBy', 'name employeeId');

    if (!file) {
      return res.status(404).json({
        success: false,
        message: 'File not found'
      });
    }

    // Check access permissions
    const hasAccess = 
      req.user.role === 'ADMIN' ||
      (req.user.role === 'DEPARTMENT_HEAD' && req.user.department === file.currentDepartment) ||
      file.currentResponsibleOfficer._id.toString() === req.user._id.toString() ||
      file.createdBy._id.toString() === req.user._id.toString() ||
      req.user.department === file.currentDepartment;

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to this file'
      });
    }

    res.json({
      success: true,
      data: { file }
    });

  } catch (error) {
    console.error('Get file error:', error);
    res.status(500).json({
      success: false,
      message: 'Error retrieving file'
    });
  }
}));

module.exports = router;