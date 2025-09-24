import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TextField, Button, Box, Typography, Paper } from '@mui/material';
import api from '../api';
import { useUI } from '../context/UIContext';

function SignupPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();
  const { setLoading, showError } = useUI();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccess('');
    try {
      await api.post('/auth/signup', { name, email, password });
      setSuccess('Signup successful! Please login.');
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      showError(err.response?.data?.message || 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh" sx={{ background: 'linear-gradient(180deg,#f5f6fa,#eef2f7)' }}>
      <Paper elevation={8} sx={{ p: { xs: 3, md: 4 }, width: '100%', maxWidth: 480, borderRadius: 3 }}>
        <Typography variant="h5" mb={2} align="center" fontWeight={700}>Create your account</Typography>
        <Typography variant="body2" color="text.secondary" align="center" mb={2}>Join TeamTasker to manage your projects</Typography>
        <form onSubmit={handleSubmit}>
          <TextField
            label="Name"
            value={name}
            onChange={e => setName(e.target.value)}
            fullWidth
            margin="normal"
            required
          />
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
          {success && <Typography color="primary" variant="body2">{success}</Typography>}
          <Button type="submit" variant="contained" color="primary" fullWidth sx={{ mt: 2, py: 1.2 }}>
            Sign Up
          </Button>
          <Button color="secondary" fullWidth sx={{ mt: 1 }} onClick={() => navigate('/login')}>
            Already have an account? Login
          </Button>
        </form>
      </Paper>
    </Box>
  );
}

export default SignupPage;
