const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Verify JWT token
const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access token required'
      });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Get user from token
    const user = await User.findById(decoded.id).select('-password');
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid token - user not found'
      });
    }

    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Account is deactivated'
      });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expired'
      });
    }
    
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token'
      });
    }

    console.error('Auth middleware error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error in authentication'
    });
  }
};

// Role-based authorization
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required role: ${roles.join(' or ')}`
      });
    }

    next();
  };
};

// Check if user is admin
const adminOnly = (req, res, next) => {
  if (!req.user || req.user.role !== 'ADMIN') {
    return res.status(403).json({
      success: false,
      message: 'Admin access required'
    });
  }
  next();
};

// Check if user can modify file (owner, department head, or admin)
const canModifyFile = async (req, res, next) => {
  try {
    const File = require('../models/File');
    const fileId = req.params.id || req.body.fileId;
    
    if (!fileId) {
      return res.status(400).json({
        success: false,
        message: 'File ID required'
      });
    }

    const file = await File.findById(fileId);
    
    if (!file) {
      return res.status(404).json({
        success: false,
        message: 'File not found'
      });
    }

    // Admin can modify any file
    if (req.user.role === 'ADMIN') {
      req.file = file;
      return next();
    }

    // Department head can modify files in their department
    if (req.user.role === 'DEPARTMENT_HEAD' && 
        req.user.department === file.currentDepartment) {
      req.file = file;
      return next();
    }

    // Current responsible officer can modify
    if (file.currentResponsibleOfficer.toString() === req.user._id.toString()) {
      req.file = file;
      return next();
    }

    // File creator can modify
    if (file.createdBy.toString() === req.user._id.toString()) {
      req.file = file;
      return next();
    }

    return res.status(403).json({
      success: false,
      message: 'You do not have permission to modify this file'
    });
    
  } catch (error) {
    console.error('File authorization error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error in file authorization'
    });
  }
};

// Department access control
const departmentAccess = (req, res, next) => {
  const { department } = req.query;
  
  // Admin can access all departments
  if (req.user.role === 'ADMIN') {
    return next();
  }
  
  // Users can only access their own department unless specifically authorized
  if (department && department !== req.user.department) {
    return res.status(403).json({
      success: false,
      message: 'Access denied to this department'
    });
  }
  
  next();
};

module.exports = {
  authenticateToken,
  authorize,
  adminOnly,
  canModifyFile,
  departmentAccess
};