import React from 'react';
import { Box, CircularProgress, Typography } from '@mui/material';
import { Engineering } from '@mui/icons-material';

const LoadingSpinner = ({ message = 'Loading...' }) => {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #FF6600, #0066CC)',
        color: 'white'
      }}
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 3,
          p: 4,
          borderRadius: 4,
          backgroundColor: 'rgba(255, 255, 255, 0.1)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.2)'
        }}
      >
        <Engineering sx={{ fontSize: 60, mb: 1 }} />
        
        <Typography variant="h4" fontWeight="bold" textAlign="center">
          SGPGIMS
        </Typography>
        
        <Typography variant="subtitle1" textAlign="center" sx={{ opacity: 0.9 }}>
          Engineering File & Document Tracking
        </Typography>
        
        <CircularProgress 
          size={40} 
          thickness={4}
          sx={{ 
            color: 'white',
            mt: 2
          }} 
        />
        
        <Typography variant="body1" textAlign="center" sx={{ mt: 1, opacity: 0.8 }}>
          {message}
        </Typography>
      </Box>
      
      <Box sx={{ position: 'absolute', bottom: 20 }}>
        <Typography variant="caption" sx={{ opacity: 0.7 }}>
          Government of India
        </Typography>
      </Box>
    </Box>
  );
};

export default LoadingSpinner;