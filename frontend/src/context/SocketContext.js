import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import { toast } from 'react-toastify';

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const { user, token, isAuthenticated } = useAuth();
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (isAuthenticated && user && token) {
      // Initialize socket connection
      const newSocket = io(process.env.REACT_APP_SERVER_URL || 'http://localhost:5000', {
        auth: {
          token
        },
        transports: ['websocket', 'polling']
      });

      // Connection event handlers
      newSocket.on('connect', () => {
        console.log('✅ Socket connected:', newSocket.id);
        setIsConnected(true);
        
        // Join user-specific room
        newSocket.emit('join-user', user._id);
      });

      newSocket.on('disconnect', () => {
        console.log('❌ Socket disconnected');
        setIsConnected(false);
      });

      newSocket.on('connect_error', (error) => {
        console.error('🔴 Socket connection error:', error);
        setIsConnected(false);
      });

      // Notification event handlers
      newSocket.on('notification', (notification) => {
        console.log('🔔 New notification received:', notification);
        
        // Add to notifications list
        setNotifications(prev => [notification, ...prev]);
        setUnreadCount(prev => prev + 1);
        
        // Show toast notification
        showNotificationToast(notification);
      });

      newSocket.on('file-update', (fileUpdate) => {
        console.log('📄 File update received:', fileUpdate);
        
        // Show update notification
        toast.info(`File ${fileUpdate.fileId} has been updated`, {
          position: 'top-right',
          autoClose: 5000,
        });
        
        // Trigger any file update callbacks
        window.dispatchEvent(new CustomEvent('fileUpdate', { detail: fileUpdate }));
      });

      newSocket.on('reminder', (reminder) => {
        console.log('⏰ Reminder received:', reminder);
        
        // Show reminder toast
        toast.warning(reminder.message, {
          position: 'top-right',
          autoClose: 8000,
          toastId: `reminder-${reminder.fileId}` // Prevent duplicates
        });
      });

      newSocket.on('expiry-warning', (warning) => {
        console.log('⚠️ Expiry warning received:', warning);
        
        // Show critical warning
        toast.error(`🚨 ${warning.message}`, {
          position: 'top-center',
          autoClose: 10000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          toastId: `expiry-${warning.fileId}`
        });
      });

      newSocket.on('sla-breach', (breach) => {
        console.log('🔴 SLA breach received:', breach);
        
        // Show critical SLA breach notification
        toast.error(`🔴 SLA BREACH: ${breach.message}`, {
          position: 'top-center',
          autoClose: false, // Keep visible
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          toastId: `sla-${breach.fileId}`
        });
      });

      newSocket.on('system-message', (message) => {
        console.log('💬 System message received:', message);
        
        // Show system message
        toast.info(message.text, {
          position: 'bottom-right',
          autoClose: 6000,
        });
      });

      setSocket(newSocket);

      // Cleanup on unmount
      return () => {
        console.log('🧹 Cleaning up socket connection');
        newSocket.close();
      };
    } else {
      // User not authenticated, cleanup socket
      if (socket) {
        socket.close();
        setSocket(null);
        setIsConnected(false);
      }
    }
  }, [isAuthenticated, user, token]);

  // Function to show notification toast based on type
  const showNotificationToast = (notification) => {
    const { type, title, message, priority } = notification;
    
    let toastOptions = {
      position: 'top-right',
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
    };

    switch (priority) {
      case 'CRITICAL':
        toastOptions.autoClose = false;
        toastOptions.position = 'top-center';
        break;
      case 'HIGH':
        toastOptions.autoClose = 8000;
        break;
      case 'MEDIUM':
        toastOptions.autoClose = 5000;
        break;
      case 'LOW':
        toastOptions.autoClose = 3000;
        break;
      default:
        toastOptions.autoClose = 5000;
    }

    const notificationText = `${title}: ${message}`;

    switch (type) {
      case 'EXPIRY_WARNING':
        toast.warning(`⚠️ ${notificationText}`, toastOptions);
        break;
      case 'SLA_BREACH':
        toast.error(`🔴 ${notificationText}`, toastOptions);
        break;
      case 'REMINDER':
        toast.info(`⏰ ${notificationText}`, toastOptions);
        break;
      case 'FILE_TRANSFER':
        toast.success(`📤 ${notificationText}`, toastOptions);
        break;
      case 'ALERT':
        toast.error(`🚨 ${notificationText}`, toastOptions);
        break;
      case 'SYSTEM':
        toast.info(`💬 ${notificationText}`, toastOptions);
        break;
      default:
        toast.info(`📢 ${notificationText}`, toastOptions);
    }
  };

  // Function to emit events
  const emitEvent = (eventName, data) => {
    if (socket && isConnected) {
      socket.emit(eventName, data);
    } else {
      console.warn('⚠️ Socket not connected. Cannot emit event:', eventName);
    }
  };

  // Function to join a room (e.g., department room)
  const joinRoom = (roomName) => {
    emitEvent('join-room', roomName);
  };

  // Function to leave a room
  const leaveRoom = (roomName) => {
    emitEvent('leave-room', roomName);
  };

  // Function to mark notification as read
  const markNotificationRead = (notificationId) => {
    setNotifications(prev => 
      prev.map(notif => 
        notif._id === notificationId 
          ? { ...notif, isRead: true }
          : notif
      )
    );
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  // Function to clear all notifications
  const clearNotifications = () => {
    setNotifications([]);
    setUnreadCount(0);
  };

  // Function to send file update notification
  const notifyFileUpdate = (fileId, updateType, message) => {
    emitEvent('file-updated', {
      fileId,
      updateType,
      message,
      timestamp: new Date().toISOString(),
      userId: user._id
    });
  };

  const value = {
    socket,
    isConnected,
    notifications,
    unreadCount,
    emitEvent,
    joinRoom,
    leaveRoom,
    markNotificationRead,
    clearNotifications,
    notifyFileUpdate
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (context === undefined) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};

export default SocketContext;