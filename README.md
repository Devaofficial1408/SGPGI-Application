# SGPGIMS Engineering File & Document Tracking System

A comprehensive web application for tracking engineering files and documents within SGPGIMS, featuring real-time updates, automated reminders, and government-grade security.

## 🚀 Features

- **File & Document Management**: Complete tracking of engineering files with metadata
- **Search & Filters**: Advanced search by RSG number, CMC number, department
- **Color-Based Priority System**: Visual indicators (🔴 Red, 🟡 Yellow, 🟢 Green)
- **Automated Reminders**: Email and in-app notifications every 7 days
- **Multi-User Support**: Role-based access control for different user types
- **Real-time Updates**: Live notifications using Socket.io
- **Mobile Responsive**: PWA support for mobile devices
- **Government Theme**: UI inspired by India.gov.in

## 🏗️ Architecture

### Frontend (React)
- React 18 with TypeScript
- Material-UI for components
- React Router for navigation
- React Query for state management
- PWA support for mobile usage

### Backend (Node.js)
- Express.js REST API
- MongoDB with Mongoose
- JWT authentication
- Socket.io for real-time features
- Automated email reminders
- File upload support

### Database
- MongoDB for document storage
- Indexed collections for fast search
- Audit trail for all actions

## 📦 Installation

1. **Clone and setup:**
   ```bash
   git clone <repository-url>
   cd sgpgims-tracking-system
   npm run install-deps
   ```

2. **Environment Setup:**
   Copy `.env.example` to `.env` in backend folder and configure:
   ```
   MONGODB_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASS=your_email_password
   ```

3. **Run Development:**
   ```bash
   npm run dev
   ```

## 🔧 Usage

1. **Admin Setup:**
   - First user registered becomes admin
   - Create departments and user accounts
   - Configure email settings

2. **File Management:**
   - Create files with RSG, CMC details
   - Track movement between departments
   - Update status and add remarks

3. **Search & Monitor:**
   - Use advanced filters to find files
   - Monitor priority indicators
   - Receive automated reminders

## 🚀 Deployment

### Web Deployment
- Frontend: Deploy to Vercel/Netlify
- Backend: Deploy to Heroku/AWS/DigitalOcean
- Database: MongoDB Atlas

### Mobile (PWA)
- Access via web browser
- "Add to Home Screen" for app-like experience
- Offline support for viewing

### Android App (Future)
- React Native version planned
- Native push notifications
- QR code scanning

## 👥 User Roles

- **Admin**: Full system access, user management
- **Department Head**: Department oversight, approvals
- **Engineer**: File creation and updates
- **Viewer**: Read-only access for auditing

## 🔐 Security Features

- JWT-based authentication
- Role-based authorization
- Rate limiting
- Input validation
- Audit logging
- HTTPS enforcement

## 📱 Mobile Features

- Responsive design
- Touch-friendly interface
- Offline viewing
- Push notifications (PWA)
- Camera integration for document capture

## 🎨 Theme

The application follows the India.gov.in design guidelines:
- Orange and blue color scheme
- Accessible typography
- Government-standard layouts
- Hindi/English language support

## 📊 Key Metrics Tracked

- File processing times
- Department workload
- SLA compliance
- User activity
- System performance

## 🔄 Automated Features

- **7-day reminders** for pending files
- **Priority color updates** based on expiry
- **Email notifications** for stakeholders
- **Audit trail** for all actions
- **Data backup** scheduling

## 📞 Support

For support and queries:
- Email: support@sgpgims.ac.in
- Internal Help Desk: Extension 1234

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

**Built for SGPGIMS Engineering Department** 
*Empowering Digital India initiatives in healthcare infrastructure*
