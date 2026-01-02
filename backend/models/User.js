const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  employeeId: {
    type: String,
    required: [true, 'Employee ID is required'],
    unique: true,
    trim: true,
    uppercase: true
  },
  department: {
    type: String,
    required: [true, 'Department is required'],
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
  post: {
    type: String,
    required: [true, 'Post is required'],
    enum: {
      values: [
        'JUNIOR_ENGINEER',
        'ASSISTANT_ENGINEER',
        'EXECUTIVE_ENGINEER',
        'SUPERINTENDENT_ENGINEER',
        'CHIEF_ENGINEER',
        'ADMIN'
      ],
      message: 'Please select a valid post'
    }
  },
  role: {
    type: String,
    required: true,
    enum: {
      values: ['ADMIN', 'DEPARTMENT_HEAD', 'ENGINEER', 'VIEWER'],
      message: 'Please select a valid role'
    },
    default: 'ENGINEER'
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters']
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: {
    type: Date
  },
  profilePicture: {
    type: String,
    default: null
  },
  phoneNumber: {
    type: String,
    trim: true,
    match: [/^[0-9]{10}$/, 'Please enter a valid 10-digit phone number']
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  resetPasswordToken: String,
  resetPasswordExpire: Date
}, {
  timestamps: true
});

// Index for better performance
userSchema.index({ email: 1 });
userSchema.index({ employeeId: 1 });
userSchema.index({ department: 1 });

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    return next();
  }
  
  try {
    const salt = await bcrypt.genSalt(parseInt(process.env.BCRYPT_ROUNDS) || 10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Remove password from JSON output
userSchema.methods.toJSON = function() {
  const user = this.toObject();
  delete user.password;
  delete user.resetPasswordToken;
  delete user.resetPasswordExpire;
  return user;
};

// Get user's display name
userSchema.virtual('displayName').get(function() {
  return `${this.name} (${this.employeeId})`;
});

// Get formatted department name
userSchema.virtual('departmentFormatted').get(function() {
  return this.department.replace(/_/g, ' ').toLowerCase()
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
});

// Get formatted post name
userSchema.virtual('postFormatted').get(function() {
  return this.post.replace(/_/g, ' ').toLowerCase()
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
});

module.exports = mongoose.model('User', userSchema);