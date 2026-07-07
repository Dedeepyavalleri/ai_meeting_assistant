const mongoose = require('mongoose');

const MeetingSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  title: {
    type: String,
    required: [true, 'Please add a meeting title'],
    trim: true
  },
  audioPath: {
    type: String,
    required: [true, 'Please add the local path of the uploaded audio file']
  },
  transcript: {
    type: String,
    default: ''
  },
  summary: {
    executiveSummary: {
      type: String,
      default: ''
    },
    keyDiscussionPoints: [{
      type: String
    }],
    importantDecisions: [{
      type: String
    }]
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index title and transcript for MongoDB Text Search
MeetingSchema.index({ title: 'text', transcript: 'text' });

module.exports = mongoose.model('Meeting', MeetingSchema);
