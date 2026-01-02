const cron = require('node-cron');
const File = require('../models/File');
const User = require('../models/User');
const Notification = require('../models/Notification');
const emailService = require('../utils/emailService');

class ReminderJob {
  constructor() {
    this.init();
  }

  init() {
    console.log('📅 Initializing reminder job scheduler...');

    // Run every day at 9:00 AM
    cron.schedule('0 9 * * *', () => {
      this.runDailyChecks();
    });

    // Run every hour to update priorities
    cron.schedule('0 * * * *', () => {
      this.updateFilePriorities();
    });

    // Run every 7 days for reminders (Sundays at 10:00 AM)
    cron.schedule('0 10 * * 0', () => {
      this.sendWeeklyReminders();
    });

    console.log('✅ Reminder jobs scheduled successfully');
  }

  async runDailyChecks() {
    console.log('🔄 Running daily checks...');
    
    try {
      await this.checkExpiringCMCs();
      await this.updateOverdueFiles();
      console.log('✅ Daily checks completed successfully');
    } catch (error) {
      console.error('❌ Error in daily checks:', error);
    }
  }

  async updateFilePriorities() {
    try {
      console.log('🔄 Updating file priorities...');
      
      const files = await File.find({ 
        status: { $in: ['ACTIVE', 'PENDING'] },
        isArchived: false 
      });

      for (const file of files) {
        const oldPriority = file.priority;
        file.updatePriority();
        
        if (oldPriority !== file.priority) {
          await file.save();
          console.log(`📊 Updated priority for ${file.fileId}: ${oldPriority} → ${file.priority}`);
        }
      }

      console.log(`✅ Updated priorities for ${files.length} files`);
    } catch (error) {
      console.error('❌ Error updating file priorities:', error);
    }
  }

  async checkExpiringCMCs() {
    try {
      console.log('⏰ Checking for expiring CMCs...');

      // Get files expiring in the next 30 days
      const expiringFiles = await File.getExpiringFiles(30);

      for (const file of expiringFiles) {
        const daysUntilExpiry = Math.ceil(
          (new Date(file.cmcExpiryDate) - new Date()) / (1000 * 60 * 60 * 24)
        );

        // Send warnings for files expiring in 30, 7, 3, and 1 day(s)
        const warningDays = [30, 7, 3, 1];
        
        if (warningDays.includes(daysUntilExpiry)) {
          await this.sendExpiryWarning(file, daysUntilExpiry);
        }

        // Mark as expired if past expiry date
        if (daysUntilExpiry < 0 && file.status !== 'EXPIRED') {
          file.status = 'EXPIRED';
          file.priority = 'RED';
          await file.save();
          
          console.log(`🔴 Marked ${file.fileId} as EXPIRED`);
        }
      }

      console.log(`⏰ Checked ${expiringFiles.length} expiring files`);
    } catch (error) {
      console.error('❌ Error checking expiring CMCs:', error);
    }
  }

  async sendExpiryWarning(file, daysUntilExpiry) {
    try {
      // Get responsible officer
      const responsibleOfficer = await User.findById(file.currentResponsibleOfficer);
      
      if (!responsibleOfficer) {
        console.log(`⚠️ No responsible officer found for file ${file.fileId}`);
        return;
      }

      // Create notification
      await Notification.createExpiryWarning(
        responsibleOfficer._id,
        file._id,
        daysUntilExpiry
      );

      // Send email
      await emailService.sendExpiryWarning(file, responsibleOfficer, daysUntilExpiry);

      console.log(`📧 Sent expiry warning for ${file.fileId} to ${responsibleOfficer.email}`);

    } catch (error) {
      console.error(`❌ Error sending expiry warning for ${file.fileId}:`, error);
    }
  }

  async sendWeeklyReminders() {
    try {
      console.log('📬 Sending weekly reminders...');

      const pendingFiles = await File.find({
        status: 'PENDING',
        isArchived: false,
        $or: [
          { lastReminderSent: { $exists: false } },
          { 
            lastReminderSent: { 
              $lte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) 
            } 
          }
        ]
      }).populate('currentResponsibleOfficer', 'name email employeeId');

      for (const file of pendingFiles) {
        if (file.currentResponsibleOfficer) {
          // Create notification
          await Notification.createReminder(
            file.currentResponsibleOfficer._id,
            file._id,
            `Weekly reminder: File ${file.fileId} for ${file.equipmentName} requires attention`
          );

          // Send email
          await emailService.sendFileReminder(file, file.currentResponsibleOfficer);

          // Update last reminder sent
          file.lastReminderSent = new Date();
          await file.save();

          console.log(`📧 Sent weekly reminder for ${file.fileId} to ${file.currentResponsibleOfficer.email}`);
        }
      }

      console.log(`📬 Sent weekly reminders for ${pendingFiles.length} files`);
    } catch (error) {
      console.error('❌ Error sending weekly reminders:', error);
    }
  }

  async updateOverdueFiles() {
    try {
      console.log('⏰ Checking for overdue files...');

      const overdueDate = new Date();
      overdueDate.setDate(overdueDate.getDate() - parseInt(process.env.SLA_CRITICAL_DAYS || 7));

      const overdueFiles = await File.find({
        status: 'PENDING',
        createdAt: { $lt: overdueDate },
        slaBreachDate: { $exists: false }
      });

      for (const file of overdueFiles) {
        file.slaBreachDate = new Date();
        file.priority = 'RED';
        await file.save();

        // Notify responsible officer and their department head
        const responsibleOfficer = await User.findById(file.currentResponsibleOfficer);
        const departmentHead = await User.findOne({
          department: file.currentDepartment,
          role: 'DEPARTMENT_HEAD'
        });

        if (responsibleOfficer) {
          await Notification.create({
            title: 'SLA Breach Alert',
            message: `File ${file.fileId} has breached SLA timeline`,
            type: 'SLA_BREACH',
            recipient: responsibleOfficer._id,
            relatedFile: file._id,
            priority: 'CRITICAL'
          });
        }

        if (departmentHead) {
          await Notification.create({
            title: 'SLA Breach - Department Alert',
            message: `File ${file.fileId} in your department has breached SLA`,
            type: 'SLA_BREACH',
            recipient: departmentHead._id,
            relatedFile: file._id,
            priority: 'CRITICAL'
          });
        }

        console.log(`🔴 Marked ${file.fileId} as SLA breached`);
      }

      console.log(`⏰ Processed ${overdueFiles.length} overdue files`);
    } catch (error) {
      console.error('❌ Error updating overdue files:', error);
    }
  }

  // Manual trigger for testing
  async runManualCheck() {
    console.log('🔧 Running manual reminder check...');
    await this.runDailyChecks();
    await this.sendWeeklyReminders();
  }

  // Get next scheduled run times
  getScheduleInfo() {
    return {
      dailyChecks: '09:00 AM every day',
      priorityUpdates: 'Every hour',
      weeklyReminders: '10:00 AM every Sunday',
      timezone: 'Server timezone'
    };
  }
}

// Initialize and export
const reminderJob = new ReminderJob();

module.exports = reminderJob;