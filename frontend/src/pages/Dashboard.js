import React, { useState, useEffect } from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  Chip,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  LinearProgress,
  Alert,
  Avatar,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  Description,
  TrendingUp,
  Warning,
  CheckCircle,
  Error,
  Notifications,
  Add,
  Visibility,
  Engineering,
  Assignment,
  Schedule,
  Person
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';

import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import LoadingSpinner from '../components/common/LoadingSpinner';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, hasPermission } = useAuth();
  const { notifications, unreadCount } = useSocket();

  // Mock data for demonstration - in real app, fetch from API
  const [dashboardStats, setDashboardStats] = useState({
    totalFiles: 156,
    activeFiles: 98,
    expiringFiles: 23,
    expiredFiles: 12,
    pendingFiles: 35,
    recentActivity: [
      {
        id: 1,
        type: 'file_created',
        message: 'New file created for MRI Machine',
        time: '2 hours ago',
        priority: 'medium'
      },
      {
        id: 2,
        type: 'cmc_expiring',
        message: 'CMC expiring in 5 days for CT Scanner',
        time: '4 hours ago',
        priority: 'high'
      },
      {
        id: 3,
        type: 'file_updated',
        message: 'File updated for Ventilator Unit',
        time: '1 day ago',
        priority: 'low'
      }
    ],
    priorityDistribution: [
      { name: 'Green', value: 78, color: '#4caf50' },
      { name: 'Yellow', value: 45, color: '#ff9800' },
      { name: 'Red', value: 33, color: '#f44336' }
    ],
    departmentStats: [
      { department: 'Electrical', files: 45, expiring: 8 },
      { department: 'Mechanical', files: 32, expiring: 5 },
      { department: 'Biomedical', files: 38, expiring: 7 },
      { department: 'IT', files: 25, expiring: 2 },
      { department: 'HVAC', files: 16, expiring: 1 }
    ]
  });

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'RED': return '#f44336';
      case 'YELLOW': return '#ff9800';
      case 'GREEN': return '#4caf50';
      default: return '#9e9e9e';
    }
  };

  const getPriorityIcon = (priority) => {
    switch (priority) {
      case 'RED': return <Error sx={{ color: '#f44336' }} />;
      case 'YELLOW': return <Warning sx={{ color: '#ff9800' }} />;
      case 'GREEN': return <CheckCircle sx={{ color: '#4caf50' }} />;
      default: return <CheckCircle sx={{ color: '#9e9e9e' }} />;
    }
  };

  const StatCard = ({ title, value, icon, color, subtitle, onClick }) => (
    <Card
      sx={{
        height: '100%',
        cursor: onClick ? 'pointer' : 'default',
        transition: 'transform 0.2s, box-shadow 0.2s',
        '&:hover': onClick ? {
          transform: 'translateY(-2px)',
          boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
        } : {}
      }}
      onClick={onClick}
    >
      <CardContent>
        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Box>
            <Typography variant="h4" fontWeight="bold" color={color}>
              {value}
            </Typography>
            <Typography variant="h6" color="text.primary" gutterBottom>
              {title}
            </Typography>
            {subtitle && (
              <Typography variant="body2" color="text.secondary">
                {subtitle}
              </Typography>
            )}
          </Box>
          <Avatar
            sx={{
              bgcolor: color,
              width: 56,
              height: 56
            }}
          >
            {icon}
          </Avatar>
        </Box>
      </CardContent>
    </Card>
  );

  const QuickActionCard = ({ title, description, icon, color, onClick }) => (
    <Card
      sx={{
        cursor: 'pointer',
        transition: 'transform 0.2s, box-shadow 0.2s',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
        }
      }}
      onClick={onClick}
    >
      <CardContent sx={{ textAlign: 'center', py: 3 }}>
        <Avatar
          sx={{
            bgcolor: color,
            width: 64,
            height: 64,
            mx: 'auto',
            mb: 2
          }}
        >
          {icon}
        </Avatar>
        <Typography variant="h6" fontWeight="bold" gutterBottom>
          {title}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {description}
        </Typography>
      </CardContent>
    </Card>
  );

  return (
    <Box>
      {/* Header */}
      <Box mb={4}>
        <Box display="flex" alignItems="center" gap={2} mb={2}>
          <DashboardIcon sx={{ fontSize: 32, color: 'primary.main' }} />
          <Typography variant="h4" fontWeight="bold">
            Dashboard
          </Typography>
        </Box>
        
        <Alert severity="info" sx={{ mb: 2 }}>
          <Typography variant="body2">
            Welcome back, <strong>{user?.name}</strong>! You have {unreadCount} unread notifications and {dashboardStats.expiringFiles} files expiring soon.
          </Typography>
        </Alert>
      </Box>

      <Grid container spacing={3}>
        {/* Stats Cards */}
        <Grid item xs={12} sm={6} lg={3}>
          <StatCard
            title="Total Files"
            value={dashboardStats.totalFiles}
            icon={<Description />}
            color="primary.main"
            subtitle="All engineering files"
            onClick={() => navigate('/files')}
          />
        </Grid>
        
        <Grid item xs={12} sm={6} lg={3}>
          <StatCard
            title="Active Files"
            value={dashboardStats.activeFiles}
            icon={<CheckCircle />}
            color="success.main"
            subtitle="Currently active"
            onClick={() => navigate('/files?status=ACTIVE')}
          />
        </Grid>
        
        <Grid item xs={12} sm={6} lg={3}>
          <StatCard
            title="Expiring Soon"
            value={dashboardStats.expiringFiles}
            icon={<Warning />}
            color="warning.main"
            subtitle="CMC expiring < 30 days"
            onClick={() => navigate('/files?priority=YELLOW')}
          />
        </Grid>
        
        <Grid item xs={12} sm={6} lg={3}>
          <StatCard
            title="Expired"
            value={dashboardStats.expiredFiles}
            icon={<Error />}
            color="error.main"
            subtitle="Requires immediate attention"
            onClick={() => navigate('/files?priority=RED')}
          />
        </Grid>

        {/* Quick Actions */}
        <Grid item xs={12}>
          <Typography variant="h5" fontWeight="bold" gutterBottom>
            Quick Actions
          </Typography>
          <Grid container spacing={2}>
            {hasPermission('ENGINEER') && (
              <Grid item xs={12} sm={6} md={3}>
                <QuickActionCard
                  title="Create New File"
                  description="Add a new engineering file"
                  icon={<Add />}
                  color="primary.main"
                  onClick={() => navigate('/files/create')}
                />
              </Grid>
            )}
            
            <Grid item xs={12} sm={6} md={3}>
              <QuickActionCard
                title="View All Files"
                description="Browse all engineering files"
                icon={<Visibility />}
                color="secondary.main"
                onClick={() => navigate('/files')}
              />
            </Grid>
            
            <Grid item xs={12} sm={6} md={3}>
              <QuickActionCard
                title="Notifications"
                description={`${unreadCount} unread notifications`}
                icon={<Notifications />}
                color="warning.main"
                onClick={() => navigate('/notifications')}
              />
            </Grid>
            
            <Grid item xs={12} sm={6} md={3}>
              <QuickActionCard
                title="Profile Settings"
                description="Update your profile"
                icon={<Person />}
                color="info.main"
                onClick={() => navigate('/profile')}
              />
            </Grid>
          </Grid>
        </Grid>

        {/* Priority Distribution Chart */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                Files by Priority
              </Typography>
              <Box sx={{ height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={dashboardStats.priorityDistribution}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      dataKey="value"
                      label={({ name, value }) => `${name}: ${value}`}
                    >
                      {dashboardStats.priorityDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Department Statistics */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                Department Overview
              </Typography>
              <Box sx={{ height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dashboardStats.departmentStats}>
                    <XAxis dataKey="department" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="files" fill="#FF6600" name="Total Files" />
                    <Bar dataKey="expiring" fill="#f44336" name="Expiring Files" />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Activity */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                Recent Activity
              </Typography>
              <List>
                {dashboardStats.recentActivity.map((activity, index) => (
                  <React.Fragment key={activity.id}>
                    <ListItem>
                      <ListItemIcon>
                        {activity.type === 'cmc_expiring' ? <Warning color="warning" /> :
                         activity.type === 'file_created' ? <Add color="primary" /> :
                         <Assignment color="info" />}
                      </ListItemIcon>
                      <ListItemText
                        primary={activity.message}
                        secondary={activity.time}
                      />
                      <Chip
                        label={activity.priority}
                        size="small"
                        color={
                          activity.priority === 'high' ? 'error' :
                          activity.priority === 'medium' ? 'warning' : 'default'
                        }
                      />
                    </ListItem>
                    {index < dashboardStats.recentActivity.length - 1 && <Divider />}
                  </React.Fragment>
                ))}
              </List>
              <Box textAlign="center" mt={2}>
                <Button variant="outlined" onClick={() => navigate('/notifications')}>
                  View All Activity
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Current User Info */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                Your Profile
              </Typography>
              <Box display="flex" alignItems="center" gap={2} mb={2}>
                <Avatar
                  sx={{
                    bgcolor: 'primary.main',
                    width: 48,
                    height: 48,
                    fontSize: '1.5rem'
                  }}
                >
                  {user?.name?.charAt(0)}
                </Avatar>
                <Box>
                  <Typography variant="subtitle1" fontWeight="bold">
                    {user?.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {user?.employeeId}
                  </Typography>
                </Box>
              </Box>
              
              <Box mb={2}>
                <Typography variant="body2" color="text.secondary">Department:</Typography>
                <Typography variant="body1">{user?.department?.replace(/_/g, ' ')}</Typography>
              </Box>
              
              <Box mb={2}>
                <Typography variant="body2" color="text.secondary">Role:</Typography>
                <Chip
                  label={user?.role?.replace(/_/g, ' ')}
                  color="primary"
                  size="small"
                />
              </Box>
              
              <Button
                fullWidth
                variant="outlined"
                onClick={() => navigate('/profile')}
                sx={{ mt: 2 }}
              >
                Edit Profile
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;