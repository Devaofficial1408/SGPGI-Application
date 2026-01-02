import React, { useState, useEffect } from 'react';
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
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  IconButton,
  InputAdornment,
  Pagination,
  Alert,
  Tooltip,
  Fab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import {
  Search,
  FilterList,
  Add,
  Visibility,
  Edit,
  Delete,
  FileDownload,
  Print,
  Refresh,
  CalendarToday,
  Business,
  Engineering,
  Assignment
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';

import { useAuth } from '../../context/AuthContext';

const FileList = () => {
  const navigate = useNavigate();
  const { user, hasPermission } = useAuth();
  
  // State management
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    department: '',
    status: '',
    priority: '',
    dateFrom: null,
    dateTo: null
  });
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  // Mock data for demonstration
  const mockFiles = [
    {
      _id: '1',
      fileId: 'SGPGIMS-ELE-000001',
      departmentName: 'ELECTRICAL',
      equipmentName: 'MRI Scanner',
      rsgNumber: 'RSG001',
      cmcNumber: 'CMC001',
      vendorCompany: 'Siemens Healthcare',
      priority: 'GREEN',
      status: 'ACTIVE',
      cmcExpiryDate: '2024-12-31',
      currentResponsibleOfficer: {
        name: 'John Doe',
        employeeId: 'EMP001'
      },
      createdAt: '2024-01-15'
    },
    {
      _id: '2',
      fileId: 'SGPGIMS-MEC-000002',
      departmentName: 'MECHANICAL',
      equipmentName: 'CT Scanner',
      rsgNumber: 'RSG002',
      cmcNumber: 'CMC002',
      vendorCompany: 'GE Healthcare',
      priority: 'YELLOW',
      status: 'PENDING',
      cmcExpiryDate: '2024-02-15',
      currentResponsibleOfficer: {
        name: 'Jane Smith',
        employeeId: 'EMP002'
      },
      createdAt: '2024-01-10'
    },
    {
      _id: '3',
      fileId: 'SGPGIMS-BIO-000003',
      departmentName: 'BIOMEDICAL',
      equipmentName: 'Ventilator',
      rsgNumber: 'RSG003',
      cmcNumber: 'CMC003',
      vendorCompany: 'Philips Healthcare',
      priority: 'RED',
      status: 'EXPIRED',
      cmcExpiryDate: '2024-01-01',
      currentResponsibleOfficer: {
        name: 'Mike Johnson',
        employeeId: 'EMP003'
      },
      createdAt: '2023-12-01'
    }
  ];

  useEffect(() => {
    fetchFiles();
  }, [page, searchTerm, filters]);

  const fetchFiles = async () => {
    setLoading(true);
    try {
      // In real app, replace with actual API call
      setTimeout(() => {
        setFiles(mockFiles);
        setTotalPages(5);
        setLoading(false);
      }, 1000);
    } catch (error) {
      console.error('Error fetching files:', error);
      setLoading(false);
    }
  };

  const handleSearch = (value) => {
    setSearchTerm(value);
    setPage(1);
  };

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({
      ...prev,
      [field]: value
    }));
    setPage(1);
  };

  const clearFilters = () => {
    setFilters({
      department: '',
      status: '',
      priority: '',
      dateFrom: null,
      dateTo: null
    });
    setSearchTerm('');
    setPage(1);
  };

  const handleFileClick = (file) => {
    navigate(`/files/${file._id}`);
  };

  const handleDeleteFile = (file) => {
    setSelectedFile(file);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    try {
      // In real app, make API call to delete
      console.log('Deleting file:', selectedFile._id);
      setDeleteDialogOpen(false);
      setSelectedFile(null);
      fetchFiles();
    } catch (error) {
      console.error('Error deleting file:', error);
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
      case 'RED': return '🔴';
      case 'YELLOW': return '🟡';
      case 'GREEN': return '🟢';
      default: return '⚪';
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
    return new Date(dateString).toLocaleDateString('en-IN');
  };

  const getDaysUntilExpiry = (expiryDate) => {
    const today = new Date();
    const expiry = new Date(expiryDate);
    const diffTime = expiry - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box>
        {/* Header */}
        <Box display="flex" justifyContent="between" alignItems="center" mb={3}>
          <Box display="flex" alignItems="center" gap={2}>
            <Assignment sx={{ fontSize: 32, color: 'primary.main' }} />
            <Typography variant="h4" fontWeight="bold">
              Engineering Files
            </Typography>
          </Box>
          
          {hasPermission('ENGINEER') && (
            <Fab
              color="primary"
              onClick={() => navigate('/files/create')}
              sx={{ position: 'fixed', bottom: 16, right: 16, zIndex: 1000 }}
            >
              <Add />
            </Fab>
          )}
        </Box>

        {/* Search and Filters */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Grid container spacing={2} alignItems="center">
              {/* Search */}
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  placeholder="Search by File ID, RSG, CMC number, Equipment..."
                  value={searchTerm}
                  onChange={(e) => handleSearch(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Search />
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>

              {/* Quick Filter Buttons */}
              <Grid item xs={12} md={4}>
                <Box display="flex" gap={1} flexWrap="wrap">
                  <Chip
                    label="All Files"
                    onClick={() => clearFilters()}
                    color={!filters.status ? 'primary' : 'default'}
                    variant={!filters.status ? 'filled' : 'outlined'}
                  />
                  <Chip
                    label="🔴 Expired"
                    onClick={() => handleFilterChange('priority', 'RED')}
                    color={filters.priority === 'RED' ? 'error' : 'default'}
                    variant={filters.priority === 'RED' ? 'filled' : 'outlined'}
                  />
                  <Chip
                    label="🟡 Expiring Soon"
                    onClick={() => handleFilterChange('priority', 'YELLOW')}
                    color={filters.priority === 'YELLOW' ? 'warning' : 'default'}
                    variant={filters.priority === 'YELLOW' ? 'filled' : 'outlined'}
                  />
                  <Chip
                    label="🟢 Active"
                    onClick={() => handleFilterChange('priority', 'GREEN')}
                    color={filters.priority === 'GREEN' ? 'success' : 'default'}
                    variant={filters.priority === 'GREEN' ? 'filled' : 'outlined'}
                  />
                </Box>
              </Grid>

              {/* Action Buttons */}
              <Grid item xs={12} md={4}>
                <Box display="flex" gap={1} justifyContent="flex-end">
                  <Button
                    startIcon={<FilterList />}
                    onClick={() => setShowFilters(!showFilters)}
                    variant={showFilters ? 'contained' : 'outlined'}
                  >
                    Filters
                  </Button>
                  <IconButton onClick={fetchFiles}>
                    <Refresh />
                  </IconButton>
                  <IconButton>
                    <FileDownload />
                  </IconButton>
                </Box>
              </Grid>

              {/* Advanced Filters */}
              {showFilters && (
                <>
                  <Grid item xs={12}>
                    <Typography variant="h6" gutterBottom>
                      Advanced Filters
                    </Typography>
                  </Grid>
                  
                  <Grid item xs={6} md={3}>
                    <FormControl fullWidth>
                      <InputLabel>Department</InputLabel>
                      <Select
                        value={filters.department}
                        onChange={(e) => handleFilterChange('department', e.target.value)}
                        label="Department"
                      >
                        <MenuItem value="">All Departments</MenuItem>
                        <MenuItem value="ELECTRICAL">Electrical</MenuItem>
                        <MenuItem value="MECHANICAL">Mechanical</MenuItem>
                        <MenuItem value="BIOMEDICAL">Biomedical</MenuItem>
                        <MenuItem value="IT">IT</MenuItem>
                        <MenuItem value="HVAC">HVAC</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>

                  <Grid item xs={6} md={3}>
                    <FormControl fullWidth>
                      <InputLabel>Status</InputLabel>
                      <Select
                        value={filters.status}
                        onChange={(e) => handleFilterChange('status', e.target.value)}
                        label="Status"
                      >
                        <MenuItem value="">All Status</MenuItem>
                        <MenuItem value="ACTIVE">Active</MenuItem>
                        <MenuItem value="PENDING">Pending</MenuItem>
                        <MenuItem value="EXPIRED">Expired</MenuItem>
                        <MenuItem value="RENEWAL_REQUIRED">Renewal Required</MenuItem>
                        <MenuItem value="CLOSED">Closed</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>

                  <Grid item xs={6} md={3}>
                    <DatePicker
                      label="Expiry From"
                      value={filters.dateFrom}
                      onChange={(date) => handleFilterChange('dateFrom', date)}
                      renderInput={(params) => <TextField {...params} fullWidth />}
                    />
                  </Grid>

                  <Grid item xs={6} md={3}>
                    <DatePicker
                      label="Expiry To"
                      value={filters.dateTo}
                      onChange={(date) => handleFilterChange('dateTo', date)}
                      renderInput={(params) => <TextField {...params} fullWidth />}
                    />
                  </Grid>

                  <Grid item xs={12}>
                    <Button
                      variant="outlined"
                      onClick={clearFilters}
                      startIcon={<Refresh />}
                    >
                      Clear All Filters
                    </Button>
                  </Grid>
                </>
              )}
            </Grid>
          </CardContent>
        </Card>

        {/* Results Summary */}
        <Alert severity="info" sx={{ mb: 2 }}>
          Showing {files.length} files. Use search and filters to narrow down results.
        </Alert>

        {/* Files Table */}
        <Card>
          <CardContent sx={{ p: 0 }}>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>File Details</TableCell>
                    <TableCell>Equipment</TableCell>
                    <TableCell>RSG/CMC Numbers</TableCell>
                    <TableCell>Vendor</TableCell>
                    <TableCell>Priority</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>CMC Expiry</TableCell>
                    <TableCell>Responsible Officer</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {files.map((file) => (
                    <TableRow 
                      key={file._id} 
                      hover 
                      sx={{ cursor: 'pointer' }}
                      onClick={() => handleFileClick(file)}
                    >
                      <TableCell>
                        <Box>
                          <Typography variant="subtitle2" fontWeight="bold">
                            {file.fileId}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {file.departmentName}
                          </Typography>
                        </Box>
                      </TableCell>
                      
                      <TableCell>
                        <Typography variant="body2" fontWeight="medium">
                          {file.equipmentName}
                        </Typography>
                      </TableCell>
                      
                      <TableCell>
                        <Typography variant="body2">
                          RSG: {file.rsgNumber}
                        </Typography>
                        <Typography variant="body2">
                          CMC: {file.cmcNumber}
                        </Typography>
                      </TableCell>
                      
                      <TableCell>
                        <Typography variant="body2">
                          {file.vendorCompany}
                        </Typography>
                      </TableCell>
                      
                      <TableCell>
                        <Chip
                          label={`${getPriorityIcon(file.priority)} ${file.priority}`}
                          color={getPriorityColor(file.priority)}
                          size="small"
                        />
                      </TableCell>
                      
                      <TableCell>
                        <Chip
                          label={file.status}
                          color={getStatusColor(file.status)}
                          size="small"
                          variant="outlined"
                        />
                      </TableCell>
                      
                      <TableCell>
                        <Box>
                          <Typography variant="body2">
                            {formatDate(file.cmcExpiryDate)}
                          </Typography>
                          <Typography 
                            variant="caption" 
                            color={getDaysUntilExpiry(file.cmcExpiryDate) < 0 ? 'error' : 'text.secondary'}
                          >
                            {getDaysUntilExpiry(file.cmcExpiryDate) < 0 
                              ? `Expired ${Math.abs(getDaysUntilExpiry(file.cmcExpiryDate))} days ago`
                              : `${getDaysUntilExpiry(file.cmcExpiryDate)} days left`
                            }
                          </Typography>
                        </Box>
                      </TableCell>
                      
                      <TableCell>
                        <Typography variant="body2">
                          {file.currentResponsibleOfficer.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {file.currentResponsibleOfficer.employeeId}
                        </Typography>
                      </TableCell>
                      
                      <TableCell onClick={(e) => e.stopPropagation()}>
                        <Box display="flex" gap={0.5}>
                          <Tooltip title="View Details">
                            <IconButton size="small" onClick={() => handleFileClick(file)}>
                              <Visibility />
                            </IconButton>
                          </Tooltip>
                          
                          {hasPermission('ENGINEER') && (
                            <Tooltip title="Edit">
                              <IconButton 
                                size="small" 
                                onClick={() => navigate(`/files/${file._id}/edit`)}
                              >
                                <Edit />
                              </IconButton>
                            </Tooltip>
                          )}
                          
                          {hasPermission('ADMIN') && (
                            <Tooltip title="Delete">
                              <IconButton 
                                size="small" 
                                color="error"
                                onClick={() => handleDeleteFile(file)}
                              >
                                <Delete />
                              </IconButton>
                            </Tooltip>
                          )}
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>

            {/* Pagination */}
            <Box display="flex" justifyContent="center" p={2}>
              <Pagination
                count={totalPages}
                page={page}
                onChange={(event, value) => setPage(value)}
                color="primary"
              />
            </Box>
          </CardContent>
        </Card>

        {/* Delete Confirmation Dialog */}
        <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
          <DialogTitle>Confirm Delete</DialogTitle>
          <DialogContent>
            <Typography>
              Are you sure you want to delete the file "{selectedFile?.fileId}"? 
              This action cannot be undone.
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
            <Button onClick={confirmDelete} color="error" variant="contained">
              Delete
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </LocalizationProvider>
  );
};

export default FileList;