const nodemailer = require('nodemailer');

class EmailService {
  constructor() {
    this.transporter = this.createTransporter();
  }

  createTransporter() {
    return nodemailer.createTransporter({
      host: process.env.EMAIL_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.EMAIL_PORT) || 587,
      secure: false, // true for 465, false for other ports
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });
  }

  async sendEmail(to, subject, html, text = null) {
    try {
      if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        console.log('Email not configured. Skipping email send.');
        return { success: false, message: 'Email not configured' };
      }

      const mailOptions = {
        from: `SGPGIMS System <${process.env.EMAIL_USER}>`,
        to,
        subject,
        html,
        text: text || this.stripHtml(html)
      };

      const info = await this.transporter.sendMail(mailOptions);
      console.log('Email sent successfully:', info.messageId);
      
      return { 
        success: true, 
        messageId: info.messageId 
      };
    } catch (error) {
      console.error('Email send error:', error);
      return { 
        success: false, 
        error: error.message 
      };
    }
  }

  // Strip HTML tags for plain text version
  stripHtml(html) {
    return html.replace(/<[^>]*>/g, '');
  }

  // Generate HTML template for file reminder
  generateFileReminderTemplate(file, user) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>File Reminder - SGPGIMS</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
          }
          .header {
            background: linear-gradient(135deg, #FF6600, #0066CC);
            color: white;
            padding: 20px;
            text-align: center;
            border-radius: 8px 8px 0 0;
          }
          .content {
            background: #f9f9f9;
            padding: 20px;
            border: 1px solid #ddd;
          }
          .footer {
            background: #333;
            color: white;
            padding: 15px;
            text-align: center;
            border-radius: 0 0 8px 8px;
            font-size: 14px;
          }
          .file-details {
            background: white;
            padding: 15px;
            margin: 15px 0;
            border-left: 4px solid #FF6600;
            border-radius: 4px;
          }
          .priority-red {
            border-left-color: #dc3545;
          }
          .priority-yellow {
            border-left-color: #ffc107;
          }
          .priority-green {
            border-left-color: #28a745;
          }
          .btn {
            display: inline-block;
            padding: 10px 20px;
            background: #0066CC;
            color: white;
            text-decoration: none;
            border-radius: 5px;
            margin: 10px 0;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>🏥 SGPGIMS</h1>
          <h2>Engineering File Reminder</h2>
        </div>
        
        <div class="content">
          <p>Dear ${user.name},</p>
          
          <p>This is a reminder regarding a file assigned to you that requires attention.</p>
          
          <div class="file-details priority-${file.priority.toLowerCase()}">
            <h3>📁 File Details</h3>
            <p><strong>File ID:</strong> ${file.fileId}</p>
            <p><strong>Equipment:</strong> ${file.equipmentName}</p>
            <p><strong>RSG Number:</strong> ${file.rsgNumber}</p>
            <p><strong>CMC Number:</strong> ${file.cmcNumber}</p>
            <p><strong>Department:</strong> ${file.departmentFormatted}</p>
            <p><strong>CMC Expiry:</strong> ${new Date(file.cmcExpiryDate).toLocaleDateString('en-IN')}</p>
            <p><strong>Days Until Expiry:</strong> ${file.daysUntilExpiry}</p>
            <p><strong>Priority:</strong> 
              <span style="color: ${file.priority === 'RED' ? '#dc3545' : file.priority === 'YELLOW' ? '#ffc107' : '#28a745'}">
                ${file.priority === 'RED' ? '🔴 HIGH' : file.priority === 'YELLOW' ? '🟡 MEDIUM' : '🟢 LOW'}
              </span>
            </p>
          </div>
          
          <p>Please log into the SGPGIMS system to review and update this file.</p>
          
          <a href="${process.env.CLIENT_URL}/files/${file._id}" class="btn">View File Details</a>
          
          <p><strong>Note:</strong> This is an automated reminder sent every 7 days for pending files.</p>
        </div>
        
        <div class="footer">
          <p>SGPGIMS Engineering File & Document Tracking System</p>
          <p>© ${new Date().getFullYear()} Sanjay Gandhi Post Graduate Institute of Medical Sciences</p>
          <p>This is an automated email. Please do not reply to this message.</p>
        </div>
      </body>
      </html>
    `;
  }

  // Generate HTML template for CMC expiry warning
  generateExpiryWarningTemplate(file, user, daysUntilExpiry) {
    const urgencyLevel = daysUntilExpiry <= 3 ? 'CRITICAL' : daysUntilExpiry <= 7 ? 'HIGH' : 'MEDIUM';
    const urgencyColor = daysUntilExpiry <= 3 ? '#dc3545' : daysUntilExpiry <= 7 ? '#fd7e14' : '#ffc107';
    
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>CMC Expiry Warning - SGPGIMS</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
          }
          .header {
            background: linear-gradient(135deg, #dc3545, #fd7e14);
            color: white;
            padding: 20px;
            text-align: center;
            border-radius: 8px 8px 0 0;
          }
          .content {
            background: #f9f9f9;
            padding: 20px;
            border: 1px solid #ddd;
          }
          .warning-box {
            background: ${urgencyColor}22;
            border: 2px solid ${urgencyColor};
            padding: 15px;
            margin: 15px 0;
            border-radius: 8px;
            text-align: center;
          }
          .footer {
            background: #333;
            color: white;
            padding: 15px;
            text-align: center;
            border-radius: 0 0 8px 8px;
            font-size: 14px;
          }
          .file-details {
            background: white;
            padding: 15px;
            margin: 15px 0;
            border-left: 4px solid ${urgencyColor};
            border-radius: 4px;
          }
          .btn {
            display: inline-block;
            padding: 10px 20px;
            background: #dc3545;
            color: white;
            text-decoration: none;
            border-radius: 5px;
            margin: 10px 0;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>⚠️ URGENT: CMC EXPIRY WARNING</h1>
          <h2>SGPGIMS Engineering System</h2>
        </div>
        
        <div class="content">
          <div class="warning-box">
            <h2 style="color: ${urgencyColor}; margin: 0;">
              ${urgencyLevel} PRIORITY
            </h2>
            <h3 style="margin: 10px 0;">CMC expires in ${daysUntilExpiry} day${daysUntilExpiry !== 1 ? 's' : ''}!</h3>
          </div>
          
          <p>Dear ${user.name},</p>
          
          <p>The CMC (Comprehensive Maintenance Contract) for the following equipment is about to expire and requires immediate attention.</p>
          
          <div class="file-details">
            <h3>🚨 Equipment Details</h3>
            <p><strong>File ID:</strong> ${file.fileId}</p>
            <p><strong>Equipment:</strong> ${file.equipmentName}</p>
            <p><strong>RSG Number:</strong> ${file.rsgNumber}</p>
            <p><strong>CMC Number:</strong> ${file.cmcNumber}</p>
            <p><strong>Vendor:</strong> ${file.vendorCompany}</p>
            <p><strong>Current Department:</strong> ${file.departmentFormatted}</p>
            <p><strong>CMC Expiry Date:</strong> 
              <span style="color: ${urgencyColor}; font-weight: bold;">
                ${new Date(file.cmcExpiryDate).toLocaleDateString('en-IN')}
              </span>
            </p>
            <p><strong>Days Remaining:</strong> 
              <span style="color: ${urgencyColor}; font-weight: bold; font-size: 18px;">
                ${daysUntilExpiry}
              </span>
            </p>
          </div>
          
          <p><strong>Required Actions:</strong></p>
          <ul>
            <li>Contact the vendor to initiate renewal process</li>
            <li>Review and update contract terms if necessary</li>
            <li>Ensure continuous maintenance coverage</li>
            <li>Update the file status in the system</li>
          </ul>
          
          <a href="${process.env.CLIENT_URL}/files/${file._id}" class="btn">Take Action Now</a>
          
          <p><strong>Important:</strong> Equipment without valid CMC may not be covered for maintenance and repairs. Please take immediate action to avoid service interruption.</p>
        </div>
        
        <div class="footer">
          <p>SGPGIMS Engineering File & Document Tracking System</p>
          <p>© ${new Date().getFullYear()} Sanjay Gandhi Post Graduate Institute of Medical Sciences</p>
          <p>For urgent assistance, contact: engineering@sgpgims.ac.in</p>
        </div>
      </body>
      </html>
    `;
  }

  // Send file reminder email
  async sendFileReminder(file, user) {
    const subject = `File Reminder: ${file.fileId} - ${file.equipmentName}`;
    const html = this.generateFileReminderTemplate(file, user);
    
    return await this.sendEmail(user.email, subject, html);
  }

  // Send CMC expiry warning email
  async sendExpiryWarning(file, user, daysUntilExpiry) {
    const urgency = daysUntilExpiry <= 3 ? 'URGENT' : daysUntilExpiry <= 7 ? 'IMPORTANT' : '';
    const subject = `${urgency} CMC Expiry Warning: ${file.equipmentName} (${daysUntilExpiry} days)`;
    const html = this.generateExpiryWarningTemplate(file, user, daysUntilExpiry);
    
    return await this.sendEmail(user.email, subject, html);
  }

  // Send welcome email to new user
  async sendWelcomeEmail(user, temporaryPassword = null) {
    const subject = 'Welcome to SGPGIMS Engineering System';
    const html = `
      <h2>Welcome to SGPGIMS Engineering File & Document Tracking System</h2>
      <p>Dear ${user.name},</p>
      <p>Your account has been created successfully with the following details:</p>
      <ul>
        <li><strong>Employee ID:</strong> ${user.employeeId}</li>
        <li><strong>Email:</strong> ${user.email}</li>
        <li><strong>Department:</strong> ${user.departmentFormatted}</li>
        <li><strong>Role:</strong> ${user.role}</li>
      </ul>
      ${temporaryPassword ? `<p><strong>Temporary Password:</strong> ${temporaryPassword}</p>
      <p>Please change your password after first login.</p>` : ''}
      <p>Access the system at: <a href="${process.env.CLIENT_URL}">${process.env.CLIENT_URL}</a></p>
      <p>Best regards,<br>SGPGIMS Engineering Team</p>
    `;
    
    return await this.sendEmail(user.email, subject, html);
  }

  // Test email configuration
  async testEmailConfig() {
    try {
      await this.transporter.verify();
      return { success: true, message: 'Email configuration is valid' };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
}

module.exports = new EmailService();