const Task = require('../models/Task');
const { success, error } = require('../utils/response');
const notificationController = require('./notificationController');
const activityLogService = require('../services/activityLogService');

exports.createTask = async (req, res) => {
  try {
    const { project, title, description, status, priority, assignee, due_date } = req.body;
    if (!project || !title) return error(res, 'Project and title are required', 400);
    const task = new Task({ project, title, description, status, priority, assignee, due_date });
    await task.save();
    await activityLogService.log({ user: req.user, action: 'task_created', targetType: 'Task', targetId: task._id, details: { title } });
    if (assignee) {
      await notificationController.createNotification(assignee, task._id, `You have been assigned to task: ${title}`);
      await activityLogService.log({ user: assignee, action: 'task_assigned', targetType: 'Task', targetId: task._id, details: { title } });
    }
    return success(res, task, 'Task created', 201);
  } catch (err) {
    return error(res, 'Server error', 500);
  }
};

exports.getTasks = async (req, res) => {
  try {
    const { project } = req.query;
    const filter = project ? { project } : {};
    const tasks = await Task.find(filter).populate('assignee', 'name email');
    return success(res, tasks);
  } catch (err) {
    return error(res, 'Server error', 500);
  }
};

exports.getTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id).populate('assignee', 'name email');
    if (!task) return error(res, 'Task not found', 404);
    return success(res, task);
  } catch (err) {
    return error(res, 'Server error', 500);
  }
};

exports.updateTask = async (req, res) => {
  try {
    const oldTask = await Task.findById(req.params.id);
    const task = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!task) return error(res, 'Task not found', 404);
    await activityLogService.log({ user: req.user, action: 'task_updated', targetType: 'Task', targetId: task._id, details: req.body });
    if (req.body.assignee && req.body.assignee !== String(oldTask.assignee)) {
      await notificationController.createNotification(req.body.assignee, task._id, `You have been assigned to task: ${task.title}`);
      await activityLogService.log({ user: req.body.assignee, action: 'task_assigned', targetType: 'Task', targetId: task._id, details: { title: task.title } });
    }
    return success(res, task, 'Task updated');
  } catch (err) {
    return error(res, 'Server error', 500);
  }
};

exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return error(res, 'Task not found', 404);
    await activityLogService.log({ user: req.user, action: 'task_deleted', targetType: 'Task', targetId: task._id, details: { title: task.title } });
    return success(res, null, 'Task deleted');
  } catch (err) {
    return error(res, 'Server error', 500);
  }
};
