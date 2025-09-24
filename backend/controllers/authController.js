const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { success, error } = require('../utils/response');
const activityLogService = require('../services/activityLogService');

exports.signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return error(res, 'All fields are required', 400);
    }
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return error(res, 'Email already in use', 409);
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ name, email, password: hashedPassword });
    await user.save();
    return success(res, null, 'User created successfully', 201);
  } catch (err) {
    return error(res, 'Server error', 500);
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return error(res, 'All fields are required', 400);
    }
    const user = await User.findOne({ email });
    if (!user) {
      return error(res, 'Invalid credentials', 401);
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return error(res, 'Invalid credentials', 401);
    }
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '1d' });
    await activityLogService.log({ user: user._id, action: 'user_login', targetType: 'User', targetId: user._id, details: {} });
    return success(res, { token, user: { id: user._id, name: user.name, email: user.email } });
  } catch (err) {
    return error(res, 'Server error', 500);
  }
};

exports.me = async (req, res) => {
  try {
    const user = await User.findById(req.user).select('-password');
    if (!user) return error(res, 'User not found', 404);
    return success(res, user);
  } catch (err) {
    return error(res, 'Server error', 500);
  }
};
