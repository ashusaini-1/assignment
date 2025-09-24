const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const auth = require('../middleware/auth');

router.get('/tasks-per-day', auth, analyticsController.tasksPerDay);
router.get('/top-users', auth, analyticsController.topUsers);
router.get('/task-status-counts', auth, analyticsController.taskStatusCounts);

module.exports = router;
