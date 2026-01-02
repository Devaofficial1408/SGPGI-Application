# SGPGIMS Project Instructions

This is the SGPGIMS Engineering File & Document Tracking System project.

## Project Structure
- `backend/` - Node.js Express API server
- `frontend/` - React application with Material-UI
- Database: MongoDB for document storage
- Authentication: JWT-based with role-based access
- Real-time: Socket.io for live notifications

## Key Features Implemented
- File tracking with RSG/CMC numbers
- Color-coded priority system (Red/Yellow/Green)
- Multi-user support with roles
- Advanced search functionality
- Automated email reminders
- Government-themed UI (India.gov.in style)

## Development Commands
- `npm run dev` - Start both frontend and backend
- `npm run server` - Start backend only
- `npm run client` - Start frontend only
- `npm run install-deps` - Install all dependencies

## Technology Stack
- Frontend: React 18, Material-UI, React Router, React Query
- Backend: Node.js, Express, MongoDB, Mongoose, JWT
- Real-time: Socket.io
- Email: Nodemailer
- Deployment: Ready for Heroku/Vercel/AWS

## Government Compliance
- India.gov.in themed design
- Accessibility features
- Audit trails
- Security best practices
- Multi-language support ready