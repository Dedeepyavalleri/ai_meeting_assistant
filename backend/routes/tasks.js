const express = require('express');
const router = express.Router();
const { getTasks, updateTaskStatus } = require('../controllers/taskController');
const { protect } = require('../middleware/auth');

router.route('/')
  .get(protect, getTasks);

router.route('/:id')
  .put(protect, updateTaskStatus);

module.exports = router;
