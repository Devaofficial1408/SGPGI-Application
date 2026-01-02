const mongoose = require('mongoose');

const fileMovementSchema = new mongoose.Schema({
  fromDepartment: {
    type: String,
    enum: [
      'ELECTRICAL',
      'MECHANICAL', 
      'CIVIL',
      'BIOMEDICAL',
      'IT',
      'HVAC',
      'PLUMBING',
      'FIRE_SAFETY',
      'ADMIN'
    ]
  },
  toDepartment: {
    type: String,
    required: true,
    enum: [
      'ELECTRICAL',
      'MECHANICAL',
      'CIVIL', 
      'BIOMEDICAL',
      'IT',
      'HVAC',
      'PLUMBING',
      'FIRE_SAFETY',
      'ADMIN'
    ]
  },
  movedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  remarks: {
    type: String,
    trim: true,
    maxlength: [500, 'Remarks cannot exceed 500 characters']
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

const fileSchema = new mongoose.Schema({
  fileId: {
    type: String,
    required: [true, 'File ID is required'],
    unique: true,
    trim: true,
    uppercase: true
  },
  departmentName: {
    type: String,
    required: [true, 'Department name is required'],
    enum: {
      values: [
        'ELECTRICAL',
        'MECHANICAL',
        'CIVIL',
        'BIOMEDICAL', 
        'IT',
        'HVAC',
        'PLUMBING',
        'FIRE_SAFETY',
        'ADMIN'
      ],
      message: 'Please select a valid department'
    }
  },
  departmentNumber: {
    type: String,
    required: [true, 'Department number is required'],
    trim: true
  },
  equipmentName: {
    type: String,
    required: [true, 'Equipment name is required'],
    trim: true,
    maxlength: [200, 'Equipment name cannot exceed 200 characters']
  },
  equipmentCategory: {
    type: String,
    required: [true, 'Equipment category is required'],
    enum: {
      values: [
        'MEDICAL_EQUIPMENT',
        'ELECTRICAL_EQUIPMENT',
        'MECHANICAL_EQUIPMENT',
        'IT_EQUIPMENT',
        'HVAC_EQUIPMENT',
        'SAFETY_EQUIPMENT',
        'OTHER'
      ],
      message: 'Please select a valid equipment category'
    }
  },
  rsgName: {
    type: String,
    required: [true, 'RSG name is required'],
    trim: true,
    maxlength: [200, 'RSG name cannot exceed 200 characters']
  },
  rsgNumber: {
    type: String,
    required: [true, 'RSG number is required'],
    unique: true,
    trim: true,
    uppercase: true
  },
  cmcNumber: {
    type: String,
    required: [true, 'CMC number is required'],
    unique: true,
    trim: true,
    uppercase: true
  },
  cmcStartDate: {
    type: Date,
    required: [true, 'CMC start date is required']
  },
  cmcExpiryDate: {
    type: Date,
    required: [true, 'CMC expiry date is required'],
    validate: {
      validator: function(value) {
        return value > this.cmcStartDate;
      },
      message: 'CMC expiry date must be after start date'
    }
  },
  vendorCompany: {
    type: String,
    required: [true, 'Vendor company is required'],
    trim: true,
    maxlength: [200, 'Vendor company name cannot exceed 200 characters']
  },
  vendorContact: {
    phone: {
      type: String,
      trim: true,
      match: [/^[0-9]{10}$/, 'Please enter a valid 10-digit phone number']
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
    },
    address: {
      type: String,
      trim: true,
      maxlength: [500, 'Address cannot exceed 500 characters']
    }
  },
  currentDepartment: {
    type: String,
    required: [true, 'Current department is required'],
    enum: [
      'ELECTRICAL',
      'MECHANICAL',
      'CIVIL',
      'BIOMEDICAL',
      'IT',
      'HVAC',
      'PLUMBING',
      'FIRE_SAFETY',
      'ADMIN'
    ]
  },
  currentResponsibleOfficer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Current responsible officer is required']
  },
  status: {
    type: String,
    required: true,
    enum: {
      values: ['ACTIVE', 'PENDING', 'EXPIRED', 'RENEWAL_REQUIRED', 'CLOSED'],
      message: 'Please select a valid status'
    },
    default: 'ACTIVE'
  },
  priority: {
    type: String,
    enum: {
      values: ['GREEN', 'YELLOW', 'RED'],
      message: 'Please select a valid priority'
    },
    default: 'GREEN'
  },
  fileMovements: [fileMovementSchema],
  attachments: [{
    filename: String,
    originalName: String,
    path: String,
    size: Number,
    mimeType: String,
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  remarks: {
    type: String,
    trim: true,
    maxlength: [1000, 'Remarks cannot exceed 1000 characters']
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  lastUpdatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  slaBreachDate: {
    type: Date
  },
  isArchived: {
    type: Boolean,
    default: false
  },
  tags: [{
    type: String,
    trim: true
  }],
  lastReminderSent: {
    type: Date
  }
}, {
  timestamps: true
});

// Indexes for better search performance
fileSchema.index({ rsgNumber: 1 });
fileSchema.index({ cmcNumber: 1 });
fileSchema.index({ departmentNumber: 1 });
fileSchema.index({ fileId: 1 });
fileSchema.index({ currentDepartment: 1 });
fileSchema.index({ status: 1 });
fileSchema.index({ priority: 1 });
fileSchema.index({ cmcExpiryDate: 1 });
fileSchema.index({ equipmentName: 'text', rsgName: 'text', vendorCompany: 'text' });

// Virtual for days until expiry
fileSchema.virtual('daysUntilExpiry').get(function() {
  const now = new Date();
  const expiry = new Date(this.cmcExpiryDate);
  const diffTime = expiry - now;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

// Virtual for formatted department name
fileSchema.virtual('departmentFormatted').get(function() {
  return this.departmentName.replace(/_/g, ' ').toLowerCase()
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
});

// Update priority based on CMC expiry date
fileSchema.methods.updatePriority = function() {
  const now = new Date();
  const expiryDate = new Date(this.cmcExpiryDate);
  const daysToExpiry = Math.ceil((expiryDate - now) / (1000 * 60 * 60 * 24));
  
  if (daysToExpiry < 0) {
    this.priority = 'RED';
    this.status = 'EXPIRED';
  } else if (daysToExpiry <= 7) {
    this.priority = 'RED';
    this.status = 'RENEWAL_REQUIRED';
  } else if (daysToExpiry <= 30) {
    this.priority = 'YELLOW';
  } else {
    this.priority = 'GREEN';
  }
  
  return this;
};

// Pre-save middleware to update priority
fileSchema.pre('save', function(next) {
  this.updatePriority();
  next();
});

// Static method to get files by priority
fileSchema.statics.getFilesByPriority = function(priority) {
  return this.find({ priority })
    .populate('currentResponsibleOfficer', 'name email employeeId')
    .populate('createdBy', 'name employeeId')
    .sort({ cmcExpiryDate: 1 });
};

// Static method to get expiring files
fileSchema.statics.getExpiringFiles = function(days = 30) {
  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + days);
  
  return this.find({
    cmcExpiryDate: { $lte: futureDate },
    status: { $ne: 'EXPIRED' }
  })
  .populate('currentResponsibleOfficer', 'name email employeeId')
  .sort({ cmcExpiryDate: 1 });
};

module.exports = mongoose.model('File', fileSchema);