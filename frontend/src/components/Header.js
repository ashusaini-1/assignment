import React from 'react';
import { AppBar, Toolbar, Typography, Button, Box } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import NotificationsPanel from './NotificationsPanel';

function Header() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <AppBar position="static" color="primary">
      <Toolbar>
        <Typography variant="h6" sx={{ flexGrow: 1, cursor: 'pointer' }} onClick={() => navigate('/projects')}>
          TeamTasker
        </Typography>
        {user && (
          <Box display="flex" alignItems="center">
            <Button color="inherit" onClick={() => navigate('/projects')}>Projects</Button>
            <Button color="inherit" onClick={() => navigate('/dashboard')}>Analytics</Button>
            <Button color="inherit" onClick={() => navigate('/tasks/new')}>Create Task</Button>
            <NotificationsPanel />
            <Button color="inherit" onClick={handleLogout}>Logout</Button>
          </Box>
        )}
      </Toolbar>
    </AppBar>
  );
}

export default Header;
