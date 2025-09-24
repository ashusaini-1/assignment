const Project = require('../models/Project');
const { success, error } = require('../utils/response');
const activityLogService = require('../services/activityLogService');

exports.createProject = async (req, res) => {
  try {
    const { title, description } = req.body;
    const project = new Project({ title, description, owner: req.user });
    await project.save();
    await activityLogService.log({ user: req.user, action: 'project_created', targetType: 'Project', targetId: project._id, details: { title } });
    return success(res, project, 'Project created', 201);
  } catch (err) {
    return error(res, 'Server error', 500);
  }
};

exports.getProjects = async (req, res) => {
  try {
    const projects = await Project.find({ owner: req.user });
    return success(res, projects);
  } catch (err) {
    return error(res, 'Server error', 500);
  }
};

exports.getProject = async (req, res) => {
  try {
    const project = await Project.findOne({ _id: req.params.id, owner: req.user });
    if (!project) return error(res, 'Project not found', 404);
    return success(res, project);
  } catch (err) {
    return error(res, 'Server error', 500);
  }
};

exports.updateProject = async (req, res) => {
  try {
    const { title, description } = req.body;
    const project = await Project.findOneAndUpdate(
      { _id: req.params.id, owner: req.user },
      { title, description },
      { new: true }
    );
    if (!project) return error(res, 'Project not found', 404);
    await activityLogService.log({ user: req.user, action: 'project_updated', targetType: 'Project', targetId: project._id, details: { title, description } });
    return success(res, project);
  } catch (err) {
    return error(res, 'Server error', 500);
  }
};

exports.deleteProject = async (req, res) => {
  try {
    const project = await Project.findOneAndDelete({ _id: req.params.id, owner: req.user });
    if (!project) return error(res, 'Project not found', 404);
    await activityLogService.log({ user: req.user, action: 'project_deleted', targetType: 'Project', targetId: project._id, details: { title: project.title } });
    return success(res, { message: 'Project deleted' });
  } catch (err) {
    return error(res, 'Server error', 500);
  }
};
