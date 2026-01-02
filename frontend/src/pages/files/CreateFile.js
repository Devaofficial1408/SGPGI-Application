import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Paper
} from '@mui/material';
import {
  ArrowBack,
  Save,
  Add,
  Delete,
  Engineering,
  Business,
  Assignment,
  CalendarToday,
  Person,
  AttachFile,
  CheckCircle,
  Warning,
  Info
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';

import { useAuth } from '../../context/AuthContext';

const CreateFile = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [activeStep, setActiveStep] = useState(0);
  const [formData, setFormData] = useState({
    // Basic Information
    equipmentName: '',
    equipmentType: '',
    equipmentModel: '',
    equipmentSerialNumber: '',
    departmentName: '',
    installationLocation: '',
    description: '',
    
    // Contract Information
    rsgNumber: '',
    cmcNumber: '',
    vendorCompany: '',
    vendorContactPerson: '',
    vendorPhone: '',
    vendorEmail: '',
    cmcStartDate: null,
    cmcExpiryDate: null,
    cmcAmount: '',
    
    // Technical Specifications
    technicalSpecs: {
      powerRating: '',
      voltage: '',
      frequency: '',
      dimensions: '',
      weight: ''
    },
    
    // Safety & Maintenance
    safetyRequirements: [''],
    maintenanceSchedule: 'MONTHLY',
    
    // Assignment
    responsibleOfficer: '',
    priority: 'GREEN',
    status: 'ACTIVE',
    
    // Documents
    documents: []
  });
  
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const steps = [
    {
      label: 'Equipment Information',
      description: 'Basic equipment details and specifications'
    },
    {
      label: 'Contract & Vendor',
      description: 'CMC details and vendor information'
    },
    {
      label: 'Technical & Safety',
      description: 'Technical specifications and safety requirements'
    },
    {
      label: 'Assignment & Documents',
      description: 'Officer assignment and document uploads'
    },
    {
      label: 'Review & Submit',
      description: 'Review all information before submission'
    }
  ];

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

  const validateStep = (step) => {
    const newErrors = {};
    
    switch (step) {
      case 0:
        if (!formData.equipmentName) newErrors.equipmentName = 'Equipment name is required';
        if (!formData.equipmentType) newErrors.equipmentType = 'Equipment type is required';
        if (!formData.departmentName) newErrors.departmentName = 'Department is required';
        if (!formData.installationLocation) newErrors.installationLocation = 'Installation location is required';
        break;
      case 1:
        if (!formData.rsgNumber) newErrors.rsgNumber = 'RSG number is required';
        if (!formData.cmcNumber) newErrors.cmcNumber = 'CMC number is required';
        if (!formData.vendorCompany) newErrors.vendorCompany = 'Vendor company is required';
        if (!formData.cmcStartDate) newErrors.cmcStartDate = 'CMC start date is required';
        if (!formData.cmcExpiryDate) newErrors.cmcExpiryDate = 'CMC expiry date is required';
        if (!formData.cmcAmount) newErrors.cmcAmount = 'CMC amount is required';
        break;
      case 2:
        // Technical specs are optional but safety requirements should have at least one
        if (formData.safetyRequirements.every(req => !req.trim())) {
          newErrors.safetyRequirements = 'At least one safety requirement is needed';
        }
        break;
      case 3:
        if (!formData.responsibleOfficer) newErrors.responsibleOfficer = 'Responsible officer is required';
        break;
      default:
        break;
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(activeStep)) {
      setActiveStep(prev => prev + 1);
    }
  };

  const handleBack = () => {
    setActiveStep(prev => prev - 1);
  };

  const handleSubmit = async () => {
    if (!validateStep(activeStep)) return;
    
    setSaving(true);
    try {
      // In real app, make API call
      console.log('Creating file with data:', formData);
      
      // Simulate API call
      setTimeout(() => {
        setSaving(false);
        navigate('/files');
      }, 2000);
      
    } catch (error) {
      console.error('Error creating file:', error);
      setSaving(false);
    }
  };

  const generateFileId = () => {
    const dept = formData.departmentName ? formData.departmentName.substring(0, 3) : 'GEN';
    const timestamp = Date.now().toString().slice(-6);
    return `SGPGIMS-${dept}-${timestamp}`;
  };

  const renderStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Equipment Information
              </Typography>
              <Divider />
            </Grid>
            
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
                required
                label="Installation Location"
                value={formData.installationLocation}
                onChange={(e) => handleInputChange('installationLocation', e.target.value)}
                error={!!errors.installationLocation}
                helperText={errors.installationLocation}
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
                helperText="Brief description of the equipment and its purpose"
              />
            </Grid>
          </Grid>
        );
      
      case 1:
        return (
          <LocalizationProvider dateAdapter={AdapterDateFns}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom>
                  Contract & Vendor Information
                </Typography>
                <Divider />
              </Grid>
              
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
                  label="CMC Start Date *"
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
                  label="CMC Expiry Date *"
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
          </LocalizationProvider>
        );
      
      case 2:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Technical Specifications
              </Typography>
              <Divider />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Power Rating"
                value={formData.technicalSpecs.powerRating}
                onChange={(e) => handleNestedInputChange('technicalSpecs', 'powerRating', e.target.value)}
                placeholder="e.g., 50 kW"
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Voltage"
                value={formData.technicalSpecs.voltage}
                onChange={(e) => handleNestedInputChange('technicalSpecs', 'voltage', e.target.value)}
                placeholder="e.g., 415V"
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Frequency"
                value={formData.technicalSpecs.frequency}
                onChange={(e) => handleNestedInputChange('technicalSpecs', 'frequency', e.target.value)}
                placeholder="e.g., 50 Hz"
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Dimensions"
                value={formData.technicalSpecs.dimensions}
                onChange={(e) => handleNestedInputChange('technicalSpecs', 'dimensions', e.target.value)}
                placeholder="e.g., 4m x 3m x 2.5m"
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Weight"
                value={formData.technicalSpecs.weight}
                onChange={(e) => handleNestedInputChange('technicalSpecs', 'weight', e.target.value)}
                placeholder="e.g., 5000 kg"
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
            
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                Safety Requirements
              </Typography>
              <Divider />
            </Grid>
            
            <Grid item xs={12}>
              {formData.safetyRequirements.map((requirement, index) => (
                <Box key={index} display="flex" alignItems="center" gap={1} mb={2}>
                  <TextField
                    fullWidth
                    label={`Safety Requirement ${index + 1}`}
                    value={requirement}
                    onChange={(e) => handleArrayInputChange('safetyRequirements', index, e.target.value)}
                    error={!!errors.safetyRequirements && index === 0}
                    helperText={!!errors.safetyRequirements && index === 0 ? errors.safetyRequirements : ''}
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
            </Grid>
          </Grid>
        );
      
      case 3:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Assignment & Status
              </Typography>
              <Divider />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth required error={!!errors.responsibleOfficer}>
                <InputLabel>Responsible Officer</InputLabel>
                <Select
                  value={formData.responsibleOfficer}
                  onChange={(e) => handleInputChange('responsibleOfficer', e.target.value)}
                  label="Responsible Officer"
                >
                  {officers
                    .filter(officer => officer.department === formData.departmentName || !formData.departmentName)
                    .map((officer) => (
                      <MenuItem key={officer.id} value={officer.id}>
                        {officer.name} ({officer.employeeId})
                      </MenuItem>
                    ))
                  }
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} sm={6}>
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
            
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Initial Status</InputLabel>
                <Select
                  value={formData.status}
                  onChange={(e) => handleInputChange('status', e.target.value)}
                  label="Initial Status"
                >
                  <MenuItem value="ACTIVE">Active</MenuItem>
                  <MenuItem value="PENDING">Pending</MenuItem>
                  <MenuItem value="COMMISSIONING">Commissioning</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12}>
              <Alert severity="info" sx={{ mt: 2 }}>
                <Typography variant="subtitle2" gutterBottom>
                  Generated File ID: {generateFileId()}
                </Typography>
                This ID will be automatically assigned to the new file.
              </Alert>
            </Grid>
          </Grid>
        );
      
      case 4:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Review Information
              </Typography>
              <Divider />
            </Grid>
            
            <Grid item xs={12}>
              <Paper elevation={0} sx={{ p: 2, bgcolor: 'grey.50' }}>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Equipment Name
                    </Typography>
                    <Typography variant="body1" gutterBottom>
                      {formData.equipmentName}
                    </Typography>
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Department
                    </Typography>
                    <Typography variant="body1" gutterBottom>
                      {formData.departmentName}
                    </Typography>
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <Typography variant="subtitle2" color="text.secondary">
                      RSG Number
                    </Typography>
                    <Typography variant="body1" gutterBottom>
                      {formData.rsgNumber}
                    </Typography>
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <Typography variant="subtitle2" color="text.secondary">
                      CMC Number
                    </Typography>
                    <Typography variant="body1" gutterBottom>
                      {formData.cmcNumber}
                    </Typography>
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Vendor
                    </Typography>
                    <Typography variant="body1" gutterBottom>
                      {formData.vendorCompany}
                    </Typography>
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <Typography variant="subtitle2" color="text.secondary">
                      CMC Expiry
                    </Typography>
                    <Typography variant="body1" gutterBottom>
                      {formData.cmcExpiryDate?.toLocaleDateString('en-IN') || 'Not set'}
                    </Typography>
                  </Grid>
                </Grid>
              </Paper>
            </Grid>
            
            <Grid item xs={12}>
              <Alert severity="success">
                <Typography variant="body2">
                  All required information has been provided. Click "Create File" to submit.
                </Typography>
              </Alert>
            </Grid>
          </Grid>
        );
      
      default:
        return 'Unknown step';
    }
  };

  return (
    <Box>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box display="flex" alignItems="center" gap={2}>
          <IconButton onClick={() => navigate('/files')}>
            <ArrowBack />
          </IconButton>
          <Assignment sx={{ fontSize: 32, color: 'primary.main' }} />
          <Typography variant="h4" fontWeight="bold">
            Create New File
          </Typography>
        </Box>
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12} md={3}>
          {/* Stepper */}
          <Stepper activeStep={activeStep} orientation="vertical">
            {steps.map((step, index) => (
              <Step key={step.label}>
                <StepLabel>{step.label}</StepLabel>
                <StepContent>
                  <Typography variant="body2" color="text.secondary">
                    {step.description}
                  </Typography>
                </StepContent>
              </Step>
            ))}
          </Stepper>
        </Grid>

        <Grid item xs={12} md={9}>
          {/* Form Content */}
          <Card>
            <CardContent>
              {renderStepContent(activeStep)}
              
              <Divider sx={{ my: 3 }} />
              
              {/* Navigation Buttons */}
              <Box display="flex" justifyContent="space-between">
                <Button
                  disabled={activeStep === 0}
                  onClick={handleBack}
                  variant="outlined"
                >
                  Back
                </Button>
                
                <Box display="flex" gap={1}>
                  <Button
                    variant="outlined"
                    onClick={() => navigate('/files')}
                  >
                    Cancel
                  </Button>
                  
                  {activeStep === steps.length - 1 ? (
                    <Button
                      variant="contained"
                      onClick={handleSubmit}
                      disabled={saving}
                      startIcon={saving ? null : <Save />}
                    >
                      {saving ? 'Creating...' : 'Create File'}
                    </Button>
                  ) : (
                    <Button
                      variant="contained"
                      onClick={handleNext}
                    >
                      Next
                    </Button>
                  )}
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default CreateFile;