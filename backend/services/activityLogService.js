const ActivityLog = require('../models/ActivityLog');

exports.log = async ({ user, action, targetType, targetId, details }) => {
  try {
    await ActivityLog.create({ user, action, targetType, targetId, details });
  } catch (err) {
  }
};
