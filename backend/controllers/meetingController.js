const Meeting = require('../models/Meeting');
const Task = require('../models/Task');
const aiService = require('../services/aiService');
const path = require('path');
const fs = require('fs');

// @desc    Upload audio and create a meeting (with AI transcription + summary)
// @route   POST /api/meetings
// @access  Private
const createMeeting = async (req, res) => {
  try {
    const { title } = req.body;

    if (!title) {
      // Cleanup uploaded file if name is missing
      if (req.file) {
        fs.unlinkSync(req.file.path);
      }
      return res.status(400).json({ message: 'Please provide a meeting title' });
    }

    if (!req.file) {
      return res.status(400).json({ message: 'Please upload an audio file' });
    }

    // 1. Transcribe audio
    console.log(`Transcribing audio for: ${title}`);
    const transcript = await aiService.transcribeAudio(req.file.path);

    // 2. Generate summary & tasks
    console.log(`Generating AI analysis for: ${title}`);
    const aiAnalysis = await aiService.generateSummaryAndTasks(transcript);

    // 3. Save meeting details
    const audioPath = 'uploads/' + path.basename(req.file.path);
    const meeting = await Meeting.create({
      userId: req.user.id,
      title,
      audioPath,
      transcript,
      summary: {
        executiveSummary: aiAnalysis.executiveSummary,
        keyDiscussionPoints: aiAnalysis.keyDiscussionPoints,
        importantDecisions: aiAnalysis.importantDecisions
      }
    });

    // 4. Save extracted tasks
    if (aiAnalysis.tasks && Array.isArray(aiAnalysis.tasks)) {
      const taskPromises = aiAnalysis.tasks.map(t => {
        return Task.create({
          meetingId: meeting._id,
          userId: req.user.id,
          task: t.task,
          priority: ['Low', 'Medium', 'High'].includes(t.priority) ? t.priority : 'Medium',
          status: 'Pending'
        });
      });
      await Promise.all(taskPromises);
    }

    console.log(`Meeting processed successfully: ${meeting.title}`);
    res.status(201).json(meeting);
  } catch (error) {
    console.error('Create Meeting Error:', error.message);
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ message: `AI processing failed: ${error.message}` });
  }
};

// @desc    Get all meetings for user (supports text search)
// @route   GET /api/meetings
// @access  Private
const getMeetings = async (req, res) => {
  try {
    const query = { userId: req.user.id };
    
    if (req.query.search) {
      query.$text = { $search: req.query.search };
    }

    let meetingsQuery = Meeting.find(query);

    // If search is active, sort by text score relevance, else sort by date descending
    if (req.query.search) {
      meetingsQuery = meetingsQuery
        .select({ score: { $meta: 'textScore' } })
        .sort({ score: { $meta: 'textScore' } });
    } else {
      meetingsQuery = meetingsQuery.sort({ createdAt: -1 });
    }

    const meetings = await meetingsQuery;
    res.json(meetings);
  } catch (error) {
    console.error('Get Meetings Error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get single meeting by ID
// @route   GET /api/meetings/:id
// @access  Private
const getMeetingById = async (req, res) => {
  try {
    const meeting = await Meeting.findOne({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!meeting) {
      return res.status(404).json({ message: 'Meeting not found' });
    }

    // Fetch tasks for this meeting to return alongside the meeting data
    const tasks = await Task.find({ meetingId: meeting._id });

    res.json({
      meeting,
      tasks
    });
  } catch (error) {
    console.error('Get Meeting By ID Error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  createMeeting,
  getMeetings,
  getMeetingById
};
