import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Box, Typography, TextField, Button, Paper, List, ListItem, ListItemText, MenuItem } from '@mui/material';
import api from '../api';
import { useUI } from '../context/UIContext';
import ConfirmDialog from '../components/ConfirmDialog';

function TaskDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [task, setTask] = useState(null);
  const [edit, setEdit] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', status: '', priority: '', assignee: '', due_date: '' });
  const [users, setUsers] = useState([]);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const { setLoading, showError } = useUI();

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const tRes = await api.get(`/tasks/${id}`);
        const t = tRes.data.data || tRes.data;
        setTask(t);
        setForm({
          title: t.title || '',
          description: t.description || '',
          status: t.status || 'Todo',
          priority: t.priority || 'Medium',
          assignee: t.assignee?._id || '',
          due_date: t.due_date ? t.due_date.slice(0, 10) : '',
        });
        const uRes = await api.get('/users');
        setUsers(uRes.data.data || uRes.data);
        const cRes = await api.get(`/comments`, { params: { task: id } });
        setComments(cRes.data.data || cRes.data);
      } catch (err) {
        showError('Failed to load task');
      } finally {
        setLoading(false);
      }
    })();
  }, [id, setLoading, showError]);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleEdit = () => setEdit(true);
  const handleCancel = () => setEdit(false);

  const handleSave = async () => {
    setLoading(true);
    try {
      const res = await api.put(`/tasks/${id}`, form);
      const updated = res.data.data || res.data;
      setTask(updated);
      setEdit(false);
    } catch (err) {
      showError('Failed to update task');
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async () => {
    if (!commentText) return;
    setLoading(true);
    try {
      const res = await api.post('/comments', { task: id, text: commentText });
      setComments(prev => [...prev, res.data.data || res.data]);
      setCommentText('');
    } catch (err) {
      showError('Failed to add comment');
    } finally {
      setLoading(false);
    }
  };

  const openDelete = () => setConfirmOpen(true);
  const closeDelete = () => setConfirmOpen(false);
  const confirmDelete = async () => {
    setLoading(true);
    try {
      await api.delete(`/tasks/${id}`);
      navigate(-1);
    } catch (err) {
      showError('Failed to delete task');
    } finally {
      setLoading(false);
    }
  };

  if (!task) return <Box p={3}>Loading...</Box>;

  return (
    <Box p={3} bgcolor="#f5f6fa" minHeight="100vh">
      <Paper sx={{ p: 3, mb: 3 }}>
        {edit ? (
          <>
            <TextField label="Title" name="title" value={form.title} onChange={handleChange} fullWidth margin="normal" />
            <TextField label="Description" name="description" value={form.description} onChange={handleChange} fullWidth margin="normal" />
            <TextField label="Status" name="status" value={form.status} onChange={handleChange} select fullWidth margin="normal">
              <MenuItem value="Todo">Todo</MenuItem>
              <MenuItem value="In Progress">In Progress</MenuItem>
              <MenuItem value="Done">Done</MenuItem>
            </TextField>
            <TextField label="Priority" name="priority" value={form.priority} onChange={handleChange} select fullWidth margin="normal">
              <MenuItem value="Low">Low</MenuItem>
              <MenuItem value="Medium">Medium</MenuItem>
              <MenuItem value="High">High</MenuItem>
            </TextField>
            <TextField label="Assignee" name="assignee" value={form.assignee} onChange={handleChange} select fullWidth margin="normal">
              <MenuItem value="">Unassigned</MenuItem>
              {users.map(user => (
                <MenuItem key={user._id} value={user._id}>{user.name}</MenuItem>
              ))}
            </TextField>
            <TextField label="Due Date" name="due_date" type="date" value={form.due_date} onChange={handleChange} fullWidth margin="normal" InputLabelProps={{ shrink: true }} />
            <Button onClick={handleSave} variant="contained" sx={{ mt: 2, mr: 1 }}>Save</Button>
            <Button onClick={handleCancel} sx={{ mt: 2 }}>Cancel</Button>
          </>
        ) : (
          <>
            <Typography variant="h5" mb={1}>{task.title}</Typography>
            <Typography color="text.secondary" mb={2}>{task.description}</Typography>
            <Typography>Status: {task.status} | Priority: {task.priority} | Due: {task.due_date ? new Date(task.due_date).toLocaleDateString() : 'N/A'}</Typography>
            <Typography>Assignee: {task.assignee?.name || 'Unassigned'}</Typography>
            <Box mt={2}>
              <Button onClick={handleEdit} variant="outlined" sx={{ mr: 1 }}>Edit</Button>
              <Button onClick={openDelete} color="error" variant="outlined">Delete</Button>
            </Box>
          </>
        )}
      </Paper>
      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" mb={2}>Comments</Typography>
        <List>
          {comments.map(comment => (
            <ListItem key={comment._id} alignItems="flex-start">
              <ListItemText primary={comment.author?.name || 'User'} secondary={comment.text + ' — ' + (new Date(comment.timestamp).toLocaleString())} />
            </ListItem>
          ))}
        </List>
        <Box display="flex" mt={2}>
          <TextField label="Add a comment" value={commentText} onChange={e => setCommentText(e.target.value)} fullWidth />
          <Button onClick={handleAddComment} variant="contained" sx={{ ml: 2 }}>Add</Button>
        </Box>
      </Paper>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete Task"
        message="Are you sure you want to delete this task? This action cannot be undone."
        onCancel={closeDelete}
        onConfirm={confirmDelete}
        confirmText="Delete"
      />
    </Box>
  );
}

export default TaskDetailPage;
