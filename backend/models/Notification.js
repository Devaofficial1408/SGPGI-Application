const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Notification title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  message: {
    type: String,
    required: [true, 'Notification message is required'],
    trim: true,
    maxlength: [1000, 'Message cannot exceed 1000 characters']
  },
  type: {
    type: String,
    required: [true, 'Notification type is required'],
    enum: {
      values: ['REMINDER', 'ALERT', 'UPDATE', 'EXPIRY_WARNING', 'SLA_BREACH', 'FILE_TRANSFER', 'SYSTEM'],
      message: 'Please select a valid notification type'
    }
  },
  recipient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Notification recipient is required']
  },
  relatedFile: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'File'
  },
  data: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  isRead: {
    type: Boolean,
    default: false
  },
  isEmailSent: {
    type: Boolean,
    default: false
  },
  emailSentAt: {
    type: Date
  },
  priority: {
    type: String,
    enum: {
      values: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
      message: 'Please select a valid priority'
    },
    default: 'MEDIUM'
  },
  category: {
    type: String,
    enum: {
      values: ['OPERATIONAL', 'COMPLIANCE', 'MAINTENANCE', 'SECURITY', 'SYSTEM'],
      message: 'Please select a valid category'
    },
    default: 'OPERATIONAL'
  },
  readAt: {
    type: Date
  },
  actionRequired: {
    type: Boolean,
    default: false
  },
  actionTaken: {
    type: Boolean,
    default: false
  },
  actionTakenAt: {
    type: Date
  },
  expiresAt: {
    type: Date
  }
}, {
  timestamps: true
});

// Indexes for better performance
notificationSchema.index({ recipient: 1, isRead: 1 });
notificationSchema.index({ type: 1 });
notificationSchema.index({ priority: 1 });
notificationSchema.index({ createdAt: -1 });
notificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Virtual for notification age
notificationSchema.virtual('age').get(function() {
  const now = new Date();
  const created = new Date(this.createdAt);
  const diffTime = now - created;
  const diffHours = Math.floor(diffTime / (1000 * 60 * 60));
  
  if (diffHours < 1) {
    const diffMinutes = Math.floor(diffTime / (1000 * 60));
    return `${diffMinutes} minute${diffMinutes !== 1 ? 's' : ''} ago`;
  } else if (diffHours < 24) {
    return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
  } else {
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
  }
});

// Method to mark notification as read
notificationSchema.methods.markAsRead = function() {
  this.isRead = true;
  this.readAt = new Date();
  return this.save();
};

// Method to mark action as taken
notificationSchema.methods.markActionTaken = function() {
  this.actionTaken = true;
  this.actionTakenAt = new Date();
  return this.save();
};

// Static method to create reminder notification
notificationSchema.statics.createReminder = function(recipientId, fileId, message) {
  return this.create({
    title: 'File Reminder',
    message,
    type: 'REMINDER',
    recipient: recipientId,
    relatedFile: fileId,
    priority: 'MEDIUM',
    actionRequired: true,
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
  });
};

// Static method to create expiry warning
notificationSchema.statics.createExpiryWarning = function(recipientId, fileId, daysUntilExpiry) {
  const priority = daysUntilExpiry <= 3 ? 'CRITICAL' : daysUntilExpiry <= 7 ? 'HIGH' : 'MEDIUM';
  
  return this.create({
    title: 'CMC Expiry Warning',
    message: `CMC expires in ${daysUntilExpiry} day${daysUntilExpiry !== 1 ? 's' : ''}`,
    type: 'EXPIRY_WARNING',
    recipient: recipientId,
    relatedFile: fileId,
    priority,
    category: 'COMPLIANCE',
    actionRequired: true,
    data: { daysUntilExpiry },
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
  });
};

// Static method to create file transfer notification
notificationSchema.statics.createFileTransfer = function(recipientId, fileId, fromDept, toDept) {
  return this.create({
    title: 'File Transfer',
    message: `File transferred from ${fromDept} to ${toDept}`,
    type: 'FILE_TRANSFER',
    recipient: recipientId,
    relatedFile: fileId,
    priority: 'MEDIUM',
    data: { fromDepartment: fromDept, toDepartment: toDept },
    expiresAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000) // 14 days
  });
};

// Static method to get unread notifications count
notificationSchema.statics.getUnreadCount = function(userId) {
  return this.countDocuments({ recipient: userId, isRead: false });
};

// Static method to get recent notifications
notificationSchema.statics.getRecent = function(userId, limit = 10) {
  return this.find({ recipient: userId })
    .populate('relatedFile', 'fileId rsgNumber equipmentName')
    .sort({ createdAt: -1 })
    .limit(limit);
};

module.exports = mongoose.model('Notification', notificationSchema);