import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Box, Typography, List, ListItem, ListItemText, Button, Dialog, DialogTitle, DialogContent, TextField, DialogActions } from '@mui/material';
import api from '../api';

function ProjectDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', priority: 'Medium', status: 'Todo', due_date: '' });

  useEffect(() => {
    api.get(`/projects/${id}`).then(res => setProject(res.data.data || res.data)).catch(() => setProject(null));
    api.get('/tasks', { params: { project: id } }).then(res => setTasks(res.data.data || res.data)).catch(() => setTasks([]));
  }, [id]);

  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      const res = await api.post('/tasks', { ...form, project: id });
      setTasks(prev => [...prev, res.data.data]);
      setOpen(false);
      setForm({ title: '', description: '', priority: 'Medium', status: 'Todo', due_date: '' });
    } catch (err) {
      console.error(err)
    }
  };

  const handleTaskClick = (taskId) => {
    navigate(`/tasks/${taskId}`);
  };

  return (
    <Box p={3} bgcolor="#f5f6fa" minHeight="100vh">
      <Typography variant="h4" mb={2}>{project?.title || 'Project'}</Typography>
      <Typography color="text.secondary" mb={3}>{project?.description}</Typography>
      <Button variant="contained" color="primary" onClick={handleOpen} sx={{ mb: 2 }}>Add Task</Button>
      <List>
        {tasks.map(task => (
          <ListItem key={task._id} button onClick={() => handleTaskClick(task._id)}>
            <ListItemText
              primary={task.title}
              secondary={`Status: ${task.status} | Priority: ${task.priority} | Due: ${task.due_date ? new Date(task.due_date).toLocaleDateString() : 'N/A'}`}
            />
          </ListItem>
        ))}
      </List>
      <Dialog open={open} onClose={handleClose}>
        <DialogTitle>Add Task</DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent>
            <TextField label="Title" name="title" value={form.title} onChange={handleChange} fullWidth margin="normal" required />
            <TextField label="Description" name="description" value={form.description} onChange={handleChange} fullWidth margin="normal" />
            <TextField label="Priority" name="priority" value={form.priority} onChange={handleChange} fullWidth margin="normal" />
            <TextField label="Status" name="status" value={form.status} onChange={handleChange} fullWidth margin="normal" />
            <TextField label="Due Date" name="due_date" type="date" value={form.due_date} onChange={handleChange} fullWidth margin="normal" InputLabelProps={{ shrink: true }} />
          </DialogContent>
          <DialogActions>
            <Button onClick={handleClose}>Cancel</Button>
            <Button type="submit" variant="contained">Add</Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
}

export default ProjectDetailPage;
