const express = require('express');
const router = express.Router();
const { createMeeting, getMeetings, getMeetingById } = require('../controllers/meetingController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.route('/')
  .post(protect, upload.single('audio'), createMeeting)
  .get(protect, getMeetings);

router.route('/:id')
  .get(protect, getMeetingById);

module.exports = router;
