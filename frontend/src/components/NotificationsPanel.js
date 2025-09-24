import React, { useEffect, useState } from 'react';
import { Box, Typography, List, ListItem, ListItemText, Button, Badge, IconButton, Drawer } from '@mui/material';
import NotificationsIcon from '@mui/icons-material/Notifications';
import api from '../api';

function NotificationsPanel() {
  const [notifications, setNotifications] = useState([]);
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);

  const fetchNotifications = async () => {
    const res = await api.get('/notifications');
    setNotifications(res.data.data || res.data);
    setUnread((res.data.data || res.data).filter(n => !n.read).length);
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  const handleMarkAsRead = async () => {
    await api.post('/notifications/read');
    fetchNotifications();
  };

  return (
    <>
      <IconButton color="inherit" onClick={handleOpen}>
        <Badge badgeContent={unread} color="error">
          <NotificationsIcon />
        </Badge>
      </IconButton>
      <Drawer anchor="right" open={open} onClose={handleClose}>
        <Box width={350} p={2}>
          <Typography variant="h6" mb={2}>Notifications</Typography>
          <Button onClick={handleMarkAsRead} variant="outlined" sx={{ mb: 2 }}>Mark all as read</Button>
          <List>
            {notifications.length === 0 && <Typography>No notifications</Typography>}
            {notifications.map(n => (
              <ListItem key={n._id} sx={{ bgcolor: n.read ? 'inherit' : '#e3f2fd', mb: 1, borderRadius: 1 }}>
                <ListItemText
                  primary={n.message}
                  secondary={new Date(n.timestamp).toLocaleString()}
                />
              </ListItem>
            ))}
          </List>
        </Box>
      </Drawer>
    </>
  );
}

export default NotificationsPanel;
