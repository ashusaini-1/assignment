import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TextField, Button, Box, Typography, Paper } from '@mui/material';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { useUI } from '../context/UIContext';

function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();
  const { login } = useAuth();
  const { setLoading, showError } = useUI();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/auth/login', { email, password });
      login(res.data.data.user, res.data.data.token);
      navigate('/projects');
    } catch (err) {
      showError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh" sx={{ background: 'linear-gradient(180deg,#f5f6fa,#eef2f7)' }}>
      <Paper elevation={8} sx={{ p: { xs: 3, md: 4 }, width: '100%', maxWidth: 420, borderRadius: 3 }}>
        <Typography variant="h5" mb={2} align="center" fontWeight={700}>Welcome back</Typography>
        <Typography variant="body2" color="text.secondary" align="center" mb={2}>Sign in to continue to TeamTasker</Typography>
        <form onSubmit={handleSubmit}>
          <TextField
            label="Email"
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            fullWidth
            margin="normal"
            required
          />
          <TextField
            label="Password"
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            fullWidth
            margin="normal"
            required
          />
          <Button type="submit" variant="contained" color="primary" fullWidth sx={{ mt: 2, py: 1.2 }}>
            Login
          </Button>
          <Button color="secondary" fullWidth sx={{ mt: 1 }} onClick={() => navigate('/signup')}>
            Don't have an account? Sign up
          </Button>
        </form>
      </Paper>
    </Box>
  );
}

export default LoginPage;
