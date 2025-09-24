const Notification = require('../models/Notification');
const { success, error } = require('../utils/response');

exports.createNotification = async (user, task, message) => {
  try {
    const notification = new Notification({ user, task, message });
    await notification.save();
    return notification;
  } catch (err) {
    return error(res, 'Server error', 500);
  }
};

exports.getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ user: req.user }).sort({ timestamp: -1 });
    return success(res, notifications);
  } catch (err) {
    return error(res, 'Server error', 500);
  }
};

exports.markAsRead = async (req, res) => {
  try {
    await Notification.updateMany({ user: req.user, read: false }, { read: true });
    return success(res, null, 'Notifications marked as read');
  } catch (err) {
    return error(res, 'Server error', 500);
  }
};
