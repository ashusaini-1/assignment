const User = require('../models/User');
const { success, error } = require('../utils/response');

exports.getUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password');
    return success(res, users);
  } catch (err) {
    return error(res, 'Server error', 500);
  }
};
