import React from 'react';
import { Backdrop, CircularProgress } from '@mui/material';

function LoadingOverlay({ open }) {
  return (
    <Backdrop open={open} sx={{ zIndex: 2000, color: '#fff' }}>
      <CircularProgress color="inherit" />
    </Backdrop>
  );
}

export default LoadingOverlay;
