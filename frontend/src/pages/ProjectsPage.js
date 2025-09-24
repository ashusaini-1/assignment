import React, { useEffect, useState, useMemo } from 'react';
import { Box, Typography, Grid, Card, CardContent, Button, List, ListItem, ListItemText, Collapse, Dialog, DialogTitle, DialogContent, TextField, DialogActions, Chip, Stack, Divider } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import api from '../api';
import { useNavigate } from 'react-router-dom';
import { useUI } from '../context/UIContext';

function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [expanded, setExpanded] = useState({});
  const [tasks, setTasks] = useState({});
  const [createOpen, setCreateOpen] = useState(false);
  const [createProject, setCreateProject] = useState({ title: '', description: '' });
  const [createTaskOpen, setCreateTaskOpen] = useState(false);
  const [createProjectId, setCreateProjectId] = useState('');
  const [form, setForm] = useState({ title: '', description: '', priority: 'Medium', status: 'Todo', due_date: '' });
  const navigate = useNavigate();
  const { setLoading, showError } = useUI();

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res = await api.get('/projects');
        setProjects(res.data.data || res.data);
      } catch (err) {
        showError('Failed to load projects');
        setProjects([]);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const taskStats = useMemo(() => {
    const stats = {};
    Object.keys(tasks).forEach(pid => {
      const list = tasks[pid] || [];
      stats[pid] = {
        Todo: list.filter(t => t.status === 'Todo').length,
        'In Progress': list.filter(t => t.status === 'In Progress').length,
        Done: list.filter(t => t.status === 'Done').length,
      };
    });
    return stats;
  }, [tasks]);

  const loadTasks = async (projectId) => {
    setLoading(true);
    try {
      const res = await api.get('/tasks', { params: { project: projectId } });
      setTasks(prev => ({ ...prev, [projectId]: res.data.data || res.data }));
    } catch (err) {
      showError('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  const handleExpand = async (projectId) => {
    const next = !expanded[projectId];
    setExpanded(prev => ({ ...prev, [projectId]: next }));
    if (next && !tasks[projectId]) {
      await loadTasks(projectId);
    }
  };

  const openCreateTask = (projectId) => {
    setCreateProjectId(projectId);
    setForm({ title: '', description: '', priority: 'Medium', status: 'Todo', due_date: '' });
    setCreateTaskOpen(true);
  };
  const closeCreateTask = () => setCreateTaskOpen(false);
  const handleTaskChange = e => setForm({ ...form, [e.target.name]: e.target.value });
  const submitCreateTask = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/tasks', { ...form, project: createProjectId });
      const created = res.data.data || res.data;
      setTasks(prev => ({ ...prev, [createProjectId]: [ ...(prev[createProjectId] || []), created ] }));
      setCreateTaskOpen(false);
    } catch (err) {
      showError('Failed to create task');
    } finally {
      setLoading(false);
    }
  };

  const openCreateProject = () => setCreateOpen(true);
  const closeCreateProject = () => setCreateOpen(false);
  const handleProjectChange = e => setCreateProject({ ...createProject, [e.target.name]: e.target.value });
  const submitCreateProject = async (e) => {
    e.preventDefault();
    if (!createProject.title) return;
    setLoading(true);
    try {
      const res = await api.post('/projects', createProject);
      const created = res.data.data || res.data;
      setProjects(prev => [created, ...prev]);
      setCreateOpen(false);
      setCreateProject({ title: '', description: '' });
    } catch (err) {
      showError('Failed to create project');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box p={3} bgcolor="#f5f6fa" minHeight="100vh">
      <Box display="flex" alignItems="center" justifyContent="space-between" mb={3}>
        <Typography variant="h4" fontWeight={700}>Projects</Typography>
        <Button variant="contained" onClick={openCreateProject}>New Project</Button>
      </Box>
      <Grid container spacing={3}>
        {projects.map(project => (
          <Grid item xs={12} md={6} lg={4} key={project._id}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography variant="h6" sx={{ cursor: 'pointer' }} onClick={() => navigate(`/projects/${project._id}`)}>{project.title}</Typography>
                    <Typography color="text.secondary" variant="body2">{project.description || 'No description'}</Typography>
                  </Box>
                  <Button size="small" onClick={() => handleExpand(project._id)} endIcon={expanded[project._id] ? <ExpandLessIcon /> : <ExpandMoreIcon />}>
                    {expanded[project._id] ? 'Hide' : 'Show'}
                  </Button>
                </Box>

                <Divider sx={{ my: 2 }} />

                <Stack direction="row" spacing={1} mb={1}>
                  <Chip label={`Todo: ${(taskStats[project._id]?.Todo) || 0}`} size="small" />
                  <Chip label={`In Progress: ${(taskStats[project._id]?.['In Progress']) || 0}`} size="small" color="warning" />
                  <Chip label={`Done: ${(taskStats[project._id]?.Done) || 0}`} size="small" color="success" />
                </Stack>

                <Box display="flex" justifyContent="flex-end" mb={1}>
                  <Button variant="outlined" size="small" onClick={() => openCreateTask(project._id)}>Add Task</Button>
                </Box>

                <Collapse in={expanded[project._id]} timeout="auto" unmountOnExit>
                  <List>
                    {(tasks[project._id] || []).map(task => (
                      <ListItem key={task._id} button onClick={() => navigate(`/tasks/${task._id}`)}>
                        <ListItemText
                          primary={task.title}
                          secondary={`Status: ${task.status} | Priority: ${task.priority}${task.due_date ? ` | Due: ${new Date(task.due_date).toLocaleDateString()}` : ''}`}
                        />
                      </ListItem>
                    ))}
                    {(tasks[project._id] && tasks[project._id].length === 0) && (
                      <Typography color="text.secondary" px={2} pb={1}>No tasks yet.</Typography>
                    )}
                  </List>
                </Collapse>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Dialog open={createTaskOpen} onClose={closeCreateTask} fullWidth maxWidth="sm">
        <DialogTitle>Add Task</DialogTitle>
        <form onSubmit={submitCreateTask}>
          <DialogContent>
            <TextField label="Title" name="title" value={form.title} onChange={handleTaskChange} fullWidth margin="normal" required />
            <TextField label="Description" name="description" value={form.description} onChange={handleTaskChange} fullWidth margin="normal" />
            <TextField label="Priority" name="priority" value={form.priority} onChange={handleTaskChange} fullWidth margin="normal" />
            <TextField label="Status" name="status" value={form.status} onChange={handleTaskChange} fullWidth margin="normal" />
            <TextField label="Due Date" name="due_date" type="date" value={form.due_date} onChange={handleTaskChange} fullWidth margin="normal" InputLabelProps={{ shrink: true }} />
          </DialogContent>
          <DialogActions>
            <Button onClick={closeCreateTask}>Cancel</Button>
            <Button type="submit" variant="contained">Add</Button>
          </DialogActions>
        </form>
      </Dialog>

      <Dialog open={createOpen} onClose={closeCreateProject} fullWidth maxWidth="sm">
        <DialogTitle>New Project</DialogTitle>
        <form onSubmit={submitCreateProject}>
          <DialogContent>
            <TextField label="Title" name="title" value={createProject.title} onChange={handleProjectChange} fullWidth margin="normal" required />
            <TextField label="Description" name="description" value={createProject.description} onChange={handleProjectChange} fullWidth margin="normal" />
          </DialogContent>
          <DialogActions>
            <Button onClick={closeCreateProject}>Cancel</Button>
            <Button type="submit" variant="contained">Create</Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
}

export default ProjectsPage;
