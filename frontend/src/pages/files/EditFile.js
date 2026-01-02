import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Grid,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  Chip,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  IconButton,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Paper
} from '@mui/material';
import {
  ArrowBack,
  Save,
  Delete,
  Add,
  Assignment,
  Engineering,
  Business,
  CalendarToday,
  Person,
  AttachFile,
  CheckCircle,
  Warning,
  Cancel
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';

import { useAuth } from '../../context/AuthContext';

const EditFile = () => {
  const { fileId } = useParams();
  const navigate = useNavigate();
  const { user, hasPermission } = useAuth();
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    fileId: '',
    equipmentName: '',
    equipmentType: '',
    equipmentModel: '',
    equipmentSerialNumber: '',
    departmentName: '',
    installationLocation: '',
    description: '',
    rsgNumber: '',
    cmcNumber: '',
    vendorCompany: '',
    vendorContactPerson: '',
    vendorPhone: '',
    vendorEmail: '',
    cmcStartDate: null,
    cmcExpiryDate: null,
    cmcAmount: '',
    technicalSpecs: {
      powerRating: '',
      voltage: '',
      frequency: '',
      dimensions: '',
      weight: ''
    },
    safetyRequirements: [''],
    maintenanceSchedule: '',
    responsibleOfficer: '',
    priority: '',
    status: ''
  });
  const [originalData, setOriginalData] = useState({});
  const [errors, setErrors] = useState({});

  // Mock data for demonstration
  const mockFile = {
    _id: fileId,
    fileId: 'SGPGIMS-ELE-000001',
    equipmentName: 'MRI Scanner - 1.5T Philips Achieva',
    equipmentType: 'Diagnostic Equipment',
    equipmentModel: 'Achieva 1.5T',
    equipmentSerialNumber: 'PHI-MRI-001',
    departmentName: 'ELECTRICAL',
    installationLocation: 'Radiology Department - Room 101',
    description: 'High-field MRI scanner for advanced diagnostic imaging. Used for neurological, orthopedic, and cardiac imaging procedures.',
    rsgNumber: 'RSG001',
    cmcNumber: 'CMC001',
    vendorCompany: 'Siemens Healthcare',
    vendorContactPerson: 'John Smith',
    vendorPhone: '+91-9876543210',
    vendorEmail: 'john.smith@siemens-healthineers.com',
    cmcStartDate: '2024-01-01',
    cmcExpiryDate: '2024-12-31',
    cmcAmount: 500000,
    technicalSpecs: {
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
    maintenanceSchedule: 'MONTHLY',
    responsibleOfficer: 'officer1',
    priority: 'GREEN',
    status: 'ACTIVE'
  };

  const departments = [
    'ELECTRICAL',
    'MECHANICAL',
    'BIOMEDICAL',
    'IT',
    'HVAC',
    'CIVIL',
    'PLUMBING'
  ];

  const equipmentTypes = [
    'Diagnostic Equipment',
    'Treatment Equipment',
    'Laboratory Equipment',
    'IT Equipment',
    'HVAC System',
    'Power System',
    'Safety Equipment',
    'Other'
  ];

  const officers = [
    { id: 'officer1', name: 'Dr. Rajesh Kumar', employeeId: 'EMP001', department: 'ELECTRICAL' },
    { id: 'officer2', name: 'Dr. Priya Sharma', employeeId: 'EMP002', department: 'MECHANICAL' },
    { id: 'officer3', name: 'Dr. Amit Singh', employeeId: 'EMP003', department: 'BIOMEDICAL' },
    { id: 'officer4', name: 'Dr. Sunita Verma', employeeId: 'EMP004', department: 'IT' }
  ];

  useEffect(() => {
    fetchFileData();
  }, [fileId]);

  const fetchFileData = async () => {
    setLoading(true);
    try {
      // In real app, replace with actual API call
      setTimeout(() => {
        const processedData = {
          ...mockFile,
          cmcStartDate: new Date(mockFile.cmcStartDate),
          cmcExpiryDate: new Date(mockFile.cmcExpiryDate)
        };
        setFormData(processedData);
        setOriginalData(processedData);
        setLoading(false);
      }, 1000);
    } catch (error) {
      console.error('Error fetching file:', error);
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  const handleNestedInputChange = (parent, field, value) => {
    setFormData(prev => ({
      ...prev,
      [parent]: {
        ...prev[parent],
        [field]: value
      }
    }));
  };

  const handleArrayInputChange = (field, index, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].map((item, i) => i === index ? value : item)
    }));
  };

  const addArrayItem = (field, defaultValue = '') => {
    setFormData(prev => ({
      ...prev,
      [field]: [...prev[field], defaultValue]
    }));
  };

  const removeArrayItem = (field, index) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index)
    }));
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.equipmentName) newErrors.equipmentName = 'Equipment name is required';
    if (!formData.equipmentType) newErrors.equipmentType = 'Equipment type is required';
    if (!formData.departmentName) newErrors.departmentName = 'Department is required';
    if (!formData.rsgNumber) newErrors.rsgNumber = 'RSG number is required';
    if (!formData.cmcNumber) newErrors.cmcNumber = 'CMC number is required';
    if (!formData.vendorCompany) newErrors.vendorCompany = 'Vendor company is required';
    if (!formData.cmcStartDate) newErrors.cmcStartDate = 'CMC start date is required';
    if (!formData.cmcExpiryDate) newErrors.cmcExpiryDate = 'CMC expiry date is required';
    if (!formData.cmcAmount) newErrors.cmcAmount = 'CMC amount is required';
    if (!formData.responsibleOfficer) newErrors.responsibleOfficer = 'Responsible officer is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const hasChanges = () => {
    return JSON.stringify(formData) !== JSON.stringify(originalData);
  };

  const handleSave = async () => {
    if (!validateForm()) return;
    if (!hasChanges()) {
      navigate(`/files/${fileId}`);
      return;
    }
    
    setSaving(true);
    try {
      // In real app, make API call
      console.log('Updating file with data:', formData);
      
      // Simulate API call
      setTimeout(() => {
        setSaving(false);
        navigate(`/files/${fileId}`);
      }, 2000);
      
    } catch (error) {
      console.error('Error updating file:', error);
      setSaving(false);
    }
  };

  const handleCancel = () => {
    if (hasChanges()) {
      setConfirmDialogOpen(true);
    } else {
      navigate(`/files/${fileId}`);
    }
  };

  const confirmCancel = () => {
    setConfirmDialogOpen(false);
    navigate(`/files/${fileId}`);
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
      case 'RED': return '🔴';
      case 'YELLOW': return '🟡';
      case 'GREEN': return '🟢';
      default: return '⚪';
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <Typography>Loading file data...</Typography>
      </Box>
    );
  }

  if (!hasPermission('ENGINEER')) {
    return (
      <Box textAlign="center" py={4}>
        <Typography variant="h6" color="error">
          Access Denied
        </Typography>
        <Typography variant="body1" gutterBottom>
          You don't have permission to edit files.
        </Typography>
        <Button onClick={() => navigate(`/files/${fileId}`)} startIcon={<ArrowBack />}>
          Back to File Details
        </Button>
      </Box>
    );
  }

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box>
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Box display="flex" alignItems="center" gap={2}>
            <IconButton onClick={() => navigate(`/files/${fileId}`)}>
              <ArrowBack />
            </IconButton>
            <Assignment sx={{ fontSize: 32, color: 'primary.main' }} />
            <Box>
              <Typography variant="h4" fontWeight="bold">
                Edit File
              </Typography>
              <Typography variant="subtitle1" color="text.secondary">
                {formData.fileId}
              </Typography>
            </Box>
          </Box>

          <Box display="flex" gap={1}>
            <Button
              variant="outlined"
              onClick={handleCancel}
              startIcon={<Cancel />}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              onClick={handleSave}
              disabled={saving}
              startIcon={saving ? null : <Save />}
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </Box>
        </Box>

        {/* Changes Alert */}
        {hasChanges() && (
          <Alert severity="info" sx={{ mb: 3 }}>
            You have unsaved changes. Click "Save Changes" to apply them.
          </Alert>
        )}

        <Grid container spacing={3}>
          {/* Left Column - Main Form */}
          <Grid item xs={12} lg={8}>
            {/* Equipment Information */}
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Equipment Information
                </Typography>
                <Divider sx={{ mb: 2 }} />
                
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      required
                      label="Equipment Name"
                      value={formData.equipmentName}
                      onChange={(e) => handleInputChange('equipmentName', e.target.value)}
                      error={!!errors.equipmentName}
                      helperText={errors.equipmentName}
                    />
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth required error={!!errors.equipmentType}>
                      <InputLabel>Equipment Type</InputLabel>
                      <Select
                        value={formData.equipmentType}
                        onChange={(e) => handleInputChange('equipmentType', e.target.value)}
                        label="Equipment Type"
                      >
                        {equipmentTypes.map((type) => (
                          <MenuItem key={type} value={type}>
                            {type}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Equipment Model"
                      value={formData.equipmentModel}
                      onChange={(e) => handleInputChange('equipmentModel', e.target.value)}
                    />
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Serial Number"
                      value={formData.equipmentSerialNumber}
                      onChange={(e) => handleInputChange('equipmentSerialNumber', e.target.value)}
                    />
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth required error={!!errors.departmentName}>
                      <InputLabel>Department</InputLabel>
                      <Select
                        value={formData.departmentName}
                        onChange={(e) => handleInputChange('departmentName', e.target.value)}
                        label="Department"
                      >
                        {departments.map((dept) => (
                          <MenuItem key={dept} value={dept}>
                            {dept}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Installation Location"
                      value={formData.installationLocation}
                      onChange={(e) => handleInputChange('installationLocation', e.target.value)}
                    />
                  </Grid>
                  
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      multiline
                      rows={3}
                      label="Description"
                      value={formData.description}
                      onChange={(e) => handleInputChange('description', e.target.value)}
                    />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>

            {/* Contract Information */}
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Contract & Vendor Information
                </Typography>
                <Divider sx={{ mb: 2 }} />
                
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      required
                      label="RSG Number"
                      value={formData.rsgNumber}
                      onChange={(e) => handleInputChange('rsgNumber', e.target.value)}
                      error={!!errors.rsgNumber}
                      helperText={errors.rsgNumber}
                    />
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      required
                      label="CMC Number"
                      value={formData.cmcNumber}
                      onChange={(e) => handleInputChange('cmcNumber', e.target.value)}
                      error={!!errors.cmcNumber}
                      helperText={errors.cmcNumber}
                    />
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      required
                      label="Vendor Company"
                      value={formData.vendorCompany}
                      onChange={(e) => handleInputChange('vendorCompany', e.target.value)}
                      error={!!errors.vendorCompany}
                      helperText={errors.vendorCompany}
                    />
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Vendor Contact Person"
                      value={formData.vendorContactPerson}
                      onChange={(e) => handleInputChange('vendorContactPerson', e.target.value)}
                    />
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Vendor Phone"
                      value={formData.vendorPhone}
                      onChange={(e) => handleInputChange('vendorPhone', e.target.value)}
                    />
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Vendor Email"
                      type="email"
                      value={formData.vendorEmail}
                      onChange={(e) => handleInputChange('vendorEmail', e.target.value)}
                    />
                  </Grid>
                  
                  <Grid item xs={12} sm={4}>
                    <DatePicker
                      label="CMC Start Date"
                      value={formData.cmcStartDate}
                      onChange={(date) => handleInputChange('cmcStartDate', date)}
                      renderInput={(params) => (
                        <TextField 
                          {...params} 
                          fullWidth 
                          required
                          error={!!errors.cmcStartDate}
                          helperText={errors.cmcStartDate}
                        />
                      )}
                    />
                  </Grid>
                  
                  <Grid item xs={12} sm={4}>
                    <DatePicker
                      label="CMC Expiry Date"
                      value={formData.cmcExpiryDate}
                      onChange={(date) => handleInputChange('cmcExpiryDate', date)}
                      renderInput={(params) => (
                        <TextField 
                          {...params} 
                          fullWidth 
                          required
                          error={!!errors.cmcExpiryDate}
                          helperText={errors.cmcExpiryDate}
                        />
                      )}
                    />
                  </Grid>
                  
                  <Grid item xs={12} sm={4}>
                    <TextField
                      fullWidth
                      required
                      label="CMC Amount (₹)"
                      type="number"
                      value={formData.cmcAmount}
                      onChange={(e) => handleInputChange('cmcAmount', e.target.value)}
                      error={!!errors.cmcAmount}
                      helperText={errors.cmcAmount}
                    />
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
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Power Rating"
                      value={formData.technicalSpecs.powerRating}
                      onChange={(e) => handleNestedInputChange('technicalSpecs', 'powerRating', e.target.value)}
                    />
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Voltage"
                      value={formData.technicalSpecs.voltage}
                      onChange={(e) => handleNestedInputChange('technicalSpecs', 'voltage', e.target.value)}
                    />
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Frequency"
                      value={formData.technicalSpecs.frequency}
                      onChange={(e) => handleNestedInputChange('technicalSpecs', 'frequency', e.target.value)}
                    />
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Dimensions"
                      value={formData.technicalSpecs.dimensions}
                      onChange={(e) => handleNestedInputChange('technicalSpecs', 'dimensions', e.target.value)}
                    />
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Weight"
                      value={formData.technicalSpecs.weight}
                      onChange={(e) => handleNestedInputChange('technicalSpecs', 'weight', e.target.value)}
                    />
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth>
                      <InputLabel>Maintenance Schedule</InputLabel>
                      <Select
                        value={formData.maintenanceSchedule}
                        onChange={(e) => handleInputChange('maintenanceSchedule', e.target.value)}
                        label="Maintenance Schedule"
                      >
                        <MenuItem value="WEEKLY">Weekly</MenuItem>
                        <MenuItem value="MONTHLY">Monthly</MenuItem>
                        <MenuItem value="QUARTERLY">Quarterly</MenuItem>
                        <MenuItem value="SEMI_ANNUAL">Semi-Annual</MenuItem>
                        <MenuItem value="ANNUAL">Annual</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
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
                
                {formData.safetyRequirements.map((requirement, index) => (
                  <Box key={index} display="flex" alignItems="center" gap={1} mb={2}>
                    <TextField
                      fullWidth
                      label={`Safety Requirement ${index + 1}`}
                      value={requirement}
                      onChange={(e) => handleArrayInputChange('safetyRequirements', index, e.target.value)}
                    />
                    {formData.safetyRequirements.length > 1 && (
                      <IconButton 
                        color="error" 
                        onClick={() => removeArrayItem('safetyRequirements', index)}
                      >
                        <Delete />
                      </IconButton>
                    )}
                  </Box>
                ))}
                
                <Button
                  startIcon={<Add />}
                  onClick={() => addArrayItem('safetyRequirements')}
                  variant="outlined"
                  size="small"
                >
                  Add Safety Requirement
                </Button>
              </CardContent>
            </Card>
          </Grid>

          {/* Right Column - Status and Assignment */}
          <Grid item xs={12} lg={4}>
            {/* Status and Assignment */}
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Status & Assignment
                </Typography>
                <Divider sx={{ mb: 2 }} />
                
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <FormControl fullWidth required error={!!errors.responsibleOfficer}>
                      <InputLabel>Responsible Officer</InputLabel>
                      <Select
                        value={formData.responsibleOfficer}
                        onChange={(e) => handleInputChange('responsibleOfficer', e.target.value)}
                        label="Responsible Officer"
                      >
                        {officers.map((officer) => (
                          <MenuItem key={officer.id} value={officer.id}>
                            {officer.name} ({officer.employeeId})
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                  
                  <Grid item xs={12}>
                    <FormControl fullWidth>
                      <InputLabel>Priority Level</InputLabel>
                      <Select
                        value={formData.priority}
                        onChange={(e) => handleInputChange('priority', e.target.value)}
                        label="Priority Level"
                      >
                        <MenuItem value="GREEN">🟢 Green (Normal)</MenuItem>
                        <MenuItem value="YELLOW">🟡 Yellow (Attention)</MenuItem>
                        <MenuItem value="RED">🔴 Red (Critical)</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                  
                  <Grid item xs={12}>
                    <FormControl fullWidth>
                      <InputLabel>Status</InputLabel>
                      <Select
                        value={formData.status}
                        onChange={(e) => handleInputChange('status', e.target.value)}
                        label="Status"
                      >
                        <MenuItem value="ACTIVE">Active</MenuItem>
                        <MenuItem value="PENDING">Pending</MenuItem>
                        <MenuItem value="EXPIRED">Expired</MenuItem>
                        <MenuItem value="RENEWAL_REQUIRED">Renewal Required</MenuItem>
                        <MenuItem value="CLOSED">Closed</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>

            {/* Current Status Display */}
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Current Status
                </Typography>
                <Divider sx={{ mb: 2 }} />
                
                <Box textAlign="center">
                  <Chip
                    icon={<Assignment />}
                    label={formData.fileId}
                    variant="outlined"
                    sx={{ mb: 2 }}
                  />
                  <br />
                  <Chip
                    label={`${getPriorityIcon(formData.priority)} ${formData.priority}`}
                    color={getPriorityColor(formData.priority)}
                    sx={{ mb: 1 }}
                  />
                  <br />
                  <Typography variant="body2" color="text.secondary">
                    {formData.departmentName}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Confirmation Dialog */}
        <Dialog open={confirmDialogOpen} onClose={() => setConfirmDialogOpen(false)}>
          <DialogTitle>Unsaved Changes</DialogTitle>
          <DialogContent>
            <Typography>
              You have unsaved changes. Are you sure you want to cancel? 
              All changes will be lost.
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setConfirmDialogOpen(false)}>
              Continue Editing
            </Button>
            <Button onClick={confirmCancel} color="error" variant="contained">
              Discard Changes
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </LocalizationProvider>
  );
};

export default EditFile;