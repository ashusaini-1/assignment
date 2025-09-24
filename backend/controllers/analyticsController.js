const Task = require('../models/Task');
const User = require('../models/User');
const { success, error } = require('../utils/response');

exports.tasksPerDay = async (req, res) => {
  try {
    const last7 = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      d.setHours(0, 0, 0, 0);
      return d;
    });
    const result = await Task.aggregate([
      { $match: { createdAt: { $gte: last7[0] } } },
      { $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        count: { $sum: 1 }
      } },
      { $sort: { _id: 1 } }
    ]);

    const data = last7.map(d => {
      const day = d.toISOString().slice(0, 10);
      const found = result.find(r => r._id === day);
      return { day, count: found ? found.count : 0 };
    });
    return success(res, data);
  } catch (err) {
    return error(res, 'Server error', 500);
  }
};

exports.topUsers = async (req, res) => {
  try {
    const result = await Task.aggregate([
      { $match: { status: 'Done', assignee: { $ne: null } } },
      { $group: { _id: '$assignee', completed: { $sum: 1 } } },
      { $sort: { completed: -1 } },
      { $limit: 5 },
      { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'user' } },
      { $unwind: '$user' },
      { $project: { _id: 0, name: '$user.name', completed: 1 } }
    ]);
    return success(res, result);
  } catch (err) {
    return error(res, 'Server error', 500);
  }
};

exports.taskStatusCounts = async (req, res) => {
  try {
    const result = await Task.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);
    const counts = { Todo: 0, 'In Progress': 0, Done: 0 };
    result.forEach(r => { counts[r._id] = r.count; });
    return success(res, counts);
  } catch (err) {
    return error(res, 'Server error', 500);
  }
};
