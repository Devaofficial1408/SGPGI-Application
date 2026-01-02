import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../common/LoadingSpinner';

const ProtectedRoute = ({ children, requiredRole = null }) => {
  const { isAuthenticated, isLoading, user, hasPermission } = useAuth();

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Check role-based access
  if (requiredRole && !hasPermission(requiredRole)) {
    return (
      <div style={{ 
        padding: '50px', 
        textAlign: 'center',
        background: '#f8f9fa',
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <div>
          <h2 style={{ color: '#dc3545', marginBottom: '20px' }}>Access Denied</h2>
          <p style={{ fontSize: '18px', color: '#6c757d', marginBottom: '20px' }}>
            You don't have permission to access this page.
          </p>
          <p style={{ fontSize: '16px', color: '#6c757d' }}>
            Required role: <strong>{requiredRole}</strong><br />
            Your role: <strong>{user?.role}</strong>
          </p>
          <button 
            onClick={() => window.history.back()}
            style={{
              marginTop: '20px',
              padding: '10px 20px',
              backgroundColor: '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '5px',
              cursor: 'pointer',
              fontSize: '16px'
            }}
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  // Render children or outlet for nested routes
  return children ? children : <Outlet />;
};

export default ProtectedRoute;