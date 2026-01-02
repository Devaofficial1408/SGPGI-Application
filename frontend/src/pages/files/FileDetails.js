import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  Chip,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  IconButton,
  Tooltip,
  Fab,
  Timeline,
  TimelineItem,
  TimelineSeparator,
  TimelineConnector,
  TimelineContent,
  TimelineDot
} from '@mui/material';
import {
  ArrowBack,
  Edit,
  Delete,
  Print,
  FileDownload,
  Share,
  History,
  Assignment,
  Business,
  Person,
  CalendarToday,
  Phone,
  Email,
  LocationOn,
  Build,
  Engineering,
  Notifications,
  Warning,
  CheckCircle,
  Error,
  Info,
  Send,
  Refresh
} from '@mui/icons-material';

import { useAuth } from '../../context/AuthContext';

const FileDetails = () => {
  const { fileId } = useParams();
  const navigate = useNavigate();
  const { user, hasPermission } = useAuth();
  
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [movementHistory, setMovementHistory] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [transferDialogOpen, setTransferDialogOpen] = useState(false);
  const [notificationDialogOpen, setNotificationDialogOpen] = useState(false);
  const [transferData, setTransferData] = useState({
    newOfficer: '',
    department: '',
    remarks: ''
  });
  const [notificationData, setNotificationData] = useState({
    type: '',
    message: '',
    priority: 'MEDIUM'
  });

  // Mock data for demonstration
  const mockFile = {
    _id: fileId,
    fileId: 'SGPGIMS-ELE-000001',
    departmentName: 'ELECTRICAL',
    equipmentName: 'MRI Scanner - 1.5T Philips Achieva',
    equipmentType: 'Diagnostic Equipment',
    equipmentModel: 'Achieva 1.5T',
    equipmentSerialNumber: 'PHI-MRI-001',
    rsgNumber: 'RSG001',
    cmcNumber: 'CMC001',
    vendorCompany: 'Siemens Healthcare',
    vendorContact: {
      person: 'John Smith',
      phone: '+91-9876543210',
      email: 'john.smith@siemens-healthineers.com'
    },
    cmcStartDate: '2024-01-01',
    cmcExpiryDate: '2024-12-31',
    cmcAmount: 500000,
    priority: 'GREEN',
    status: 'ACTIVE',
    installationLocation: 'Radiology Department - Room 101',
    currentResponsibleOfficer: {
      _id: 'officer1',
      name: 'Dr. Rajesh Kumar',
      employeeId: 'EMP001',
      email: 'rajesh.kumar@sgpgims.in',
      phone: '+91-9876543210',
      department: 'ELECTRICAL'
    },
    description: 'High-field MRI scanner for advanced diagnostic imaging. Used for neurological, orthopedic, and cardiac imaging procedures.',
    technicalSpecifications: {
      powerRating: '50 kW',
      voltage: '415V',
      frequency: '50 Hz',
      dimensions: '4m x 3m x 2.5m',
      weight: '5000 kg'
    },
    safetyRequirements: [
      'Regular calibration every 6 months',
      'Daily quality assurance checks',
      'Monthly preventive maintenance',
      'Annual safety certification'
    ],
    documents: [
      { name: 'Installation Certificate', url: '/docs/install-cert.pdf' },
      { name: 'CMC Agreement', url: '/docs/cmc-agreement.pdf' },
      { name: 'User Manual', url: '/docs/user-manual.pdf' },
      { name: 'Safety Certificate', url: '/docs/safety-cert.pdf' }
    ],
    createdAt: '2024-01-15T10:30:00Z',
    updatedAt: '2024-01-20T15:45:00Z'
  };

  const mockMovementHistory = [
    {
      _id: '1',
      fromOfficer: { name: 'Dr. Priya Sharma', employeeId: 'EMP002' },
      toOfficer: { name: 'Dr. Rajesh Kumar', employeeId: 'EMP001' },
      transferDate: '2024-01-15T10:30:00Z',
      remarks: 'Transferred for routine maintenance oversight',
      transferredBy: { name: 'Admin User', employeeId: 'ADMIN001' }
    },
    {
      _id: '2',
      fromOfficer: { name: 'Dr. Amit Singh', employeeId: 'EMP003' },
      toOfficer: { name: 'Dr. Priya Sharma', employeeId: 'EMP002' },
      transferDate: '2024-01-01T09:00:00Z',
      remarks: 'Initial assignment for equipment commissioning',
      transferredBy: { name: 'System', employeeId: 'SYSTEM' }
    }
  ];

  const mockNotifications = [
    {
      _id: '1',
      type: 'CMC_REMINDER',
      message: 'CMC renewal required within 30 days',
      priority: 'HIGH',
      createdAt: '2024-01-10T10:00:00Z',
      isRead: false
    },
    {
      _id: '2',
      type: 'MAINTENANCE',
      message: 'Monthly preventive maintenance completed',
      priority: 'MEDIUM',
      createdAt: '2024-01-05T14:30:00Z',
      isRead: true
    }
  ];

  useEffect(() => {
    fetchFileDetails();
  }, [fileId]);

  const fetchFileDetails = async () => {
    setLoading(true);
    try {
      // In real app, replace with actual API calls
      setTimeout(() => {
        setFile(mockFile);
        setMovementHistory(mockMovementHistory);
        setNotifications(mockNotifications);
        setLoading(false);
      }, 1000);
    } catch (error) {
      console.error('Error fetching file details:', error);
      setLoading(false);
    }
  };

  const handleTransferFile = async () => {
    try {
      // In real app, make API call
      console.log('Transferring file:', transferData);
      setTransferDialogOpen(false);
      setTransferData({ newOfficer: '', department: '', remarks: '' });
      // Refresh data
      fetchFileDetails();
    } catch (error) {
      console.error('Error transferring file:', error);
    }
  };

  const handleSendNotification = async () => {
    try {
      // In real app, make API call
      console.log('Sending notification:', notificationData);
      setNotificationDialogOpen(false);
      setNotificationData({ type: '', message: '', priority: 'MEDIUM' });
    } catch (error) {
      console.error('Error sending notification:', error);
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'RED': return 'error';
      case 'YELLOW': return 'warning';
      case 'GREEN': return 'success';
      default: return 'default';
    }
  };

  const getPriorityIcon = (priority) => {
    switch (priority) {
      case 'RED': return <Error />;
      case 'YELLOW': return <Warning />;
      case 'GREEN': return <CheckCircle />;
      default: return <Info />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'ACTIVE': return 'success';
      case 'PENDING': return 'warning';
      case 'EXPIRED': return 'error';
      case 'RENEWAL_REQUIRED': return 'info';
      case 'CLOSED': return 'default';
      default: return 'default';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  };

  const getDaysUntilExpiry = (expiryDate) => {
    const today = new Date();
    const expiry = new Date(expiryDate);
    const diffTime = expiry - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <Typography>Loading file details...</Typography>
      </Box>
    );
  }

  if (!file) {
    return (
      <Box textAlign="center" py={4}>
        <Typography variant="h6" color="error">
          File not found
        </Typography>
        <Button onClick={() => navigate('/files')} startIcon={<ArrowBack />}>
          Back to Files
        </Button>
      </Box>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box display="flex" alignItems="center" gap={2}>
          <IconButton onClick={() => navigate('/files')}>
            <ArrowBack />
          </IconButton>
          <Assignment sx={{ fontSize: 32, color: 'primary.main' }} />
          <Box>
            <Typography variant="h4" fontWeight="bold">
              {file.fileId}
            </Typography>
            <Typography variant="subtitle1" color="text.secondary">
              {file.equipmentName}
            </Typography>
          </Box>
        </Box>

        <Box display="flex" gap={1}>
          <Button startIcon={<Print />} variant="outlined">
            Print
          </Button>
          <Button startIcon={<FileDownload />} variant="outlined">
            Export
          </Button>
          <Button startIcon={<Share />} variant="outlined">
            Share
          </Button>
          {hasPermission('ENGINEER') && (
            <Button
              startIcon={<Edit />}
              variant="contained"
              onClick={() => navigate(`/files/${fileId}/edit`)}
            >
              Edit
            </Button>
          )}
        </Box>
      </Box>

      {/* Status Alert */}
      {getDaysUntilExpiry(file.cmcExpiryDate) <= 30 && (
        <Alert 
          severity={getDaysUntilExpiry(file.cmcExpiryDate) <= 0 ? 'error' : 'warning'} 
          sx={{ mb: 3 }}
        >
          {getDaysUntilExpiry(file.cmcExpiryDate) <= 0
            ? `CMC expired ${Math.abs(getDaysUntilExpiry(file.cmcExpiryDate))} days ago!`
            : `CMC expires in ${getDaysUntilExpiry(file.cmcExpiryDate)} days`
          }
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Left Column */}
        <Grid item xs={12} lg={8}>
          {/* Basic Information */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Equipment Information
              </Typography>
              <Divider sx={{ mb: 2 }} />
              
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Box display="flex" alignItems="center" gap={1} mb={1}>
                    <Engineering color="primary" />
                    <Typography variant="subtitle2" color="text.secondary">
                      Equipment Name
                    </Typography>
                  </Box>
                  <Typography variant="body1" fontWeight="medium">
                    {file.equipmentName}
                  </Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Box display="flex" alignItems="center" gap={1} mb={1}>
                    <Business color="primary" />
                    <Typography variant="subtitle2" color="text.secondary">
                      Department
                    </Typography>
                  </Box>
                  <Typography variant="body1" fontWeight="medium">
                    {file.departmentName}
                  </Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Equipment Type
                  </Typography>
                  <Typography variant="body1">{file.equipmentType}</Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Model
                  </Typography>
                  <Typography variant="body1">{file.equipmentModel}</Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Serial Number
                  </Typography>
                  <Typography variant="body1">{file.equipmentSerialNumber}</Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Installation Location
                  </Typography>
                  <Typography variant="body1" display="flex" alignItems="center" gap={1}>
                    <LocationOn fontSize="small" />
                    {file.installationLocation}
                  </Typography>
                </Grid>

                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Description
                  </Typography>
                  <Typography variant="body1">{file.description}</Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          {/* CMC Information */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                CMC & Contract Information
              </Typography>
              <Divider sx={{ mb: 2 }} />
              
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    RSG Number
                  </Typography>
                  <Typography variant="body1" fontWeight="medium">
                    {file.rsgNumber}
                  </Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    CMC Number
                  </Typography>
                  <Typography variant="body1" fontWeight="medium">
                    {file.cmcNumber}
                  </Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    CMC Start Date
                  </Typography>
                  <Typography variant="body1">{formatDate(file.cmcStartDate)}</Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    CMC Expiry Date
                  </Typography>
                  <Typography variant="body1">{formatDate(file.cmcExpiryDate)}</Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    CMC Amount
                  </Typography>
                  <Typography variant="body1" fontWeight="medium">
                    {formatCurrency(file.cmcAmount)}
                  </Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Vendor Company
                  </Typography>
                  <Typography variant="body1">{file.vendorCompany}</Typography>
                </Grid>

                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Vendor Contact
                  </Typography>
                  <Box display="flex" flexDirection="column" gap={1}>
                    <Typography variant="body2">
                      <Person fontSize="small" sx={{ mr: 1 }} />
                      {file.vendorContact.person}
                    </Typography>
                    <Typography variant="body2">
                      <Phone fontSize="small" sx={{ mr: 1 }} />
                      {file.vendorContact.phone}
                    </Typography>
                    <Typography variant="body2">
                      <Email fontSize="small" sx={{ mr: 1 }} />
                      {file.vendorContact.email}
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          {/* Technical Specifications */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Technical Specifications
              </Typography>
              <Divider sx={{ mb: 2 }} />
              
              <Grid container spacing={2}>
                {Object.entries(file.technicalSpecifications).map(([key, value]) => (
                  <Grid item xs={12} sm={6} key={key}>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                    </Typography>
                    <Typography variant="body1">{value}</Typography>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>

          {/* Safety Requirements */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Safety Requirements
              </Typography>
              <Divider sx={{ mb: 2 }} />
              
              <List>
                {file.safetyRequirements.map((requirement, index) => (
                  <ListItem key={index}>
                    <ListItemIcon>
                      <CheckCircle color="success" />
                    </ListItemIcon>
                    <ListItemText primary={requirement} />
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>

          {/* Documents */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Related Documents
              </Typography>
              <Divider sx={{ mb: 2 }} />
              
              <List>
                {file.documents.map((doc, index) => (
                  <ListItem key={index} button>
                    <ListItemIcon>
                      <Assignment />
                    </ListItemIcon>
                    <ListItemText primary={doc.name} />
                    <IconButton>
                      <FileDownload />
                    </IconButton>
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* Right Column */}
        <Grid item xs={12} lg={4}>
          {/* Status Card */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Current Status
              </Typography>
              <Divider sx={{ mb: 2 }} />
              
              <Box textAlign="center" mb={2}>
                <Chip
                  label={file.status}
                  color={getStatusColor(file.status)}
                  size="large"
                  sx={{ mb: 1 }}
                />
                <br />
                <Chip
                  icon={getPriorityIcon(file.priority)}
                  label={`Priority: ${file.priority}`}
                  color={getPriorityColor(file.priority)}
                  variant="outlined"
                />
              </Box>

              <Typography variant="body2" color="text.secondary" textAlign="center">
                Last updated: {formatDate(file.updatedAt)}
              </Typography>
            </CardContent>
          </Card>

          {/* Responsible Officer */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Responsible Officer
              </Typography>
              <Divider sx={{ mb: 2 }} />
              
              <Box display="flex" alignItems="center" gap={2} mb={2}>
                <Person sx={{ fontSize: 40, color: 'primary.main' }} />
                <Box>
                  <Typography variant="subtitle1" fontWeight="bold">
                    {file.currentResponsibleOfficer.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {file.currentResponsibleOfficer.employeeId}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {file.currentResponsibleOfficer.department}
                  </Typography>
                </Box>
              </Box>

              <Box display="flex" flexDirection="column" gap={1}>
                <Typography variant="body2">
                  <Phone fontSize="small" sx={{ mr: 1 }} />
                  {file.currentResponsibleOfficer.phone}
                </Typography>
                <Typography variant="body2">
                  <Email fontSize="small" sx={{ mr: 1 }} />
                  {file.currentResponsibleOfficer.email}
                </Typography>
              </Box>

              {hasPermission('ADMIN') && (
                <Button
                  variant="outlined"
                  fullWidth
                  sx={{ mt: 2 }}
                  onClick={() => setTransferDialogOpen(true)}
                >
                  Transfer File
                </Button>
              )}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Quick Actions
              </Typography>
              <Divider sx={{ mb: 2 }} />
              
              <Box display="flex" flexDirection="column" gap={1}>
                <Button
                  variant="outlined"
                  startIcon={<Notifications />}
                  onClick={() => setNotificationDialogOpen(true)}
                >
                  Send Notification
                </Button>
                <Button variant="outlined" startIcon={<History />}>
                  View History
                </Button>
                <Button variant="outlined" startIcon={<CalendarToday />}>
                  Schedule Maintenance
                </Button>
                <Button variant="outlined" startIcon={<Build />}>
                  Log Maintenance
                </Button>
              </Box>
            </CardContent>
          </Card>

          {/* Recent Notifications */}
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Recent Notifications
              </Typography>
              <Divider sx={{ mb: 2 }} />
              
              {notifications.length === 0 ? (
                <Typography variant="body2" color="text.secondary" textAlign="center">
                  No recent notifications
                </Typography>
              ) : (
                <List dense>
                  {notifications.slice(0, 3).map((notification) => (
                    <ListItem key={notification._id} sx={{ px: 0 }}>
                      <ListItemIcon>
                        {notification.priority === 'HIGH' ? (
                          <Warning color="error" />
                        ) : notification.priority === 'MEDIUM' ? (
                          <Info color="info" />
                        ) : (
                          <CheckCircle color="success" />
                        )}
                      </ListItemIcon>
                      <ListItemText
                        primary={notification.message}
                        secondary={formatDate(notification.createdAt)}
                      />
                    </ListItem>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Transfer Dialog */}
      <Dialog open={transferDialogOpen} onClose={() => setTransferDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Transfer File</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                select
                fullWidth
                label="New Responsible Officer"
                value={transferData.newOfficer}
                onChange={(e) => setTransferData(prev => ({ ...prev, newOfficer: e.target.value }))}
              >
                <MenuItem value="officer2">Dr. Priya Sharma (EMP002)</MenuItem>
                <MenuItem value="officer3">Dr. Amit Singh (EMP003)</MenuItem>
                <MenuItem value="officer4">Dr. Sunita Verma (EMP004)</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12}>
              <TextField
                select
                fullWidth
                label="Department"
                value={transferData.department}
                onChange={(e) => setTransferData(prev => ({ ...prev, department: e.target.value }))}
              >
                <MenuItem value="ELECTRICAL">Electrical</MenuItem>
                <MenuItem value="MECHANICAL">Mechanical</MenuItem>
                <MenuItem value="BIOMEDICAL">Biomedical</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Transfer Remarks"
                value={transferData.remarks}
                onChange={(e) => setTransferData(prev => ({ ...prev, remarks: e.target.value }))}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setTransferDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleTransferFile} variant="contained">Transfer</Button>
        </DialogActions>
      </Dialog>

      {/* Notification Dialog */}
      <Dialog open={notificationDialogOpen} onClose={() => setNotificationDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Send Notification</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                select
                fullWidth
                label="Notification Type"
                value={notificationData.type}
                onChange={(e) => setNotificationData(prev => ({ ...prev, type: e.target.value }))}
              >
                <MenuItem value="REMINDER">Reminder</MenuItem>
                <MenuItem value="MAINTENANCE">Maintenance Required</MenuItem>
                <MenuItem value="CMC_RENEWAL">CMC Renewal</MenuItem>
                <MenuItem value="ALERT">Alert</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12}>
              <TextField
                select
                fullWidth
                label="Priority"
                value={notificationData.priority}
                onChange={(e) => setNotificationData(prev => ({ ...prev, priority: e.target.value }))}
              >
                <MenuItem value="LOW">Low</MenuItem>
                <MenuItem value="MEDIUM">Medium</MenuItem>
                <MenuItem value="HIGH">High</MenuItem>
                <MenuItem value="CRITICAL">Critical</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Message"
                value={notificationData.message}
                onChange={(e) => setNotificationData(prev => ({ ...prev, message: e.target.value }))}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setNotificationDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleSendNotification} variant="contained" startIcon={<Send />}>
            Send
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default FileDetails;