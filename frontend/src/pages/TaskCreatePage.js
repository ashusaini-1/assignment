import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Box, Paper, Typography, TextField, MenuItem, Button } from '@mui/material';
import api from '../api';
import { useUI } from '../context/UIContext';

function useQuery() {
  const { search } = useLocation();
  return useMemo(() => new URLSearchParams(search), [search]);
}

function TaskCreatePage() {
  const query = useQuery();
  const presetProject = query.get('project') || '';
  const navigate = useNavigate();
  const { setLoading, showError } = useUI();
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [projectName, setProjectName] = useState('');
  const [form, setForm] = useState({
    title: '',
    description: '',
    status: 'Todo',
    priority: 'Medium',
    assignee: '',
    due_date: ''
  });

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const [pRes, uRes] = await Promise.all([
          api.get('/projects'),
          api.get('/users')
        ]);
        const projList = pRes.data.data || pRes.data;
        setProjects(projList);
        setUsers(uRes.data.data || uRes.data);
        if (presetProject) {
          const found = projList.find(p => p._id === presetProject);
          if (found) setProjectName(found.title);
        }
      } catch (err) {
        showError('Failed to load form data');
      } finally {
        setLoading(false);
      }
    })();
  }, [presetProject, setLoading, showError]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const resolveProjectId = async () => {
    if (presetProject) return presetProject;
    const byTitle = projects.find(p => (p.title || '').trim().toLowerCase() === (projectName || '').trim().toLowerCase());
    if (byTitle) return byTitle._id;
    const created = await api.post('/projects', { title: projectName, description: '' });
    const proj = created.data.data || created.data;
    return proj._id;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!projectName && !presetProject) {
      showError('Project name is required');
      return;
    }
    setLoading(true);
    try {
      const projectId = await resolveProjectId();
      const res = await api.post('/tasks', { ...form, project: projectId });
      const created = res.data.data || res.data;
      navigate(`/tasks/${created._id}`);
    } catch (err) {
      showError('Failed to create task');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box p={3} bgcolor="#f5f6fa" minHeight="100vh">
      <Paper sx={{ p: 3, maxWidth: 720, mx: 'auto' }}>
        <Typography variant="h5" mb={2}>Create Task</Typography>
        <form onSubmit={handleSubmit}>
          <TextField
            label="Project Name"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            fullWidth
            margin="normal"
            required={!presetProject}
            helperText={presetProject ? 'Preset by query. You can change the name to create/use another project.' : ''}
          />
          <TextField label="Title" name="title" value={form.title} onChange={handleChange} fullWidth margin="normal" required />
          <TextField label="Description" name="description" value={form.description} onChange={handleChange} fullWidth margin="normal" multiline minRows={3} />
          <TextField select label="Status" name="status" value={form.status} onChange={handleChange} fullWidth margin="normal">
            <MenuItem value="Todo">Todo</MenuItem>
            <MenuItem value="In Progress">In Progress</MenuItem>
            <MenuItem value="Done">Done</MenuItem>
          </TextField>
          <TextField select label="Priority" name="priority" value={form.priority} onChange={handleChange} fullWidth margin="normal">
            <MenuItem value="Low">Low</MenuItem>
            <MenuItem value="Medium">Medium</MenuItem>
            <MenuItem value="High">High</MenuItem>
          </TextField>
          <TextField select label="Assignee" name="assignee" value={form.assignee} onChange={handleChange} fullWidth margin="normal">
            <MenuItem value="">Unassigned</MenuItem>
            {users.map(u => (
              <MenuItem key={u._id} value={u._id}>{u.name}</MenuItem>
            ))}
          </TextField>
          <TextField label="Due Date" name="due_date" type="date" value={form.due_date} onChange={handleChange} fullWidth margin="normal" InputLabelProps={{ shrink: true }} />
          <Box mt={2} display="flex" justifyContent="flex-end">
            <Button onClick={() => navigate(-1)} sx={{ mr: 1 }}>Cancel</Button>
            <Button type="submit" variant="contained">Create Task</Button>
          </Box>
        </form>
      </Paper>
    </Box>
  );
}

export default TaskCreatePage;
