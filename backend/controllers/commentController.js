const Comment = require('../models/Comment');
const { success, error } = require('../utils/response');
const activityLogService = require('../services/activityLogService');

exports.createComment = async (req, res) => {
  try {
    const { task, text } = req.body;
    if (!task || !text) return error(res, 'Task and text are required', 400);
    const comment = new Comment({ task, text, author: req.user });
    await comment.save();
    await activityLogService.log({ user: req.user, action: 'comment_created', targetType: 'Comment', targetId: comment._id, details: { text, task } });
    return success(res, comment, 'Comment added', 201);
  } catch (err) {
    return error(res, 'Server error', 500);
  }
};

exports.getComments = async (req, res) => {
  try {
    const { task } = req.query;
    const filter = task ? { task } : {};
    const comments = await Comment.find(filter).populate('author', 'name email').sort({ timestamp: 1 });
    return success(res, comments);
  } catch (err) {
    return error(res, 'Server error', 500);
  }
};
