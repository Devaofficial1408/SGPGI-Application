import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  Box,
  TextField,
  Button,
  Typography,
  Avatar,
  InputAdornment,
  IconButton,
  Alert,
  Link,
  Divider,
  Grid,
  Card,
  CardContent
} from '@mui/material';
import {
  Engineering,
  Email,
  Lock,
  Visibility,
  VisibilityOff,
  Login as LoginIcon,
  Security,
  AssignmentTurnedIn,
  Notifications
} from '@mui/icons-material';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

import { useAuth } from '../../context/AuthContext';

// Validation schema
const schema = yup.object({
  email: yup
    .string()
    .email('Please enter a valid email')
    .required('Email is required'),
  password: yup
    .string()
    .min(6, 'Password must be at least 6 characters')
    .required('Password is required'),
});

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setError
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      email: '',
      password: ''
    }
  });

  const onSubmit = async (data) => {
    setIsLoading(true);
    
    const result = await login(data.email, data.password);
    
    if (result.success) {
      navigate('/dashboard');
    } else {
      setError('root', { message: result.message || 'Login failed' });
    }
    
    setIsLoading(false);
  };

  const handleTogglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  // Feature highlights
  const features = [
    {
      icon: <AssignmentTurnedIn color="primary" />,
      title: 'File Tracking',
      description: 'Track engineering files and equipment documentation efficiently'
    },
    {
      icon: <Security color="primary" />,
      title: 'Secure Access',
      description: 'Role-based access control with government-grade security'
    },
    {
      icon: <Notifications color="primary" />,
      title: 'Smart Reminders',
      description: 'Automated notifications for CMC expiry and file updates'
    }
  ];

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #FF6600 0%, #0066CC 100%)',
        display: 'flex',
        alignItems: 'center',
        py: 4
      }}
    >
      <Container maxWidth="lg">
        <Grid container spacing={4} alignItems="center">
          {/* Left Section - Branding & Features */}
          <Grid item xs={12} md={6}>
            <Box sx={{ color: 'white', mb: 4 }}>
              <Box display="flex" alignItems="center" mb={2}>
                <Engineering sx={{ fontSize: 60, mr: 2 }} />
                <Box>
                  <Typography variant="h3" fontWeight="bold">
                    SGPGIMS
                  </Typography>
                  <Typography variant="h6" sx={{ opacity: 0.9 }}>
                    Engineering Portal
                  </Typography>
                </Box>
              </Box>
              
              <Typography variant="h5" gutterBottom fontWeight="500">
                File & Document Tracking System
              </Typography>
              
              <Typography variant="body1" sx={{ opacity: 0.9, mb: 4, fontSize: '1.1rem' }}>
                Streamline your engineering documentation workflow with our 
                government-grade digital tracking system. Monitor files, track 
                equipment maintenance, and ensure compliance with automated reminders.
              </Typography>

              <Typography variant="subtitle2" sx={{ opacity: 0.8, mb: 3 }}>
                🏛️ Government of India | Ministry of Health & Family Welfare
              </Typography>
            </Box>

            {/* Features */}
            <Box sx={{ display: { xs: 'none', md: 'block' } }}>
              {features.map((feature, index) => (
                <Card key={index} sx={{ mb: 2, backgroundColor: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)' }}>
                  <CardContent sx={{ py: 2 }}>
                    <Box display="flex" alignItems="center" gap={2}>
                      {feature.icon}
                      <Box>
                        <Typography variant="subtitle1" fontWeight="bold" color="white">
                          {feature.title}
                        </Typography>
                        <Typography variant="body2" color="rgba(255,255,255,0.8)">
                          {feature.description}
                        </Typography>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              ))}
            </Box>
          </Grid>

          {/* Right Section - Login Form */}
          <Grid item xs={12} md={6}>
            <Paper
              elevation={10}
              sx={{
                p: 4,
                borderRadius: 3,
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255, 255, 255, 0.2)'
              }}
            >
              <Box display="flex" flexDirection="column" alignItems="center" mb={3}>
                <Avatar
                  sx={{
                    width: 60,
                    height: 60,
                    background: 'linear-gradient(45deg, #FF6600 30%, #0066CC 90%)',
                    mb: 2
                  }}
                >
                  <LoginIcon sx={{ fontSize: 30 }} />
                </Avatar>
                
                <Typography variant="h4" fontWeight="bold" color="text.primary" gutterBottom>
                  Welcome Back
                </Typography>
                
                <Typography variant="body1" color="text.secondary" textAlign="center">
                  Sign in to access your engineering dashboard
                </Typography>
              </Box>

              <Divider sx={{ mb: 3 }} />

              {/* Error Alert */}
              {errors.root && (
                <Alert severity="error" sx={{ mb: 3 }}>
                  {errors.root.message}
                </Alert>
              )}

              {/* Login Form */}
              <form onSubmit={handleSubmit(onSubmit)}>
                <TextField
                  fullWidth
                  label="Email Address"
                  type="email"
                  variant="outlined"
                  margin="normal"
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Email color="action" />
                      </InputAdornment>
                    ),
                  }}
                  error={!!errors.email}
                  helperText={errors.email?.message}
                  {...register('email')}
                />

                <TextField
                  fullWidth
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  variant="outlined"
                  margin="normal"
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Lock color="action" />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={handleTogglePasswordVisibility}
                          edge="end"
                        >
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                  error={!!errors.password}
                  helperText={errors.password?.message}
                  {...register('password')}
                />

                <Button
                  type="submit"
                  fullWidth
                  variant="contained"
                  size="large"
                  disabled={isLoading}
                  sx={{
                    mt: 3,
                    mb: 2,
                    py: 1.5,
                    background: 'linear-gradient(45deg, #FF6600 30%, #0066CC 90%)',
                    fontSize: '1.1rem',
                    fontWeight: 'bold',
                    '&:hover': {
                      background: 'linear-gradient(45deg, #E55100 30%, #004499 90%)',
                    }
                  }}
                >
                  {isLoading ? 'Signing In...' : 'Sign In'}
                </Button>

                <Box textAlign="center" mt={2}>
                  <Link href="#" variant="body2" color="primary">
                    Forgot your password?
                  </Link>
                </Box>
              </form>

              {/* Demo Credentials */}
              <Box sx={{ mt: 3, p: 2, bgcolor: 'grey.50', borderRadius: 2 }}>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  Demo Credentials:
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Admin: admin@sgpgims.ac.in / admin123<br />
                  Engineer: engineer@sgpgims.ac.in / engineer123
                </Typography>
              </Box>

              <Box textAlign="center" mt={3}>
                <Typography variant="caption" color="text.secondary">
                  © 2026 SGPGIMS. All rights reserved.
                </Typography>
              </Box>
            </Paper>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default Login;